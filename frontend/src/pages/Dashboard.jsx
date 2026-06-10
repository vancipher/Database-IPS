import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import MetricCard from '../components/MetricCard';
import TrafficVisualization from '../components/TrafficVisualization';
import Charts from '../components/Charts';
import { useSimulation } from '../context/SimulationContext';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

const FloatingHeart = ({ delay, left }) => {
  return (
    <motion.div
      initial={{ y: 0, opacity: 0, scale: 0.7 }}
      animate={{ y: -420, opacity: [0, 0.45, 0.45, 0], scale: [0.7, 1, 0.8] }}
      transition={{
        duration: 6,
        delay: delay,
        ease: 'easeOut',
        repeat: Infinity,
      }}
      className="fixed text-rose-400/60 pointer-events-none text-xl"
      style={{ left: `${left}%`, bottom: 0, zIndex: 10 }}
    >
      ♥
    </motion.div>
  );
};

const Dashboard = ({ onOpenManual, onOpenLab }) => {
  const { t } = useTranslation();
  const { isDark, isPink } = useTheme();
  const { threatLevel, detectedAttacks, apiStats, simulationMode, isApiConnected } = useSimulation();
  const [metrics, setMetrics] = useState({
    totalQueries: 0,
    suspiciousQueries: detectedAttacks.length,
    activeSessions: 0,
  });

  useEffect(() => {
    setMetrics((prev) => ({
      ...prev,
      totalQueries: simulationMode === 'api' ? apiStats.totalQueries : prev.totalQueries,
      suspiciousQueries: detectedAttacks.length,
      activeSessions: simulationMode === 'api' ? apiStats.activeUsers : prev.activeSessions,
    }));
  }, [detectedAttacks, simulationMode, apiStats]);

  const getThreatColor = () => {
    switch (threatLevel) {
      case 'critical':
        return 'red';
      case 'high':
        return 'red';
      case 'medium':
        return 'purple';
      case 'low':
        return 'green';
      default:
        return 'blue';
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.08,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: 'spring',
        stiffness: 110,
        damping: 16,
      },
    },
  };

  const panelHover = {
    y: -3,
    transition: {
      duration: 0.2,
      ease: 'easeOut',
    },
  };

  return (
    <>
      {isPink && (
        <>
          <FloatingHeart delay={0} left={16} />
          <FloatingHeart delay={1.2} left={34} />
          <FloatingHeart delay={2.4} left={52} />
          <FloatingHeart delay={3.6} left={70} />
        </>
      )}

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-8"
      >
        <motion.div variants={itemVariants}>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className={`text-3xl font-bold mb-2 ${isPink ? 'text-rose-700' : isDark ? 'text-white' : 'text-slate-900'}`}>
                {t('realTimeMonitoring')}
              </h2>
              <p className={`text-sm ${isPink ? 'text-rose-600' : isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Monitoring database traffic and threats in real-time
              </p>
              {simulationMode === 'api' && (
                <p className={`text-xs mt-1 ${isApiConnected ? 'text-emerald-500' : 'text-red-500'}`}>
                  {isApiConnected ? 'API Live: dashboard is tracking real backend events' : 'API Offline: backend is not reachable'}
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <button
                onClick={onOpenManual}
                className={`px-4 py-2 rounded-lg font-semibold transition-all border ${isPink ? 'bg-white text-rose-600 border-rose-200 hover:bg-rose-50' : isDark ? 'bg-neon-blue/20 text-neon-blue border-neon-blue/40 hover:bg-neon-blue/30' : 'bg-sky-100 text-sky-700 border-sky-300 hover:bg-sky-200'}`}
              >
                {t('openProjectManual')}
              </button>
              <button
                onClick={onOpenLab}
                className={`px-4 py-2 rounded-lg font-semibold transition-all border ${isPink ? 'bg-rose-100 text-rose-700 border-rose-300 hover:bg-rose-200' : isDark ? 'bg-neon-cyan/20 text-neon-cyan border-neon-cyan/40 hover:bg-neon-cyan/30' : 'bg-cyan-100 text-cyan-700 border-cyan-300 hover:bg-cyan-200'}`}
              >
                {t('openSecurityLab')}
              </button>
            </div>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            label={t('totalQueries')}
            value={metrics.totalQueries.toLocaleString()}
            color="blue"
            trend={2.5}
          />
          <MetricCard
            label={t('suspiciousQueries')}
            value={metrics.suspiciousQueries}
            color="red"
            trend={-1.2}
          />
          <MetricCard
            label={t('threatLevel')}
            value={threatLevel.toUpperCase()}
            color={getThreatColor()}
            subtext="Current system status"
          />
          <MetricCard
            label={t('activeSessions')}
            value={metrics.activeSessions}
            color="green"
            subtext="Connected users and services"
          />
        </motion.div>

        <motion.div variants={itemVariants} whileHover={panelHover}>
          <TrafficVisualization />
        </motion.div>

        <motion.div variants={itemVariants} whileHover={panelHover}>
          <Charts />
        </motion.div>

        <motion.div
          variants={itemVariants}
          whileHover={panelHover}
          className={`p-6 rounded-lg border ${isPink ? 'bg-gradient-to-br from-rose-50 to-pink-50 border-rose-200' : isDark ? 'bg-dark-card border-dark-border' : 'bg-slate-50 border-slate-300'} glass-morphism`}
        >
          <h3 className={`text-lg font-semibold mb-4 ${isPink ? 'text-rose-700' : isDark ? 'text-neon-cyan' : 'text-sky-700'}`}>System Status</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { name: 'Database Connection', status: 'healthy' },
              { name: 'AI Engine', status: 'healthy' },
              { name: 'Defense System', status: 'healthy' },
              { name: 'Log Storage', status: 'healthy' },
            ].map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12 + index * 0.05 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className={`p-4 rounded-lg border ${isPink ? 'bg-white/70 border-rose-200' : isDark ? 'bg-slate-900/50 border-dark-border' : 'bg-white border-slate-200'}`}
              >
                <p className={`text-sm font-medium mb-2 ${isPink ? 'text-rose-600' : isDark ? 'text-slate-400' : 'text-slate-600'}`}>{item.name}</p>
                <div className="flex items-center gap-2">
                  <motion.div
                    animate={{
                      scale: [1, 1.15, 1],
                      opacity: [0.8, 1, 0.8],
                    }}
                    transition={{ duration: 1.8, repeat: Infinity }}
                    className={`w-2 h-2 rounded-full ${isPink ? 'bg-rose-500' : isDark ? 'bg-neon-green' : 'bg-sky-500'}`}
                  />
                  <span className={`text-sm ${isPink ? 'text-rose-600 font-semibold' : isDark ? 'text-neon-green' : 'text-sky-600 font-semibold'}`}>
                    {item.status}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </>
  );
};

export default Dashboard;
