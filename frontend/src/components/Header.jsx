import React from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import { Moon, Sun, Globe, Heart } from 'lucide-react';
import { motion } from 'framer-motion';

const Header = ({ tabs, activeTab, setActiveTab }) => {
  const { t } = useTranslation();
  const { isDark, toggleTheme, isArabic, toggleLanguage, isPink, togglePinkTheme } = useTheme();

  const tabVariants = {
    inactive: { opacity: 0.6 },
    active: { opacity: 1 },
  };

  return (
    <header className={`sticky top-0 z-50 ${isPink ? 'bg-gradient-to-r from-rose-500 via-pink-500 to-rose-500' : isDark ? 'bg-dark-bg' : 'bg-white'} border-b ${isPink ? 'border-rose-600' : isDark ? 'border-dark-border' : 'border-slate-200'} backdrop-blur-sm shadow-sm`}>
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between py-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className={`w-10 h-10 rounded-lg ${isPink ? 'bg-white/20 backdrop-blur-sm border border-white/30' : 'bg-gradient-to-br from-neon-blue to-neon-cyan'} flex items-center justify-center text-white font-bold text-lg`}>
              {isPink ? '♥' : '◆'}
            </div>
            <h1 className={`text-2xl font-bold ${isPink ? 'text-white' : 'bg-gradient-to-r from-neon-blue via-neon-cyan to-sky-400 bg-clip-text text-transparent'}`}>
              Database Defense Agent
            </h1>
          </motion.div>

          <div className="flex items-center gap-3">
            {isPink && (
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={togglePinkTheme}
                className="p-2 rounded-lg bg-white/20 hover:bg-white/30 transition-all border border-white/30"
                title="Exit pink theme"
              >
                <Heart size={20} className="text-white fill-white" />
              </motion.button>
            )}

            {!isPink && (
              <>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={toggleTheme}
                  className={`p-2 rounded-lg transition-all ${isDark ? 'bg-dark-card hover:bg-dark-hover' : 'bg-slate-100 hover:bg-slate-200 border border-slate-300/60'}`}
                  title="Toggle theme"
                >
                  {isDark ? <Sun size={20} className="text-neon-blue" /> : <Moon size={20} className="text-sky-600" />}
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={togglePinkTheme}
                  className={`p-2 rounded-lg transition-all ${isDark ? 'bg-dark-card hover:bg-dark-hover' : 'bg-slate-100 hover:bg-slate-200 border border-slate-300/60'}`}
                  title="Pink theme"
                >
                  <Heart size={20} className="text-rose-500" />
                </motion.button>
              </>
            )}

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleLanguage}
              className={`p-2 rounded-lg transition-all ${isPink ? 'bg-white/20 hover:bg-white/30 border border-white/30' : isDark ? 'bg-dark-card hover:bg-dark-hover' : 'bg-slate-100 hover:bg-slate-200 border border-slate-300/60'} flex items-center gap-2`}
              title="Toggle language"
            >
              <Globe size={20} className={isPink ? 'text-white' : isDark ? 'text-neon-blue' : 'text-sky-600'} />
              <span className={`text-sm font-medium ${isPink ? 'text-white' : ''}`}>{isArabic ? 'EN' : 'AR'}</span>
            </motion.button>
          </div>
        </div>

        <div className={`flex overflow-x-auto gap-2 pb-4 border-t ${isPink ? 'border-rose-700/50' : isDark ? 'border-dark-border' : 'border-slate-200'}`}>
          {tabs.map((tab) => (
            <motion.button
              key={tab.id}
              variants={tabVariants}
              animate={activeTab === tab.id ? 'active' : 'inactive'}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg whitespace-nowrap font-medium transition-all relative ${
                activeTab === tab.id
                  ? isPink
                    ? 'bg-white/20 text-white border border-white/40 backdrop-blur-sm'
                    : isDark
                    ? 'bg-gradient-to-r from-neon-blue/20 to-neon-cyan/20 text-neon-blue border border-neon-blue/50'
                    : 'bg-sky-100 text-sky-700 border border-sky-300'
                  : isPink
                  ? 'text-white/70 hover:text-white'
                  : isDark
                  ? 'text-slate-400 hover:text-slate-300'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t(tab.labelKey)}
              {activeTab === tab.id && (
                <motion.div
                  layoutId="underline"
                  className={`absolute bottom-0 left-0 right-0 h-0.5 ${isPink ? 'bg-white' : 'bg-gradient-to-r from-neon-blue to-neon-cyan'}`}
                />
              )}
            </motion.button>
          ))}
        </div>
      </div>
    </header>
  );
};

export default Header;
