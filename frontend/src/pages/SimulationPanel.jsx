import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import { useSimulation } from '../context/SimulationContext';
import TerminalLog from '../components/TerminalLog';
import { motion } from 'framer-motion';
import { Play, Square } from 'lucide-react';

const AgentPanel = ({ title, role, status, logs, color = 'blue' }) => {
  const { isDark, isPink } = useTheme();

  const colorMap = {
    blue: isPink ? 'from-rose-500 to-pink-500' : 'from-neon-blue to-neon-cyan',
    red: isPink ? 'from-rose-500 to-pink-500' : 'from-red-600 to-red-700',
    green: isPink ? 'from-rose-500 to-pink-500' : 'from-neon-green to-green-600',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`p-6 rounded-lg border ${isPink ? 'bg-gradient-to-br from-rose-50 to-pink-50 border-rose-200' : isDark ? 'bg-dark-card border-dark-border' : 'bg-white border-slate-200'} glass-morphism`}
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className={`text-lg font-semibold bg-gradient-to-r ${colorMap[color]} bg-clip-text text-transparent`}>
            {title}
          </h3>
          <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{role}</p>
        </div>
        <div className="flex items-center gap-2">
          <div
            className={`w-3 h-3 rounded-full ${
              status === 'active' ? 'bg-neon-green animate-pulse' : 'bg-slate-500'
            }`}
          />
          <span className="text-xs font-medium capitalize">{status}</span>
        </div>
      </div>

      <div
        className={`rounded border p-3 text-xs font-mono space-y-1 max-h-32 overflow-y-auto ${isPink ? 'bg-white/70 border-rose-200' : isDark ? 'bg-slate-950/50 border-dark-border' : 'bg-slate-100 border-slate-300'}`}
      >
        {logs.slice(0, 5).map((log, index) => (
          <motion.div
            key={log.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className={`${
              isPink
                ? 'text-rose-600'
                : log.type === 'error'
                ? 'text-red-400'
                : log.type === 'success'
                ? 'text-neon-green'
                : log.type === 'warning'
                ? 'text-yellow-400'
                : 'text-neon-cyan'
            }`}
          >
            {log.message}
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

const SimulationPanel = () => {
  const { t } = useTranslation();
  const { isDark, isPink } = useTheme();
  const {
    isSimulationRunning,
    selectedAttackType,
    setSelectedAttackType,
    simulationMode,
    setSimulationMode,
    isApiConnected,
    startSimulation,
    stopSimulation,
    ATTACK_TYPES,
    logs,
    clearLogs,
  } = useSimulation();

  // Auto-start simulation for demo
  useEffect(() => {
    if (!isSimulationRunning) {
      // Uncomment to auto-start: startSimulation();
    }
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <h2 className={`text-3xl font-bold mb-2 ${isPink ? 'text-rose-700' : isDark ? 'text-white' : 'text-slate-900'}`}>
          {t('simulation')}
        </h2>
        <p className={`text-sm ${isPink ? 'text-rose-600' : isDark ? 'text-slate-400' : 'text-slate-600'}`}>
          Attack simulation and defense system testing
        </p>
      </motion.div>

      {/* Simulation Controls */}
      <motion.div variants={itemVariants}>
        <div className={`p-6 rounded-lg border ${isPink ? 'bg-gradient-to-br from-rose-50 to-pink-50 border-rose-200' : isDark ? 'bg-dark-card border-dark-border' : 'bg-white border-slate-200'} glass-morphism`}>
          <h3 className={`text-lg font-semibold mb-4 ${isPink ? 'text-rose-700' : 'text-neon-cyan'}`}>Simulation Control</h3>

          <div className="space-y-4">
            {/* Simulation Mode Selection */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${isPink ? 'text-rose-700' : isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                Data Source
              </label>
              <select
                value={simulationMode}
                onChange={(e) => setSimulationMode(e.target.value)}
                disabled={isSimulationRunning}
                className={`w-full px-4 py-2 rounded-lg border transition-all ${
                  isPink
                    ? 'bg-white border-rose-200 text-rose-700'
                    : isDark
                    ? 'bg-slate-900 border-dark-border text-white'
                    : 'bg-white border-slate-300 text-slate-900'
                } disabled:opacity-50`}
              >
                <option value="synthetic">Synthetic Simulation</option>
                <option value="api">Real Backend API</option>
              </select>
            </div>

            {/* Attack Type Selection */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${isPink ? 'text-rose-700' : isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                {t('selectAttack')}
              </label>
              <select
                value={selectedAttackType}
                onChange={(e) => setSelectedAttackType(e.target.value)}
                disabled={isSimulationRunning}
                className={`w-full px-4 py-2 rounded-lg border transition-all ${
                  isPink
                    ? 'bg-white border-rose-200 text-rose-700'
                    : isDark
                    ? 'bg-slate-900 border-dark-border text-white'
                    : 'bg-white border-slate-300 text-slate-900'
                } disabled:opacity-50`}
              >
                {Object.entries(ATTACK_TYPES).map(([key, value]) => (
                  <option key={key} value={key}>
                    {value}
                  </option>
                ))}
              </select>
              {simulationMode === 'api' && (
                <p className={`text-xs mt-2 ${isPink ? 'text-rose-600' : isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  In API mode, attack type selector is informational. Data comes from backend events.
                </p>
              )}
            </div>

            {/* Control Buttons */}
            <div className="flex gap-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={startSimulation}
                disabled={isSimulationRunning}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-green-600 to-neon-green text-white font-medium transition-all disabled:opacity-50 shadow-lg"
              >
                <Play size={18} />
                {t('runSimulation')}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={stopSimulation}
                disabled={!isSimulationRunning}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-red-600 to-red-700 text-white font-medium transition-all disabled:opacity-50 shadow-lg"
              >
                <Square size={18} />
                {t('stopSimulation')}
              </motion.button>
            </div>

            {/* Status Indicator */}
            <div className={`p-3 rounded-lg border ${isPink ? 'bg-white/70 border-rose-200' : isDark ? 'bg-slate-900/50 border-dark-border' : 'bg-slate-50 border-slate-300'}`}>
              <div className="flex items-center gap-2">
                <motion.div
                  animate={{
                    scale: isSimulationRunning || simulationMode === 'api' ? [1, 1.2, 1] : 1,
                    opacity: isSimulationRunning || simulationMode === 'api' ? [1, 0.5, 1] : 1,
                  }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className={`w-3 h-3 rounded-full ${isSimulationRunning || simulationMode === 'api' ? (isPink ? 'bg-rose-500' : 'bg-neon-green') : 'bg-slate-500'}`}
                />
                <p className={`text-sm font-medium ${isPink ? 'text-rose-700' : ''}`}>
                  {simulationMode === 'api'
                    ? isApiConnected
                      ? 'API Live - Capturing real backend telemetry continuously'
                      : 'API Mode - Waiting for backend connection'
                    : isSimulationRunning
                    ? 'Simulation Active - Generating attacks...'
                    : 'Simulation Inactive'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Multi-Agent Visualization */}
      <motion.div variants={itemVariants}>
        <h3 className={`text-lg font-semibold mb-4 ${isPink ? 'text-rose-700' : isDark ? 'text-white' : 'text-slate-900'}`}>
          Multi-Agent System
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <AgentPanel
            title="Attacker Agent"
            role="Generates simulated attacks"
            status={isSimulationRunning ? 'active' : 'idle'}
            logs={logs.filter((l) => l.message.includes('ATTACK'))}
            color="red"
          />
          <AgentPanel
            title="Defender Agent"
            role="Executes protection"
            status={isSimulationRunning ? 'active' : 'standby'}
            logs={logs.filter((l) => l.message.includes('Defense'))}
            color="blue"
          />
          <AgentPanel
            title="Monitor Agent"
            role="Observes and logs"
            status="active"
            logs={logs.filter((l) => l.type === 'info')}
            color="green"
          />
        </div>
      </motion.div>

      {/* Main System Log */}
      <motion.div variants={itemVariants}>
        <TerminalLog logs={logs} onClear={clearLogs} />
      </motion.div>

      {/* Simulation Statistics */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Attacks Generated', value: logs.filter((l) => l.message.includes('ATTACK')).length },
          { label: 'Defense Actions', value: logs.filter((l) => l.message.includes('Defense')).length },
          { label: 'System Events', value: logs.length },
        ].map((stat, index) => (
          <motion.div
            key={index}
            whileHover={{ y: -5 }}
            className={`p-4 rounded-lg border ${isPink ? 'bg-gradient-to-br from-rose-50 to-pink-50 border-rose-200' : isDark ? 'bg-dark-card border-dark-border' : 'bg-white border-slate-200'} text-center glass-morphism`}
          >
            <p className={`text-sm ${isPink ? 'text-rose-600' : isDark ? 'text-slate-400' : 'text-slate-600'} mb-2`}>{stat.label}</p>
            <motion.p
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className={`text-3xl font-bold ${isPink ? 'text-rose-600' : 'text-neon-cyan'}`}
            >
              {stat.value}
            </motion.p>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
};

export default SimulationPanel;
