import React from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import { useSimulation } from '../context/SimulationContext';
import { motion } from 'framer-motion';
import { Shield, AlertTriangle, Lock } from 'lucide-react';

const ActionButton = ({ icon: Icon, label, onClick, variant = 'primary' }) => {
  const { isPink } = useTheme();
  const colorClass =
    isPink
      ? 'from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600'
      : variant === 'danger'
      ? 'from-red-600 to-red-700 hover:from-red-700 hover:to-red-800'
      : variant === 'warning'
      ? 'from-yellow-600 to-yellow-700 hover:from-yellow-700 hover:to-yellow-800'
      : 'from-neon-blue to-neon-cyan hover:from-neon-cyan hover:to-sky-400';

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r ${colorClass} text-white font-medium transition-all shadow-lg`}
    >
      <Icon size={18} />
      {label}
    </motion.button>
  );
};

const DefenseActions = () => {
  const { t } = useTranslation();
  const { isDark, isPink } = useTheme();
  const { executeDefenseAction, defenseActions, currentAttack } = useSimulation();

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

  const actions = [
    {
      icon: Lock,
      label: t('blockQuery'),
      onClick: () => executeDefenseAction('BLOCK', currentAttack?.id),
      variant: 'danger',
    },
    {
      icon: AlertTriangle,
      label: t('terminateSession'),
      onClick: () => executeDefenseAction('TERMINATE', currentAttack?.id),
      variant: 'warning',
    },
    {
      icon: Shield,
      label: t('flagUser'),
      onClick: () => executeDefenseAction('FLAG', currentAttack?.id),
      variant: 'warning',
    },
  ];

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
          {t('defenseActions')}
        </h2>
        <p className={`text-sm ${isPink ? 'text-rose-600' : isDark ? 'text-slate-400' : 'text-slate-600'}`}>
          Execute defensive measures and manage system responses
        </p>
      </motion.div>

      {/* Quick Actions */}
      <motion.div variants={itemVariants}>
        <div className={`p-6 rounded-lg border ${isPink ? 'bg-gradient-to-br from-rose-50 to-pink-50 border-rose-200' : isDark ? 'bg-dark-card border-dark-border' : 'bg-white border-slate-200'} glass-morphism`}>
          <h3 className={`text-lg font-semibold mb-4 ${isPink ? 'text-rose-700' : 'text-neon-blue'}`}>Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {actions.map((action, index) => (
              <motion.div
                key={index}
                whileHover={{ y: -5 }}
                className="flex justify-center"
              >
                <ActionButton
                  icon={action.icon}
                  label={action.label}
                  onClick={action.onClick}
                  variant={action.variant}
                />
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Defense Actions Log */}
      <motion.div variants={itemVariants}>
        <div className={`p-6 rounded-lg border ${isPink ? 'bg-gradient-to-br from-rose-50 to-pink-50 border-rose-200' : isDark ? 'bg-dark-card border-dark-border' : 'bg-white border-slate-200'} glass-morphism`}>
          <h3 className={`text-lg font-semibold mb-4 ${isPink ? 'text-rose-700' : 'text-neon-green'}`}>Defense Actions History</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {defenseActions.length === 0 ? (
              <p className={`text-center py-8 ${isPink ? 'text-rose-600' : 'text-slate-500'}`}>No defense actions yet</p>
            ) : (
              defenseActions.map((action, index) => (
                <motion.div
                  key={action.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`p-4 rounded-lg border-l-4 ${
                    action.type === 'BLOCK'
                      ? isPink ? 'border-rose-500 bg-rose-100/70' : 'border-red-500 bg-red-900/20'
                      : action.type === 'TERMINATE'
                      ? isPink ? 'border-pink-400 bg-pink-100/70' : 'border-yellow-500 bg-yellow-900/20'
                      : isPink ? 'border-rose-400 bg-rose-50/90' : 'border-blue-500 bg-blue-900/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h4 className={`font-semibold text-sm mb-1 ${isPink ? 'text-rose-700' : ''}`}>
                        {action.type === 'BLOCK'
                          ? 'Query Blocked'
                          : action.type === 'TERMINATE'
                          ? 'Session Terminated'
                          : 'User Flagged'}
                      </h4>
                      <p className={`text-xs ${isPink ? 'text-rose-600' : isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                        Risk Score: {action.riskScore}%
                      </p>
                    </div>
                    <span className={`text-xs font-mono ${isPink ? 'text-rose-500' : isDark ? 'text-slate-500' : 'text-slate-600'}`}>
                      {new Date(action.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </motion.div>

      {/* Defense Strategies */}
      <motion.div variants={itemVariants}>
        <div className={`p-6 rounded-lg border ${isPink ? 'bg-gradient-to-br from-rose-50 to-pink-50 border-rose-200' : isDark ? 'bg-dark-card border-dark-border' : 'bg-white border-slate-200'} glass-morphism`}>
          <h3 className={`text-lg font-semibold mb-4 ${isPink ? 'text-rose-700' : 'text-neon-purple'}`}>Active Defense Strategies</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                name: 'Adaptive Filtering',
                status: 'active',
                description: 'Dynamic query pattern filtering',
              },
              {
                name: 'Rate Limiting',
                status: 'active',
                description: 'Query flood prevention',
              },
              {
                name: 'Credential Monitoring',
                status: 'active',
                description: 'Brute force detection and blocking',
              },
              {
                name: 'Anomaly Isolation',
                status: 'standby',
                description: 'Quarantine suspicious sessions',
              },
            ].map((strategy, index) => (
              <motion.div
                key={index}
                whileHover={{ y: -3 }}
                className={`p-4 rounded-lg border ${isPink ? 'bg-white/70 border-rose-200' : isDark ? 'bg-slate-900/50 border-dark-border' : 'bg-slate-50 border-slate-300'}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-sm">{strategy.name}</h4>
                  <motion.div
                    animate={{
                      scale: strategy.status === 'active' ? [1, 1.2, 1] : 1,
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className={`w-2 h-2 rounded-full ${
                      strategy.status === 'active' ? (isPink ? 'bg-rose-500' : 'bg-neon-green') : 'bg-slate-500'
                    }`}
                  />
                </div>
                <p className={`text-xs ${isPink ? 'text-rose-600' : isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  {strategy.description}
                </p>
                <p className={`text-xs mt-2 ${strategy.status === 'active' ? (isPink ? 'text-rose-600' : 'text-neon-green') : 'text-slate-500'}`}>
                  Status: {strategy.status}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default DefenseActions;
