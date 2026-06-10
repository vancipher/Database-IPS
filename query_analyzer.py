import re
from typing import Dict, List, Set
from dataclasses import dataclass
import hashlib

@dataclass
class QueryFeatures:
    """Features extracted from a SQL query"""
    query_type: str  # SELECT, INSERT, UPDATE, DELETE, etc.
    tables_accessed: List[str]
    keywords: Set[str]
    query_length: int
    has_union: bool
    has_subquery: bool
    has_comment: bool
    has_xp_command: bool
    has_char_encoding: bool
    detected_patterns: List[str]  # SQL injection patterns
    is_batch: bool  # Multiple statements
    sensitive_tables_accessed: List[str]
    query_hash: str
    
    def to_dict(self) -> Dict:
        return {
            'query_type': self.query_type,
            'tables_accessed': self.tables_accessed,
            'keywords': list(self.keywords),
            'query_length': self.query_length,
            'has_union': self.has_union,
            'has_subquery': self.has_subquery,
            'has_comment': self.has_comment,
            'has_xp_command': self.has_xp_command,
            'has_char_encoding': self.has_char_encoding,
            'detected_patterns': self.detected_patterns,
            'is_batch': self.is_batch,
            'sensitive_tables_accessed': self.sensitive_tables_accessed,
            'query_hash': self.query_hash,
        }

class QueryAnalyzer:
    """Analyzes SQL queries and extracts features"""
    
    # Dangerous SQL keywords that require WHERE clause
    DANGEROUS_KEYWORDS = {'DROP', 'DELETE', 'TRUNCATE', 'EXEC', 'EXECUTE'}
    
    # SQL injection patterns
    SQL_INJECTION_PATTERNS = [
        r"((OR|AND)\s+\d+\s*=\s*\d+)",  # OR 1=1
        r"((OR|AND)\s+'[^']*'\s*=\s*'[^']*')",  # OR 'x'='x'
        r"((OR|AND)\s+\w+\s+LIKE\s+'%')",  # OR col LIKE '%'
        r"(--|#)",  # Inline SQL comments
        r"(/\*.*?\*/)",  # Multi-line comments
        r"(;\s*(DROP|DELETE|TRUNCATE|EXEC|EXECUTE|ALTER|CREATE|INSERT|UPDATE|SHUTDOWN|GRANT|REVOKE|MERGE)\b)",
        r"(UNION\s+ALL\s+SELECT|UNION\s+SELECT)",  # Union-based injection
        r"(SLEEP\s*\(|PG_SLEEP\s*\(|WAITFOR\s+DELAY|BENCHMARK\s*\()",  # Time-based blind injection
        r"(EXTRACTVALUE\s*\(|UPDATEXML\s*\(|RAISE\s+EXCEPTION)",  # Error-based injection
        r"(INFORMATION_SCHEMA\.|PG_CATALOG\.|MYSQL\.)",  # Metadata enumeration
        r"(LOAD_FILE\s*\(|INTO\s+OUTFILE\b|COPY\s*\()",  # File read/write exfiltration
        r"(XP_CMDSHELL|SP_CONFIGURE|OPENROWSET|OPENDATASOURCE)",  # SQL Server abuse
        r"(CAST\s*\(|CONVERT\s*\(|CHAR\s*\(|CHR\s*\()",  # Obfuscation and encoding helpers
        r"(0x[0-9a-fA-F]{4,})",  # Hex encoding payloads
        r"(%27|%23|%2D%2D|%2F\*)",  # URL-encoded SQLi markers
        r"(\bOR\b\s+\(?\s*SELECT\b|\bAND\b\s+\(?\s*SELECT\b)",  # Boolean with nested select
    ]
    
    # Sensitive tables that should trigger alerts
    SENSITIVE_TABLES = {
        'users', 'user', 'admin', 'password', 'passwords',
        'credentials', 'secret', 'token', 'tokens',
        'session', 'sessions', 'auth', 'private',
        'api_key', 'api_keys', 'credit_card', 'payment'
    }
    
    def __init__(self):
        self.compiled_patterns = [re.compile(pattern, re.IGNORECASE) for pattern in self.SQL_INJECTION_PATTERNS]
    
    def analyze(self, query: str) -> QueryFeatures:
        """Analyze a SQL query and extract features"""
        # Normalize query
        normalized_query = query.strip()
        
        # Extract basic info
        query_type = self._extract_query_type(normalized_query)
        tables_accessed = self._extract_tables(normalized_query)
        keywords = self._extract_keywords(normalized_query)
        
        # Detect patterns
        has_union = self._has_union(normalized_query)
        has_subquery = self._has_subquery(normalized_query)
        has_comment = self._has_comment(normalized_query)
        has_xp_command = self._has_xp_command(normalized_query)
        has_char_encoding = self._has_char_encoding(normalized_query)
        is_batch = self._is_batch_query(normalized_query)
        
        # SQL injection detection
        detected_patterns = self._detect_injection_patterns(normalized_query)
        
        # Check dangerous operations without WHERE clause
        if query_type in ['DELETE', 'UPDATE'] and not self._has_where_clause(normalized_query):
            detected_patterns.append(f"{query_type} without WHERE clause")
        
        # Sensitive table access
        sensitive_tables_accessed = [t for t in tables_accessed if t.lower() in self.SENSITIVE_TABLES]
        
        # Generate query hash
        query_hash = hashlib.sha256(query.encode()).hexdigest()[:16]
        
        return QueryFeatures(
            query_type=query_type,
            tables_accessed=tables_accessed,
            keywords=keywords,
            query_length=len(query),
            has_union=has_union,
            has_subquery=has_subquery,
            has_comment=has_comment,
            has_xp_command=has_xp_command,
            has_char_encoding=has_char_encoding,
            detected_patterns=detected_patterns,
            is_batch=is_batch,
            sensitive_tables_accessed=sensitive_tables_accessed,
            query_hash=query_hash,
        )
    
    def _extract_query_type(self, query: str) -> str:
        """Extract the main query type (SELECT, INSERT, UPDATE, DELETE, etc.)"""
        match = re.match(r'^\s*(\w+)', query, re.IGNORECASE)
        if match:
            return match.group(1).upper()
        return 'UNKNOWN'
    
    def _extract_tables(self, query: str) -> List[str]:
        """Extract table names from the query"""
        tables = []
        
        # FROM clause
        from_pattern = r'\bFROM\s+([a-zA-Z_][a-zA-Z0-9_]*)'
        tables.extend(re.findall(from_pattern, query, re.IGNORECASE))
        
        # JOIN clause
        join_pattern = r'\bJOIN\s+([a-zA-Z_][a-zA-Z0-9_]*)'
        tables.extend(re.findall(join_pattern, query, re.IGNORECASE))
        
        # INTO clause (for INSERT)
        into_pattern = r'\bINTO\s+([a-zA-Z_][a-zA-Z0-9_]*)'
        tables.extend(re.findall(into_pattern, query, re.IGNORECASE))
        
        # UPDATE clause
        update_pattern = r'^\s*UPDATE\s+([a-zA-Z_][a-zA-Z0-9_]*)'
        match = re.match(update_pattern, query, re.IGNORECASE)
        if match:
            tables.append(match.group(1))

        # DELETE clause
        delete_pattern = r'^\s*DELETE\s+FROM\s+([a-zA-Z_][a-zA-Z0-9_]*)'
        match = re.match(delete_pattern, query, re.IGNORECASE)
        if match:
            tables.append(match.group(1))

        # DROP/TRUNCATE TABLE clauses
        ddl_table_pattern = r'^\s*(DROP|TRUNCATE)\s+TABLE\s+([a-zA-Z_][a-zA-Z0-9_]*)'
        match = re.match(ddl_table_pattern, query, re.IGNORECASE)
        if match:
            tables.append(match.group(2))
        
        return list(set(tables))  # Remove duplicates
    
    def _extract_keywords(self, query: str) -> Set[str]:
        """Extract SQL keywords from the query"""
        keywords = set()
        # Common SQL keywords
        keyword_pattern = r'\b(SELECT|INSERT|UPDATE|DELETE|WHERE|AND|OR|UNION|DISTINCT|GROUP|ORDER|JOIN|LEFT|RIGHT|INNER|OUTER|CREATE|ALTER|DROP|TRUNCATE|EXEC|EXECUTE|CAST|CONVERT|CASE|WHEN|THEN|ELSE|BY|FROM|INTO|VALUES|SET|ON|AS)\b'
        matches = re.findall(keyword_pattern, query, re.IGNORECASE)
        for match in matches:
            keywords.add(match.upper())
        return keywords
    
    def _has_union(self, query: str) -> bool:
        """Check if query contains UNION"""
        return bool(re.search(r'\bUNION\b', query, re.IGNORECASE))
    
    def _has_subquery(self, query: str) -> bool:
        """Check if query contains subqueries"""
        return bool(
            re.search(r'\(\s*SELECT\b', query, re.IGNORECASE)
            or re.search(r'\b(EXISTS|IN)\s*\(\s*SELECT\b', query, re.IGNORECASE)
        )
    
    def _has_comment(self, query: str) -> bool:
        """Check if query contains SQL comments"""
        return bool(re.search(r'(--\s|/\*|\*\/)', query))
    
    def _has_xp_command(self, query: str) -> bool:
        """Check for xp_cmdshell or other extended procedures (SQL Server)"""
        return bool(re.search(r'\bxp_\w+|sp_\w+', query, re.IGNORECASE))
    
    def _has_char_encoding(self, query: str) -> bool:
        """Check for CHAR(), CONVERT(), or hex encoding"""
        return bool(re.search(r'\bCHAR\s*\(|\bCONVERT\s*\(|0x[0-9a-fA-F]+', query, re.IGNORECASE))
    
    def _is_batch_query(self, query: str) -> bool:
        """Check if multiple statements are in one query"""
        # Count semicolons not in strings
        # Simple heuristic: more than one statement likely means batch
        statements = [s.strip() for s in re.split(r';(?=(?:[^\']*\'[^\']*\')*[^\']*$)', query)]
        return len([s for s in statements if s]) > 1
    
    def _has_where_clause(self, query: str) -> bool:
        """Check if DELETE/UPDATE has WHERE clause"""
        return bool(re.search(r'\bWHERE\b', query, re.IGNORECASE))
    
    def _detect_injection_patterns(self, query: str) -> List[str]:
        """Detect SQL injection patterns"""
        detected = []
        for pattern in self.compiled_patterns:
            if pattern.search(query):
                detected.append(f"Pattern detected: {pattern.pattern[:60]}...")
        # Keep ordering stable while removing duplicates.
        return list(dict.fromkeys(detected))
