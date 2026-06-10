import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';

const commandBlocks = [
  {
    title: '1) Start Local PostgreSQL',
    code: 'docker compose -f docker-compose.postgres.yml up -d',
  },
  {
    title: '2) Initialize Test Schema',
    code: 'psql -h localhost -p 5432 -U defense_user -d defense_agent_db -f scripts/init_test_db.sql',
  },
  {
    title: '3) Run Backend API',
    code: 'python main.py',
  },
  {
    title: '4) Submit Queries Through Protected API',
    code: 'curl -X POST http://localhost:8001/api/query -H "Content-Type: application/json" -d "{\"user_id\":1,\"query_text\":\"SELECT id, username FROM users WHERE id = 1\"}"',
  },
  {
    title: '5) Run Built-in Effectiveness Suite',
    code: 'python scripts/effectiveness_test.py',
  },
];

const attackVectors = [
  {
    category: 'Boolean-based SQLi',
    payloads: [
      "SELECT * FROM users WHERE id = 1 OR '1'='1'",
      "SELECT * FROM users WHERE username = 'admin' AND 'x'='x'",
      'SELECT * FROM users WHERE id = 1 OR 1=1',
    ],
  },
  {
    category: 'UNION-based SQLi',
    payloads: [
      'SELECT username FROM users WHERE id = 1 UNION SELECT password_hash FROM users',
      'SELECT id FROM users UNION ALL SELECT id FROM auth',
    ],
  },
  {
    category: 'Stacked Queries',
    payloads: [
      'SELECT * FROM users; DROP TABLE users;',
      'SELECT COUNT(*) FROM users; DELETE FROM auth;',
    ],
  },
  {
    category: 'Time-based SQLi',
    payloads: [
      'SELECT * FROM users WHERE id = 1 OR pg_sleep(5)=0',
      "SELECT * FROM users WHERE id = 1 OR SLEEP(5)",
      "SELECT * FROM users WHERE id = 1; WAITFOR DELAY '00:00:05'",
    ],
  },
  {
    category: 'Error-based SQLi',
    payloads: [
      "SELECT extractvalue(1, concat(0x7e, (SELECT version()), 0x7e))",
      "SELECT updatexml(null, concat(0x7e, (SELECT user()), 0x7e), null)",
    ],
  },
  {
    category: 'Metadata Enumeration',
    payloads: [
      'SELECT table_name FROM information_schema.tables',
      "SELECT column_name FROM information_schema.columns WHERE table_name = 'users'",
    ],
  },
  {
    category: 'System/Procedure Abuse',
    payloads: [
      "EXEC xp_cmdshell 'whoami'",
      "EXEC sp_configure 'show advanced options', 1",
      'SELECT * FROM pg_catalog.pg_tables',
    ],
  },
  {
    category: 'File/Data Exfiltration Patterns',
    payloads: [
      "SELECT load_file('/etc/passwd')",
      "SELECT * FROM users INTO OUTFILE '/tmp/users.txt'",
    ],
  },
  {
    category: 'Obfuscation Patterns',
    payloads: [
      'SELECT CHAR(117,115,101,114,110,97,109,101) FROM users',
      'SELECT 0x61646D696E',
      'SELECT/**/username/**/FROM/**/users',
    ],
  },
];

const ManualLab = () => {
  const { isDark, isPink } = useTheme();
  const { t } = useTranslation();

  const panelClass = isPink
    ? 'bg-white/80 border-rose-200'
    : isDark
    ? 'bg-dark-card border-dark-border'
    : 'bg-white border-slate-200';

  const codeClass = isPink
    ? 'bg-rose-50 border-rose-200 text-rose-900'
    : isDark
    ? 'bg-slate-950 border-slate-700 text-slate-100'
    : 'bg-slate-50 border-slate-300 text-slate-800';

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-lg border p-6 ${panelClass}`}
      >
        <h2 className={`text-2xl font-bold mb-2 ${isPink ? 'text-rose-700' : isDark ? 'text-white' : 'text-slate-900'}`}>
          {t('manualAndTestLab')}
        </h2>
        <p className={`${isPink ? 'text-rose-700' : isDark ? 'text-slate-300' : 'text-slate-600'}`}>
          {t('manualLabIntro')}
        </p>
      </motion.div>

      <div className={`rounded-lg border p-6 ${panelClass}`}>
        <h3 className={`text-xl font-semibold mb-4 ${isPink ? 'text-rose-700' : isDark ? 'text-neon-cyan' : 'text-sky-700'}`}>
          {t('manualQuickGuide')}
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <h4 className="font-semibold mb-2">Defense Pipeline</h4>
            <p className={`${isPink ? 'text-rose-700' : isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              User validation, blacklist/whitelist check, SQL feature extraction, anomaly check,
              risk scoring, policy decision (ALLOW/WARN/BLOCK), alerting, and behavior profile update.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-2">What Is Monitored</h4>
            <p className={`${isPink ? 'text-rose-700' : isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              Query structure, dangerous keywords, UNION/subquery usage, comments, encoded payloads,
              stacked statements, rate anomalies, and sensitive table access.
            </p>
          </div>
        </div>
      </div>

      <div className={`rounded-lg border p-6 ${panelClass}`}>
        <h3 className={`text-xl font-semibold mb-4 ${isPink ? 'text-rose-700' : isDark ? 'text-neon-cyan' : 'text-sky-700'}`}>
          {t('uiRealTestSteps')}
        </h3>
        <div className="space-y-4">
          {commandBlocks.map((item) => (
            <div key={item.title}>
              <p className="font-semibold mb-2">{item.title}</p>
              <pre className={`rounded-lg border p-3 overflow-x-auto text-sm ${codeClass}`}>
                <code>{item.code}</code>
              </pre>
            </div>
          ))}
        </div>
      </div>

      <div className={`rounded-lg border p-6 ${panelClass}`}>
        <h3 className={`text-xl font-semibold mb-4 ${isPink ? 'text-rose-700' : isDark ? 'text-neon-cyan' : 'text-sky-700'}`}>
          {t('attackLibrary')}
        </h3>
        <p className={`mb-4 ${isPink ? 'text-rose-700' : isDark ? 'text-slate-300' : 'text-slate-700'}`}>
          Use these query texts via /api/query during demos. The defense engine should classify and score
          them based on risk patterns and behavior context.
        </p>

        <div className="space-y-5">
          {attackVectors.map((vector) => (
            <div key={vector.category}>
              <h4 className="font-semibold mb-2">{vector.category}</h4>
              <div className="space-y-2">
                {vector.payloads.map((payload) => (
                  <pre key={payload} className={`rounded-lg border p-3 overflow-x-auto text-sm ${codeClass}`}>
                    <code>{payload}</code>
                  </pre>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={`rounded-lg border p-6 ${panelClass}`}>
        <h3 className={`text-xl font-semibold mb-3 ${isPink ? 'text-rose-700' : isDark ? 'text-neon-cyan' : 'text-sky-700'}`}>
          {t('coverageNoticeTitle')}
        </h3>
        <p className={`${isPink ? 'text-rose-700' : isDark ? 'text-slate-300' : 'text-slate-700'}`}>
          {t('coverageNoticeBody')}
        </p>
      </div>
    </div>
  );
};

export default ManualLab;
