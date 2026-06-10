import React from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import { useSimulation } from '../context/SimulationContext';
import TerminalLog from '../components/TerminalLog';
import { motion } from 'framer-motion';

const AIAnalysis = () => {
  const { t } = useTranslation();
  const { isDark, isPink } = useTheme();
  const { logs, clearLogs } = useSimulation();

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
          {t('aiAnalysis')}
        </h2>
        <p className={`text-sm ${isPink ? 'text-rose-600' : isDark ? 'text-slate-400' : 'text-slate-600'}`}>
          Real-time AI-powered query analysis and threat evaluation
        </p>
      </motion.div>

      {/* Analysis Panels Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {[
          {
            title: 'Query Analysis',
            items: [
              'Pattern Recognition: Enabled',
              'Anomaly Detection: Active',
              'Behavior Profiling: Running',
              'Syntax Validation: Complete',
            ],
            color: 'blue',
          },
          {
            title: 'Risk Evaluation',
            items: [
              'Threat Database: Updated',
              'Signature Matching: Active',
              'Heuristic Analysis: Running',
              'Confidence Score: 98.5%',
            ],
            color: 'purple',
          },
          {
            title: 'Decision Output',
            items: [
              'Allow: Low Risk Queries',
              'Block: High Risk Detected',
              'Monitor: Suspicious Activity',
              'Alert: Critical Threats',
            ],
            color: 'green',
          },
        ].map((panel, index) => (
          <motion.div
            key={index}
            whileHover={{ y: -5 }}
            className={`p-6 rounded-lg border ${isPink ? 'bg-gradient-to-br from-rose-50 to-pink-50 border-rose-200' : isDark ? 'bg-dark-card border-dark-border' : 'bg-white border-slate-200'} glass-morphism`}
          >
            <h3 className={`text-lg font-semibold mb-4 ${
              isPink
                ? 'text-rose-700'
                : panel.color === 'blue'
                ? 'text-neon-blue'
                : panel.color === 'purple'
                ? 'text-neon-purple'
                : 'text-neon-green'
            }`}>
              {panel.title}
            </h3>
            <div className="space-y-3">
              {panel.items.map((item, itemIndex) => (
                <motion.div
                  key={itemIndex}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: itemIndex * 0.1 }}
                  className="flex items-center gap-2 text-sm"
                >
                  <motion.div
                    animate={{
                      scale: [1, 1.3, 1],
                    }}
                    transition={{ duration: 2, repeat: Infinity, delay: itemIndex * 0.2 }}
                    className={`w-2 h-2 rounded-full flex-shrink-0 ${
                      isPink
                        ? 'bg-rose-500'
                        : panel.color === 'blue'
                        ? 'bg-neon-blue'
                        : panel.color === 'purple'
                        ? 'bg-neon-purple'
                        : 'bg-neon-green'
                    }`}
                  />
                  <span className={isPink ? 'text-rose-700' : isDark ? 'text-slate-300' : 'text-slate-700'}>{item}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Terminal Log */}
      <motion.div variants={itemVariants}>
        <TerminalLog logs={logs} onClear={clearLogs} />
      </motion.div>

      {/* AI Model Info */}
      <motion.div
        variants={itemVariants}
        className={`p-6 rounded-lg border ${isPink ? 'bg-gradient-to-br from-rose-50 to-pink-50 border-rose-200' : isDark ? 'bg-dark-card border-dark-border' : 'bg-white border-slate-200'} glass-morphism`}
      >
        <h3 className={`text-lg font-semibold mb-4 ${isPink ? 'text-rose-700' : 'text-neon-cyan'}`}>AI Engine Status</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className={`font-semibold text-sm mb-3 ${isPink ? 'text-rose-700' : isDark ? 'text-slate-300' : 'text-slate-700'}`}>Current Model</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className={isPink ? 'text-rose-600' : 'text-slate-400'}>Model Version:</span>
                <span className={isPink ? 'text-rose-700' : 'text-neon-cyan'}>v4.2 Enterprise</span>
              </div>
              <div className="flex justify-between">
                <span className={isPink ? 'text-rose-600' : 'text-slate-400'}>Training Data:</span>
                <span className={isPink ? 'text-rose-700' : 'text-neon-cyan'}>500M+ Queries</span>
              </div>
              <div className="flex justify-between">
                <span className={isPink ? 'text-rose-600' : 'text-slate-400'}>Accuracy:</span>
                <span className={isPink ? 'text-rose-600' : 'text-neon-green'}>99.2%</span>
              </div>
            </div>
          </div>
          <div>
            <h4 className={`font-semibold text-sm mb-3 ${isPink ? 'text-rose-700' : isDark ? 'text-slate-300' : 'text-slate-700'}`}>Processing Metrics</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className={isPink ? 'text-rose-600' : 'text-slate-400'}>Queries/Second:</span>
                <span className={isPink ? 'text-rose-700' : 'text-neon-cyan'}>1,245</span>
              </div>
              <div className="flex justify-between">
                <span className={isPink ? 'text-rose-600' : 'text-slate-400'}>Avg. Analysis Time:</span>
                <span className={isPink ? 'text-rose-700' : 'text-neon-cyan'}>2.3ms</span>
              </div>
              <div className="flex justify-between">
                <span className={isPink ? 'text-rose-600' : 'text-slate-400'}>System Load:</span>
                <motion.span
                  animate={{
                    color: isPink ? ['#db2777', '#ec4899', '#db2777'] : ['#00d9ff', '#00f0ff', '#00d9ff'],
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="font-semibold"
                >
                  42%
                </motion.span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default AIAnalysis;
