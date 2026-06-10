import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';

const SimulationContext = createContext();

const ATTACK_TYPES = {
  MIXED: 'Mixed (All Attack Types)',
  SQL_INJECTION: 'SQL Injection',
  BRUTE_FORCE: 'Brute Force',
  QUERY_FLOODING: 'Query Flooding',
};

const REAL_ATTACK_KEYS = ['SQL_INJECTION', 'BRUTE_FORCE', 'QUERY_FLOODING'];
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8001';

const generateAttack = (type) => {
  const sources = ['192.168.1.105', '10.0.0.45', '172.16.0.200', '203.0.113.55', '198.51.100.89'];
  const attackTypes = {
    SQL_INJECTION: {
      query: "SELECT * FROM users WHERE id = 1' OR '1'='1",
      riskScore: 95,
    },
    BRUTE_FORCE: {
      query: "SELECT * FROM auth WHERE username='admin' AND password='attempt123'",
      riskScore: 85,
    },
    QUERY_FLOODING: {
      query: "SELECT COUNT(*) FROM large_table; SELECT COUNT(*) FROM large_table; ...",
      riskScore: 75,
    },
  };

  return {
    id: Math.random().toString(36).substr(2, 9),
    type: ATTACK_TYPES[type] || type,
    query: attackTypes[type]?.query || 'Unknown Query',
    source: sources[Math.floor(Math.random() * sources.length)],
    riskScore: attackTypes[type]?.riskScore || 50,
    timestamp: new Date().toISOString(),
    status: 'detected',
  };
};

export const SimulationProvider = ({ children }) => {
  const [isSimulationRunning, setIsSimulationRunning] = useState(false);
  const [selectedAttackType, setSelectedAttackType] = useState('MIXED');
  const [simulationMode, setSimulationMode] = useState('api'); // synthetic | api
  const [currentAttack, setCurrentAttack] = useState(null);
  const [detectedAttacks, setDetectedAttacks] = useState([]);
  const [defenseActions, setDefenseActions] = useState([]);
  const [logs, setLogs] = useState([]);
  const [queryRate, setQueryRate] = useState([]);
  const [threatLevel, setThreatLevel] = useState('low');
  const [apiStats, setApiStats] = useState({
    totalQueries: 0,
    blockedQueries: 0,
    warnedQueries: 0,
    totalAlerts: 0,
    activeUsers: 0,
  });
  const [isApiConnected, setIsApiConnected] = useState(false);
  const simulationIntervalRef = useRef(null);

  const addLog = useCallback((message, type = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [{ message, type, timestamp, id: Math.random() }, ...prev.slice(0, 99)]);
  }, []);

  const resetTelemetry = useCallback(() => {
    setDetectedAttacks([]);
    setDefenseActions([]);
    setQueryRate([]);
    setCurrentAttack(null);
    setThreatLevel('low');
  }, []);

  const startSimulation = useCallback(() => {
    if (isSimulationRunning) return;

    // Keep telemetry in API mode so real dashboard history is not wiped by control toggles.
    if (simulationMode === 'synthetic') {
      resetTelemetry();
    }

    setIsSimulationRunning(true);
    addLog(`Simulation started (${simulationMode.toUpperCase()} mode)`, 'warning');
    addLog('Defense system online and monitoring', 'info');
  }, [isSimulationRunning, addLog, resetTelemetry, simulationMode]);

  const buildQueryRateFromLogs = useCallback((logs) => {
    const buckets = {};
    logs.forEach((log) => {
      const date = new Date(log.submitted_at || log.timestamp || Date.now());
      const label = date.toLocaleTimeString([], {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
      });
      buckets[label] = (buckets[label] || 0) + 1;
    });

    const ordered = Object.entries(buckets)
      .map(([time, rate]) => ({ time, rate }))
      .slice(-20);

    return ordered.length > 0 ? ordered : [{ time: '--:--', rate: 0 }];
  }, []);

  const severityToRisk = (severity) => {
    switch ((severity || '').toUpperCase()) {
      case 'CRITICAL':
        return 95;
      case 'HIGH':
        return 80;
      case 'MEDIUM':
        return 60;
      case 'LOW':
        return 30;
      default:
        return 50;
    }
  };

  const actionToLogType = (action) => {
    const normalized = (action || '').toUpperCase();
    if (normalized === 'BLOCKED') return 'error';
    if (normalized === 'WARNED') return 'warning';
    return 'success';
  };

  const detectThreatLevel = useCallback((alerts = []) => {
    if (alerts.some((a) => (a.severity || '').toUpperCase() === 'CRITICAL')) return 'critical';
    if (alerts.some((a) => (a.severity || '').toUpperCase() === 'HIGH')) return 'high';
    if (alerts.some((a) => (a.severity || '').toUpperCase() === 'MEDIUM')) return 'medium';
    return 'low';
  }, []);

  useEffect(() => {
    if (simulationMode !== 'api') {
      return;
    }

    const fetchRealtimeData = async () => {
      try {
        const [statsRes, alertsRes, logsRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/dashboard/stats?hours_ago=24`),
          fetch(`${API_BASE_URL}/api/alerts?hours_ago=24&limit=40`),
          fetch(`${API_BASE_URL}/api/logs?hours_ago=24&limit=120`),
        ]);

        if (!statsRes.ok || !alertsRes.ok || !logsRes.ok) {
          throw new Error('Failed to fetch simulation data from backend API');
        }

        const stats = await statsRes.json();
        const alerts = await alertsRes.json();
        const apiLogs = await logsRes.json();

        const mappedAlerts = alerts.map((alert) => ({
          id: `api-alert-${alert.id}`,
          type: alert.alert_type || 'Unknown',
          query: alert.message || 'Alert event',
          source: `User ${alert.user_id}`,
          riskScore: severityToRisk(alert.severity),
          timestamp: alert.created_at,
          status: alert.is_resolved ? 'resolved' : 'detected',
        }));

        const mappedDefenseActions = apiLogs
          .filter((log) => ['BLOCKED', 'WARNED'].includes((log.action_taken || '').toUpperCase()))
          .slice(0, 40)
          .map((log) => ({
            id: `api-action-${log.id}`,
            type: (log.action_taken || 'WARNED').toUpperCase() === 'BLOCKED' ? 'BLOCK' : 'MONITOR',
            timestamp: log.submitted_at,
            riskScore: Math.round(log.risk_score || 0),
          }));

        const mappedLogs = apiLogs.slice(0, 120).map((log) => ({
          id: `api-log-${log.id}`,
          message: `${log.action_taken}: ${log.query_type} | ${log.reason}`,
          type: actionToLogType(log.action_taken),
          timestamp: new Date(log.submitted_at).toLocaleTimeString(),
        }));

        setApiStats({
          totalQueries: stats.total_queries || 0,
          blockedQueries: stats.blocked_queries || 0,
          warnedQueries: stats.warned_queries || 0,
          totalAlerts: stats.total_alerts || 0,
          activeUsers: stats.active_users || 0,
        });
        setIsApiConnected(true);
        setDetectedAttacks(mappedAlerts);
        setCurrentAttack(mappedAlerts[0] || null);
        setDefenseActions(mappedDefenseActions);
        setQueryRate(buildQueryRateFromLogs(apiLogs));
        setThreatLevel(detectThreatLevel(alerts));
        setLogs(mappedLogs);
      } catch (error) {
        setIsApiConnected(false);
        addLog(`API mode error: ${error.message}`, 'error');
      }
    };

    fetchRealtimeData();
    simulationIntervalRef.current = setInterval(fetchRealtimeData, 2500);

    return () => {
      if (simulationIntervalRef.current) {
        clearInterval(simulationIntervalRef.current);
        simulationIntervalRef.current = null;
      }
    };
  }, [simulationMode, addLog, buildQueryRateFromLogs, detectThreatLevel]);

  useEffect(() => {
    if (!isSimulationRunning || simulationMode !== 'synthetic') {
      return;
    }

    simulationIntervalRef.current = setInterval(() => {
      let generatedAttack = null;

      if (Math.random() > 0.55) {
        const chosenAttackType =
          selectedAttackType === 'MIXED'
            ? REAL_ATTACK_KEYS[Math.floor(Math.random() * REAL_ATTACK_KEYS.length)]
            : selectedAttackType;

        const attack = generateAttack(chosenAttackType);
        generatedAttack = attack;
        setCurrentAttack(attack);
        setDetectedAttacks((prev) => [attack, ...prev.slice(0, 49)]);

        addLog(`ATTACK DETECTED: ${attack.type} from ${attack.source}`, 'error');
        addLog(`Risk Score: ${attack.riskScore}%`, 'error');

        setTimeout(() => {
          const action = {
            id: Math.random().toString(36).substr(2, 9),
            type: attack.riskScore >= 85 ? 'BLOCK' : 'MONITOR',
            timestamp: new Date().toISOString(),
            riskScore: attack.riskScore,
          };
          setDefenseActions((prev) => [action, ...prev.slice(0, 49)]);
          addLog(
            `Defense action: ${action.type} - Query from ${attack.source}`,
            action.type === 'BLOCK' ? 'success' : 'warning'
          );
        }, 450);
      }

      setQueryRate((prev) => {
        const now = new Date();
        const timeLabel = now.toLocaleTimeString([], { hour12: false, minute: '2-digit', second: '2-digit' });
        const lastRate = prev.length > 0 ? prev[prev.length - 1].rate : 35;

        const attackPressure = generatedAttack ? Math.round(generatedAttack.riskScore * 0.9) : 12;
        const targetRate = 35 + attackPressure + Math.floor(Math.random() * 12);
        const smoothedRate = Math.max(5, Math.round(lastRate * 0.65 + targetRate * 0.35));

        return [...prev.slice(-39), { time: timeLabel, rate: smoothedRate }];
      });

      setThreatLevel(() => {
        const risk = generatedAttack?.riskScore ?? 20;
        if (risk >= 85) return 'critical';
        if (risk >= 65) return 'high';
        if (risk >= 40) return 'medium';
        return 'low';
      });
    }, 2000);

    return () => {
      if (simulationIntervalRef.current) {
        clearInterval(simulationIntervalRef.current);
        simulationIntervalRef.current = null;
      }
    };
  }, [isSimulationRunning, selectedAttackType, simulationMode, addLog]);

  const stopSimulation = useCallback(() => {
    setIsSimulationRunning(false);
    if (simulationMode === 'synthetic') {
      setCurrentAttack(null);
      setThreatLevel('low');
    }
    addLog('Simulation stopped', 'info');
  }, [addLog, simulationMode]);

  const executeDefenseAction = useCallback((actionType, targetId) => {
    const action = {
      id: Math.random().toString(36).substr(2, 9),
      type: actionType,
      targetId,
      timestamp: new Date().toISOString(),
    };
    setDefenseActions((prev) => [action, ...prev.slice(0, 19)]);
    addLog(`Defense action executed: ${actionType}`, 'success');
  }, [addLog]);

  const clearLogs = useCallback(() => {
    setLogs([]);
  }, []);

  return (
    <SimulationContext.Provider
      value={{
        isSimulationRunning,
        selectedAttackType,
        setSelectedAttackType,
        simulationMode,
        setSimulationMode,
        currentAttack,
        detectedAttacks,
        defenseActions,
        logs,
        queryRate,
        threatLevel,
        apiStats,
        isApiConnected,
        startSimulation,
        stopSimulation,
        executeDefenseAction,
        addLog,
        clearLogs,
        ATTACK_TYPES,
      }}
    >
      {children}
    </SimulationContext.Provider>
  );
};

export const useSimulation = () => {
  const context = useContext(SimulationContext);
  if (!context) {
    throw new Error('useSimulation must be used within SimulationProvider');
  }
  return context;
};
