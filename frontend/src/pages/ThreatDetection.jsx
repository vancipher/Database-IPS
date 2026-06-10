import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import { useSimulation } from '../context/SimulationContext';
import ThreatAlert from '../components/ThreatAlert';
import { motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';

const ThreatDetection = () => {
  const { t } = useTranslation();
  const { isDark, isPink } = useTheme();
  const { detectedAttacks, currentAttack } = useSimulation();
  const [dismissedAttackId, setDismissedAttackId] = useState(null);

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
          {t('threatDetection')}
        </h2>
        <p className={`text-sm ${isPink ? 'text-rose-600' : isDark ? 'text-slate-400' : 'text-slate-600'}`}>
          Real-time threat detection and analysis
        </p>
      </motion.div>

      {/* Current Threat Alert */}
      <motion.div variants={itemVariants}>
        {currentAttack && dismissedAttackId !== currentAttack.id ? (
          <ThreatAlert
            attack={currentAttack}
            onClose={() => setDismissedAttackId(currentAttack.id)}
          />
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-6 rounded-lg border ${isPink ? 'bg-gradient-to-br from-rose-50 to-pink-50 border-rose-200' : isDark ? 'bg-dark-card border-green-500/30' : 'bg-slate-50 border-green-300'} glass-morphism`}
          >
            <div className="flex items-center gap-3">
              <motion.div
                animate={{
                  scale: [1, 1.2, 1],
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <div className={`w-3 h-3 rounded-full ${isPink ? 'bg-rose-500' : 'bg-neon-green'}`} />
              </motion.div>
              <p className={`font-semibold ${isPink ? 'text-rose-600' : 'text-neon-green'}`}>System Secure - No Active Threats</p>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Detected Attacks List */}
      <motion.div variants={itemVariants}>
        <div className={`p-6 rounded-lg border ${isPink ? 'bg-gradient-to-br from-rose-50 to-pink-50 border-rose-200' : isDark ? 'bg-dark-card border-dark-border' : 'bg-slate-50 border-slate-300'} glass-morphism`}>
          <h3 className={`text-lg font-semibold mb-4 flex items-center gap-2 ${isPink ? 'text-rose-700' : 'text-neon-blue'}`}>
            <AlertCircle size={20} />
            Recent Threat Detections ({detectedAttacks.length})
          </h3>

          <div className="space-y-3 max-h-96 overflow-y-auto">
            {detectedAttacks.length === 0 ? (
              <p className={`text-center py-8 ${isPink ? 'text-rose-600' : isDark ? 'text-slate-500' : 'text-slate-600'}`}>No threats detected</p>
            ) : (
              detectedAttacks.map((attack, index) => (
                <motion.div
                  key={attack.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`p-4 rounded-lg border-l-4 border-red-500 ${
                    isPink
                      ? 'bg-white/70 hover:bg-white/90'
                      : isDark
                      ? 'bg-slate-900/50 hover:bg-slate-800/70'
                      : 'bg-red-50 hover:bg-red-100'
                  } transition-all cursor-pointer`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h4 className={`font-semibold mb-2 ${isPink ? 'text-rose-600' : isDark ? 'text-red-400' : 'text-red-600'}`}>{attack.type}</h4>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className={isPink ? 'text-rose-600' : isDark ? 'text-slate-400' : 'text-slate-600'}>{t('source')}:</span>
                          <p className={`font-mono ${isPink ? 'text-rose-700' : isDark ? 'text-slate-200' : 'text-slate-900'}`}>{attack.source}</p>
                        </div>
                        <div>
                          <span className={isPink ? 'text-rose-600' : isDark ? 'text-slate-400' : 'text-slate-600'}>{t('riskScore')}:</span>
                          <motion.p
                            animate={{
                              color: attack.riskScore > 80 ? (isPink ? ['#f43f5e', '#ec4899', '#f43f5e'] : ['#ff0050', '#ff6b00', '#ff0050']) : (isPink ? '#ec4899' : '#00d9ff'),
                            }}
                            transition={{ duration: 1, repeat: Infinity }}
                            className="font-semibold"
                          >
                            {attack.riskScore}%
                          </motion.p>
                        </div>
                      </div>
                      <p className={`text-xs mt-2 font-mono ${isPink ? 'text-rose-500' : isDark ? 'text-slate-500' : 'text-slate-600'}`}>
                        {new Date(attack.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      className={`px-3 py-1 rounded text-xs font-semibold ${
                        attack.riskScore > 80
                          ? isPink
                            ? 'bg-rose-200/50 text-rose-700 border border-rose-400/50'
                            : isDark
                            ? 'bg-red-600/30 text-red-400 border border-red-500/50'
                            : 'bg-red-200 text-red-700 border border-red-400'
                          : isPink
                          ? 'bg-rose-100/50 text-rose-600 border border-rose-300/50'
                          : isDark
                          ? 'bg-yellow-600/30 text-yellow-400 border border-yellow-500/50'
                          : 'bg-yellow-200 text-yellow-700 border border-yellow-400'
                      }`}
                    >
                      {attack.riskScore > 80 ? 'CRITICAL' : 'HIGH'}
                    </motion.div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </motion.div>

      {/* Threat Stats */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { title: 'Total Threats', value: detectedAttacks.length, color: 'red' },
          { title: 'Critical Level', value: detectedAttacks.filter((a) => a.riskScore > 80).length, color: 'red' },
          { title: 'Blocked', value: Math.floor(detectedAttacks.length * 0.7), color: 'green' },
        ].map((stat, index) => (
          <motion.div
            key={index}
            whileHover={{ y: -5 }}
            className={`p-4 rounded-lg border ${isPink ? 'bg-gradient-to-br from-rose-50 to-pink-50 border-rose-200' : isDark ? 'bg-dark-card border-dark-border' : 'bg-white border-slate-200'} text-center glass-morphism`}
          >
            <p className={`text-sm ${isPink ? 'text-rose-600' : isDark ? 'text-slate-400' : 'text-slate-600'} mb-2`}>{stat.title}</p>
            <motion.p
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className={`text-3xl font-bold bg-gradient-to-r ${
                isPink
                  ? 'from-rose-500 to-pink-500'
                  : stat.color === 'red'
                  ? 'from-red-500 to-pink-500'
                  : 'from-neon-green to-green-500'
              } bg-clip-text text-transparent`}
            >
              {stat.value}
            </motion.p>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
};

export default ThreatDetection;
