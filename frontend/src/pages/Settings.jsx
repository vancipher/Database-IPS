import React from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import { motion } from 'framer-motion';
import { Moon, Sun, Globe, Heart } from 'lucide-react';

const Settings = () => {
  const { t } = useTranslation();
  const { isDark, toggleTheme, isArabic, toggleLanguage, isPink, togglePinkTheme } = useTheme();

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

  const SettingCard = ({ icon: Icon, label, value, onChange }) => (
    <motion.div
      whileHover={{ y: -3 }}
      className={`p-6 rounded-lg border flex items-center justify-between ${isPink ? 'bg-gradient-to-br from-rose-50 to-pink-50 border-rose-200' : isDark ? 'bg-dark-card border-dark-border' : 'bg-white border-slate-200'} glass-morphism`}
    >
      <div className="flex items-center gap-4">
        <div className={`p-3 rounded-lg ${isPink ? 'bg-rose-100' : isDark ? 'bg-slate-900' : 'bg-slate-100'}`}>
          <Icon size={24} className={isPink ? 'text-rose-600' : 'text-neon-blue'} />
        </div>
        <div>
          <p className={`font-medium ${isPink ? 'text-rose-700' : isDark ? 'text-white' : 'text-slate-900'}`}>{label}</p>
          <p className={`text-sm ${isPink ? 'text-rose-600' : isDark ? 'text-slate-400' : 'text-slate-600'}`}>{value}</p>
        </div>
      </div>
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={onChange}
        className={`px-4 py-2 rounded-lg font-medium transition-all ${
          isPink
            ? 'bg-rose-100 hover:bg-rose-200 text-rose-700'
            : isDark
            ? 'bg-neon-blue/20 hover:bg-neon-blue/30 text-neon-blue'
            : 'bg-sky-100 hover:bg-sky-200 text-sky-700'
        }`}
      >
        Change
      </motion.button>
    </motion.div>
  );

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
          {t('settings')}
        </h2>
        <p className={`text-sm ${isPink ? 'text-rose-600' : isDark ? 'text-slate-400' : 'text-slate-600'}`}>
          Customize your Database Defense Agent experience
        </p>
      </motion.div>

      {/* Appearance Settings */}
      <motion.div variants={itemVariants}>
        <h3 className={`text-lg font-semibold mb-4 ${isPink ? 'text-rose-700' : 'text-neon-blue'}`}>Appearance</h3>
        <div className="space-y-4">
          <SettingCard
            icon={isDark ? Sun : Moon}
            label={isDark ? t('darkMode') : t('lightMode')}
            value={isDark ? 'Dark theme enabled' : 'Light theme enabled'}
            onChange={toggleTheme}
          />
          <SettingCard
            icon={Heart}
            label={t('pinkTheme')}
            value={isPink ? 'Pink theme enabled' : 'Pink theme disabled'}
            onChange={togglePinkTheme}
          />
        </div>
      </motion.div>

      {/* Language Settings */}
      <motion.div variants={itemVariants}>
        <h3 className={`text-lg font-semibold mb-4 ${isPink ? 'text-rose-700' : 'text-neon-blue'}`}>Language</h3>
        <div className="space-y-4">
          <SettingCard
            icon={Globe}
            label={t('language')}
            value={isArabic ? 'العربية' : 'English'}
            onChange={toggleLanguage}
          />
        </div>
      </motion.div>

      {/* System Information */}
      <motion.div variants={itemVariants}>
        <h3 className={`text-lg font-semibold mb-4 ${isPink ? 'text-rose-700' : 'text-neon-blue'}`}>System Information</h3>
        <motion.div
          whileHover={{ y: -3 }}
          className={`p-6 rounded-lg border ${isPink ? 'bg-gradient-to-br from-rose-50 to-pink-50 border-rose-200' : isDark ? 'bg-dark-card border-dark-border' : 'bg-white border-slate-200'} glass-morphism`}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { label: 'Application Version', value: 'v1.0.0' },
              { label: 'API Version', value: 'v1.2.3' },
              { label: 'Database Engine', value: 'PostgreSQL 15' },
              { label: 'AI Model', value: 'v4.2 Enterprise' },
              { label: 'Last Update', value: new Date().toLocaleDateString() },
              { label: 'Status', value: 'Operational' },
            ].map((info, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <p className={`text-sm ${isPink ? 'text-rose-600' : isDark ? 'text-slate-400' : 'text-slate-600'} mb-1`}>
                  {info.label}
                </p>
                <p className={`font-semibold ${isPink ? 'text-rose-700' : isDark ? 'text-white' : 'text-slate-900'}`}>
                  {info.value}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </motion.div>

      {/* Advanced Settings */}
      <motion.div variants={itemVariants}>
        <h3 className={`text-lg font-semibold mb-4 ${isPink ? 'text-rose-700' : 'text-neon-blue'}`}>Advanced Settings</h3>
        <motion.div
          whileHover={{ y: -3 }}
          className={`p-6 rounded-lg border ${isPink ? 'bg-gradient-to-br from-rose-50 to-pink-50 border-rose-200' : isDark ? 'bg-dark-card border-dark-border' : 'bg-white border-slate-200'} glass-morphism space-y-4`}
        >
          {[
            { label: 'Enable Real-time Notifications', enabled: true },
            { label: 'Auto-refresh Dashboard', enabled: true },
            { label: 'Detailed Logging', enabled: true },
            { label: 'AI Analysis Deep Learning', enabled: true },
          ].map((setting, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`flex items-center justify-between p-3 rounded-lg transition-all ${isPink ? 'hover:bg-rose-100/60' : isDark ? 'hover:bg-slate-800/50' : 'hover:bg-slate-100'}`}
            >
              <label className={`text-sm font-medium cursor-pointer ${isPink ? 'text-rose-700' : ''}`}>{setting.label}</label>
              <motion.div
                whileTap={{ scale: 0.95 }}
                className={`w-12 h-6 rounded-full transition-colors ${
                  setting.enabled
                    ? isPink ? 'bg-gradient-to-r from-rose-500 to-pink-500' : 'bg-gradient-to-r from-neon-blue to-neon-cyan'
                    : isDark
                    ? 'bg-slate-700'
                    : 'bg-slate-300'
                } relative`}
              >
                <motion.div
                  layout
                  className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${
                    setting.enabled ? 'right-1' : 'left-1'
                  }`}
                />
              </motion.div>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>

      {/* Database Connection */}
      <motion.div variants={itemVariants}>
        <h3 className={`text-lg font-semibold mb-4 ${isPink ? 'text-rose-700' : 'text-neon-blue'}`}>Database Connection</h3>
        <motion.div
          whileHover={{ y: -3 }}
          className={`p-6 rounded-lg border ${isPink ? 'bg-gradient-to-br from-rose-50 to-pink-50 border-rose-200' : isDark ? 'bg-dark-card border-dark-border' : 'bg-white border-slate-200'} glass-morphism`}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            {[
              { label: 'Host', value: 'db.production.local' },
              { label: 'Port', value: '5432' },
              { label: 'Database', value: 'security_db' },
              { label: 'Connection Pool', value: '50/50 active' },
            ].map((item, index) => (
              <div key={index}>
                <p className={`text-sm ${isPink ? 'text-rose-600' : isDark ? 'text-slate-400' : 'text-slate-600'} mb-1`}>
                  {item.label}
                </p>
                <p className={`font-semibold font-mono ${isPink ? 'text-rose-700' : isDark ? 'text-neon-cyan' : 'text-sky-600'}`}>
                  {item.value}
                </p>
              </div>
            ))}
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`w-full px-4 py-2 rounded-lg text-white font-medium transition-all ${isPink ? 'bg-gradient-to-r from-rose-500 to-pink-500' : 'bg-gradient-to-r from-neon-blue to-neon-cyan'}`}
          >
            Test Connection
          </motion.button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export default Settings;
