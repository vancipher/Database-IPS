import React, { useEffect, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { motion } from 'framer-motion';
import { Trash2 } from 'lucide-react';

const TerminalLog = ({ logs, onClear }) => {
  const { isDark, isPink } = useTheme();
  const [displayedLogs, setDisplayedLogs] = useState([]);

  useEffect(() => {
    // Show new logs with typing animation
    setDisplayedLogs(logs);
  }, [logs]);

  const getLogColor = (type) => {
    if (isPink) {
      switch (type) {
        case 'error':
          return 'text-rose-600';
        case 'success':
          return 'text-rose-500';
        case 'warning':
          return 'text-rose-600';
        default:
          return 'text-rose-600';
      }
    } else if (isDark) {
      switch (type) {
        case 'error':
          return 'text-red-400';
        case 'success':
          return 'text-neon-green';
        case 'warning':
          return 'text-yellow-400';
        default:
          return 'text-neon-cyan';
      }
    } else {
      switch (type) {
        case 'error':
          return 'text-red-600';
        case 'success':
          return 'text-green-600';
        case 'warning':
          return 'text-yellow-600';
        default:
          return 'text-sky-600';
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`p-6 rounded-lg border ${isPink ? 'bg-gradient-to-br from-rose-50 to-pink-50 border-rose-200' : isDark ? 'bg-dark-card border-dark-border' : 'bg-slate-50 border-slate-300'} glass-morphism flex flex-col h-96`}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className={`text-lg font-semibold font-mono ${isPink ? 'text-rose-700' : isDark ? 'text-neon-blue' : 'text-sky-700'}`}>$ System Logs</h3>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={onClear}
          className={`p-2 rounded-lg transition-all ${isPink ? 'hover:bg-rose-200/50 text-rose-600 hover:text-rose-700' : isDark ? 'hover:bg-dark-hover text-slate-400 hover:text-neon-blue' : 'hover:bg-slate-200 text-slate-600 hover:text-sky-600'}`}
          title="Clear logs"
        >
          <Trash2 size={18} />
        </motion.button>
      </div>

      <div
        className={`flex-1 overflow-y-auto font-mono text-sm space-y-1 p-4 rounded border ${
          isPink
            ? 'bg-white/50 border-rose-200 text-rose-900'
            : isDark
            ? 'bg-slate-950/50 border-dark-border text-slate-300'
            : 'bg-slate-100/50 border-slate-300 text-slate-900'
        }`}
      >
        {displayedLogs.length === 0 ? (
          <div className={isPink ? 'text-rose-400' : isDark ? 'text-slate-500' : 'text-slate-400'}>Ready for system events...</div>
        ) : (
          displayedLogs.map((log, index) => (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex items-start gap-2"
            >
              <span className={isPink ? 'text-rose-400 flex-shrink-0' : isDark ? 'text-slate-500 flex-shrink-0' : 'text-slate-400 flex-shrink-0'}>[{log.timestamp}]</span>
              <span className={`${getLogColor(log.type)}`}>{log.message}</span>
            </motion.div>
          ))
        )}
      </div>

      {/* Blinking cursor */}
      <motion.div
        animate={{ opacity: [1, 0] }}
        transition={{ duration: 0.8, repeat: Infinity }}
        className={`font-mono text-sm mt-2 ${isPink ? 'text-rose-500' : isDark ? 'text-neon-cyan' : 'text-sky-600'}`}
      >
        ▌
      </motion.div>
    </motion.div>
  );
};

export default TerminalLog;
