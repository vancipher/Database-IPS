import React from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, X } from 'lucide-react';

const ThreatAlert = ({ attack, onClose }) => {
  const { t } = useTranslation();
  const { isDark, isPink } = useTheme();

  return (
    <AnimatePresence>
      {attack && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          className={`p-6 rounded-lg border-2 ${isPink ? 'border-rose-500 bg-gradient-to-br from-rose-50 to-pink-50' : 'border-red-500 bg-dark-card'} glass-morphism animate-alert-pulse relative overflow-hidden`}
        >
          {/* Animated border */}
          <motion.div
            animate={{
              opacity: [0.5, 1, 0.5],
            }}
            transition={{ duration: 1, repeat: Infinity }}
            className={`absolute inset-0 border-2 rounded-lg ${isPink ? 'border-rose-500' : 'border-red-500'}`}
          />

          {/* Alert banner */}
          <motion.div
            animate={{
              opacity: [0.8, 1, 0.8],
            }}
            transition={{ duration: 0.5, repeat: Infinity }}
            className={`absolute top-0 left-0 right-0 h-1 ${isPink ? 'bg-rose-500/20' : 'bg-red-500/20'}`}
          />

          <div className="flex items-start justify-between gap-4 relative z-10">
            <div className="flex items-start gap-4 flex-1">
              <motion.div
                animate={{
                  scale: [1, 1.2, 1],
                }}
                transition={{ duration: 0.5, repeat: Infinity }}
              >
                <AlertCircle className={`w-6 h-6 flex-shrink-0 ${isPink ? 'text-rose-500' : 'text-red-500'}`} />
              </motion.div>

              <div>
                <motion.h3
                  animate={{
                    textShadow: [
                      '0 0 0px rgba(255, 0, 80, 0)',
                      `0 0 10px rgba(${isPink ? '236, 72, 153' : '255, 0, 80'}, 1)`,
                      '0 0 0px rgba(255, 0, 80, 0)',
                    ],
                  }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                  className={`text-2xl font-bold mb-4 ${isPink ? 'text-rose-600' : 'text-red-500'}`}
                >
                  {t('intrusionDetected')}
                </motion.h3>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <span className={isPink ? 'text-rose-600' : 'text-slate-400'}>{t('attackType')}:</span>
                    <span className={`font-semibold ${isPink ? 'text-rose-600' : 'text-red-400'}`}>{attack.type}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={isPink ? 'text-rose-600' : 'text-slate-400'}>{t('source')}:</span>
                    <span className={`font-semibold ${isPink ? 'text-rose-600' : 'text-red-400'}`}>{attack.source}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={isPink ? 'text-rose-600' : 'text-slate-400'}>{t('riskScore')}:</span>
                    <motion.span
                      animate={{
                        color: isPink ? ['#f43f5e', '#ec4899', '#f43f5e'] : ['#ff0050', '#ff6b00', '#ff0050'],
                      }}
                      transition={{ duration: 1, repeat: Infinity }}
                      className="font-semibold"
                    >
                      {attack.riskScore}%
                    </motion.span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={isPink ? 'text-rose-600' : 'text-slate-400'}>{t('timestamp')}:</span>
                    <span className={`font-semibold ${isPink ? 'text-rose-600' : 'text-red-400'}`}>
                      {new Date(attack.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={onClose}
              className={isPink ? 'text-rose-600 hover:text-rose-700 flex-shrink-0' : 'text-slate-400 hover:text-white flex-shrink-0'}
            >
              <X size={20} />
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ThreatAlert;
