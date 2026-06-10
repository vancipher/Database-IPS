import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { useTranslation } from 'react-i18next';

const architectureFlow = [
  'Client query submission (/api/query)',
  'User validation + blacklist/whitelist checks',
  'SQL feature extraction (query_analyzer.py)',
  'Behavior anomaly scoring (anomaly_detector.py)',
  'Risk scoring + policy decision (risk_scorer.py)',
  'Decision: ALLOWED, WARNED, or BLOCKED',
  'Logging + alert creation + profile updates',
];

const codeMap = [
  { file: 'main.py', purpose: 'FastAPI routes, middleware, app lifecycle, CORS' },
  { file: 'defense_agent.py', purpose: 'Core defense orchestration and decision workflow' },
  { file: 'query_analyzer.py', purpose: 'SQL parsing, threat pattern extraction, payload signals' },
  { file: 'risk_scorer.py', purpose: 'Risk weighting and threshold-based actioning' },
  { file: 'anomaly_detector.py', purpose: 'Behavioral anomaly logic and user profile tracking' },
  { file: 'database.py / models.py / schemas.py', purpose: 'Persistence layer and API schema contracts' },
  { file: 'frontend/src/context/SimulationContext.jsx', purpose: 'Live synthetic/API telemetry integration' },
];

const testingNarrative = [
  {
    title: 'Goal',
    body: 'Demonstrate reliable detection for diverse SQL attack families while preserving safe query pass-through.',
  },
  {
    title: 'How to Present',
    body: 'Start with architecture flow, show live dashboard telemetry, then run attack payloads from Security Lab terminal and explain decision outputs.',
  },
  {
    title: 'What to Show Teacher',
    body: 'Risk score rationale, action taken, alert logs, and how false positives are managed with threshold tuning and pattern updates.',
  },
];

const ProjectManual = ({ onOpenLab }) => {
  const { isDark, isPink } = useTheme();
  const { t } = useTranslation();

  const panelClass = isPink
    ? 'bg-white/80 border-rose-200'
    : isDark
    ? 'bg-dark-card border-dark-border'
    : 'bg-white border-slate-200';

  const textClass = isPink ? 'text-rose-700' : isDark ? 'text-slate-300' : 'text-slate-700';

  return (
    <div className="space-y-6">
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-lg border p-6 ${panelClass}`}
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className={`text-3xl font-bold mb-2 ${isPink ? 'text-rose-700' : isDark ? 'text-white' : 'text-slate-900'}`}>
              {t('projectManualTitle')}
            </h2>
            <p className={textClass}>{t('projectManualSubtitle')}</p>
          </div>
          <button
            onClick={onOpenLab}
            className={`px-4 py-2 rounded-lg font-semibold transition-all border ${isPink ? 'bg-rose-100 text-rose-700 border-rose-300 hover:bg-rose-200' : isDark ? 'bg-neon-cyan/20 text-neon-cyan border-neon-cyan/40 hover:bg-neon-cyan/30' : 'bg-cyan-100 text-cyan-700 border-cyan-300 hover:bg-cyan-200'}`}
          >
            {t('goToSecurityLab')}
          </button>
        </div>
      </motion.section>

      <section className={`rounded-lg border p-6 ${panelClass}`}>
        <h3 className={`text-xl font-semibold mb-4 ${isPink ? 'text-rose-700' : isDark ? 'text-neon-cyan' : 'text-sky-700'}`}>
          {t('architectureFlowTitle')}
        </h3>
        <ol className="space-y-2 list-decimal list-inside">
          {architectureFlow.map((step) => (
            <li key={step} className={textClass}>{step}</li>
          ))}
        </ol>
      </section>

      <section className={`rounded-lg border p-6 ${panelClass}`}>
        <h3 className={`text-xl font-semibold mb-4 ${isPink ? 'text-rose-700' : isDark ? 'text-neon-cyan' : 'text-sky-700'}`}>
          {t('componentMapTitle')}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {codeMap.map((item) => (
            <div key={item.file} className={`rounded-lg border p-4 ${isPink ? 'bg-rose-50 border-rose-200' : isDark ? 'bg-slate-900/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
              <p className="font-semibold mb-1">{item.file}</p>
              <p className={textClass}>{item.purpose}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={`rounded-lg border p-6 ${panelClass}`}>
        <h3 className={`text-xl font-semibold mb-4 ${isPink ? 'text-rose-700' : isDark ? 'text-neon-cyan' : 'text-sky-700'}`}>
          {t('presentationGuideTitle')}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {testingNarrative.map((item) => (
            <div key={item.title} className={`rounded-lg border p-4 ${isPink ? 'bg-white border-rose-200' : isDark ? 'bg-slate-900/50 border-slate-700' : 'bg-white border-slate-200'}`}>
              <p className="font-semibold mb-2">{item.title}</p>
              <p className={textClass}>{item.body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default ProjectManual;
