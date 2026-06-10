import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

const MetricCard = ({ label, value, subtext, color = 'blue', trend = null }) => {
  const { isDark, isPink } = useTheme();

  const colorClasses = {
    blue: isPink ? 'from-rose-400 to-pink-400' : isDark ? 'from-neon-blue to-neon-cyan' : 'from-sky-400 to-sky-600',
    red: isPink ? 'from-rose-500 to-pink-500' : isDark ? 'from-red-500 to-pink-500' : 'from-red-400 to-red-600',
    green: isPink ? 'from-rose-400 to-pink-400' : isDark ? 'from-neon-green to-green-500' : 'from-green-400 to-green-600',
    purple: isPink ? 'from-rose-400 to-pink-400' : isDark ? 'from-neon-purple to-purple-600' : 'from-purple-400 to-purple-600',
  };

  const bgClass = isPink ? 'bg-gradient-to-br from-rose-50 to-pink-50 border-rose-300/50 hover:border-rose-400' : isDark ? 'bg-dark-card border-dark-border hover:border-neon-blue/50' : 'bg-white border-slate-200 hover:border-sky-400';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      className={`p-6 rounded-lg border transition-all ${bgClass} glass-morphism`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className={`text-sm font-medium ${isPink ? 'text-rose-600' : isDark ? 'text-slate-400' : 'text-slate-600'}`}>{label}</p>
          <p className={`text-3xl font-bold mt-2 bg-gradient-to-r ${colorClasses[color]} bg-clip-text text-transparent`}>
            {value}
          </p>
          {subtext && <p className={`text-xs mt-1 ${isPink ? 'text-rose-600' : isDark ? 'text-slate-500' : 'text-slate-600'}`}>{subtext}</p>}
        </div>
        {trend && (
          <div className={`text-sm font-semibold flex items-center gap-1 ${trend > 0 ? (isPink ? 'text-rose-600' : isDark ? 'text-red-500' : 'text-red-600') : (isPink ? 'text-rose-600' : isDark ? 'text-neon-green' : 'text-green-600')}`}>
            {trend > 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default MetricCard;
