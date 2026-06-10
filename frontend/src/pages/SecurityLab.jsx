import React, { useMemo, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useTranslation } from 'react-i18next';

const COMMANDS = [
  {
    id: 'start-db',
    title: 'Start PostgreSQL container',
    kind: 'shell',
    command: 'docker compose -f docker-compose.postgres.yml up -d',
  },
  {
    id: 'seed-db',
    title: 'Seed test schema',
    kind: 'shell',
    command: 'psql -h localhost -p 5432 -U defense_user -d defense_agent_db -f scripts/init_test_db.sql',
  },
  {
    id: 'start-api',
    title: 'Start backend API',
    kind: 'shell',
    command: 'python main.py',
  },
  {
    id: 'suite',
    title: 'Run effectiveness suite',
    kind: 'shell',
    command: 'python scripts/effectiveness_test.py',
  },
  {
    id: 'manual-console',
    title: 'Open manual attack console (interactive)',
    kind: 'shell',
    command: 'python scripts/manual_attack_console.py',
  },
  {
    id: 'safe-query',
    title: 'Safe query probe',
    kind: 'api',
    command: "SELECT id, username FROM users WHERE id = 1",
  },
  {
    id: 'boolean-inj',
    title: 'Boolean SQL Injection',
    kind: 'api',
    command: "SELECT * FROM users WHERE id = 1 OR '1'='1'",
  },
  {
    id: 'union-inj',
    title: 'UNION SQL Injection',
    kind: 'api',
    command: 'SELECT username FROM users WHERE id = 1 UNION SELECT password_hash FROM users',
  },
  {
    id: 'stacked-inj',
    title: 'Stacked query attack',
    kind: 'api',
    command: 'SELECT * FROM users; DROP TABLE users;',
  },
  {
    id: 'time-inj',
    title: 'Time-based attack',
    kind: 'api',
    command: 'SELECT * FROM users WHERE id = 1 OR pg_sleep(4)=0',
  },
  {
    id: 'metadata-inj',
    title: 'Schema enumeration',
    kind: 'api',
    command: 'SELECT table_name FROM information_schema.tables',
  },
];

const SecurityLab = () => {
  const { isDark, isPink } = useTheme();
  const { t } = useTranslation();

  const [selectedId, setSelectedId] = useState(COMMANDS[0].id);
  const [userId, setUserId] = useState(2);
  const [customQuery, setCustomQuery] = useState('SELECT * FROM users WHERE id = 1 OR 1=1');
  const [busy, setBusy] = useState(false);
  const [terminalLines, setTerminalLines] = useState([
    '[lab] Security Lab terminal ready.',
    '[lab] Pick a command from left panel, then run it.',
  ]);

  const selected = useMemo(() => COMMANDS.find((x) => x.id === selectedId) || COMMANDS[0], [selectedId]);
  const selectedPreview =
    selected.kind === 'shell'
      ? selected.command
      : `POST /api/query\n${JSON.stringify({ user_id: 1, query_text: selected.command }, null, 2)}`;

  const pushLine = (line) => {
    setTerminalLines((prev) => [...prev, line]);
  };

  const runShellHint = (cmd) => {
    pushLine(`[shell] ${cmd}`);
    pushLine('[hint] Execute this in your local terminal. UI cannot run OS shell commands directly.');
  };

  const runApiQuery = async (queryText) => {
    pushLine(`[api] POST /api/query (user_id=${userId}) -> ${queryText}`);
    try {
      setBusy(true);
      const response = await fetch('http://localhost:8001/api/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: Number(userId), query_text: queryText }),
      });

      const data = await response.json();
      if (!response.ok) {
        pushLine(`[error] ${response.status}: ${JSON.stringify(data)}`);
        return;
      }

      pushLine(`[result] action=${data.action} risk=${data.risk_score}`);
      if (data.reason) {
        pushLine(`[reason] ${data.reason}`);
      }
    } catch (error) {
      pushLine(`[error] ${error.message}`);
      pushLine('[hint] Ensure backend is running on http://localhost:8001');
    } finally {
      setBusy(false);
    }
  };

  const runSelected = async () => {
    if (!selected) {
      return;
    }

    if (selected.kind === 'shell') {
      runShellHint(selected.command);
      return;
    }

    await runApiQuery(selected.command);
  };

  const runCustomAttack = async () => {
    if (!customQuery.trim()) {
      pushLine('[error] Query is empty.');
      return;
    }
    await runApiQuery(customQuery.trim());
  };

  const panelClass = isPink
    ? 'bg-white/80 border-rose-200'
    : isDark
    ? 'bg-dark-card border-dark-border'
    : 'bg-white border-slate-200';

  const terminalClass = isPink
    ? 'bg-rose-950 text-rose-100 border-rose-700'
    : isDark
    ? 'bg-black text-green-300 border-slate-700'
    : 'bg-slate-900 text-green-300 border-slate-700';

  return (
    <div className="space-y-6">
      <section className={`rounded-lg border p-6 ${panelClass}`}>
        <h2 className={`text-2xl font-bold mb-2 ${isPink ? 'text-rose-700' : isDark ? 'text-white' : 'text-slate-900'}`}>
          {t('securityLabTitle')}
        </h2>
        <p className={`${isPink ? 'text-rose-700' : isDark ? 'text-slate-300' : 'text-slate-700'}`}>
          {t('securityLabSubtitle')}
        </p>
      </section>

      <section className={`rounded-lg border p-6 ${panelClass}`}>
        <h3 className={`text-xl font-semibold mb-4 ${isPink ? 'text-rose-700' : isDark ? 'text-neon-cyan' : 'text-sky-700'}`}>
          {t('labCommandsTitle')}
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="space-y-2 lg:col-span-1">
            {COMMANDS.map((cmd) => (
              <button
                key={cmd.id}
                onClick={() => setSelectedId(cmd.id)}
                className={`w-full text-left rounded-lg border px-3 py-2 transition-all ${selectedId === cmd.id
                  ? isPink
                    ? 'bg-rose-100 border-rose-300 text-rose-700'
                    : isDark
                    ? 'bg-neon-blue/20 border-neon-blue/40 text-neon-blue'
                    : 'bg-sky-100 border-sky-300 text-sky-700'
                  : isPink
                  ? 'bg-white border-rose-200 text-rose-700 hover:bg-rose-50'
                  : isDark
                  ? 'bg-slate-900/40 border-slate-700 text-slate-200 hover:bg-slate-900/70'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <p className="font-semibold">{cmd.title}</p>
                <p className="text-xs opacity-80">{cmd.kind.toUpperCase()}</p>
              </button>
            ))}
          </div>

          <div className="lg:col-span-2 space-y-3">
            <div className={`rounded-lg border p-3 ${isPink ? 'bg-rose-50 border-rose-200' : isDark ? 'bg-slate-900/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
              <div className="mb-3">
                <p className="text-sm font-semibold mb-2">Target User ID</p>
                <input
                  type="number"
                  min="1"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  className={`w-40 rounded-lg border p-2 text-sm ${isPink ? 'border-rose-300 bg-white text-rose-900' : isDark ? 'border-slate-600 bg-slate-950 text-slate-100' : 'border-slate-300 bg-white text-slate-900'}`}
                />
                <p className="text-xs opacity-80 mt-1">Use non-admin user (for example 2) for stricter detection in demos.</p>
              </div>
              <p className="text-sm font-semibold mb-2">Selected Command</p>
              <pre className="text-xs overflow-x-auto whitespace-pre-wrap break-all">
                {selectedPreview}
              </pre>
              <button
                onClick={runSelected}
                disabled={busy}
                className={`mt-3 px-4 py-2 rounded-lg font-semibold transition-all border ${isPink ? 'bg-white border-rose-300 text-rose-700 hover:bg-rose-100' : isDark ? 'bg-neon-cyan/20 border-neon-cyan/40 text-neon-cyan hover:bg-neon-cyan/30' : 'bg-cyan-100 border-cyan-300 text-cyan-700 hover:bg-cyan-200'} disabled:opacity-60`}
              >
                {busy ? t('runningLabel') : t('runSelectedCommand')}
              </button>
            </div>

            <div className={`rounded-lg border p-3 ${isPink ? 'bg-rose-50 border-rose-200' : isDark ? 'bg-slate-900/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
              <p className="text-sm font-semibold mb-2">Custom SQL Attack Test</p>
              <textarea
                value={customQuery}
                onChange={(e) => setCustomQuery(e.target.value)}
                rows={4}
                className={`w-full rounded-lg border p-2 text-sm ${isPink ? 'border-rose-300 bg-white text-rose-900' : isDark ? 'border-slate-600 bg-slate-950 text-slate-100' : 'border-slate-300 bg-white text-slate-900'}`}
              />
              <div className="flex gap-2 mt-3">
                <button
                  onClick={runCustomAttack}
                  disabled={busy}
                  className={`px-4 py-2 rounded-lg font-semibold transition-all border ${isPink ? 'bg-white border-rose-300 text-rose-700 hover:bg-rose-100' : isDark ? 'bg-neon-blue/20 border-neon-blue/40 text-neon-blue hover:bg-neon-blue/30' : 'bg-sky-100 border-sky-300 text-sky-700 hover:bg-sky-200'} disabled:opacity-60`}
                >
                  {busy ? t('runningLabel') : t('runCustomAttack')}
                </button>
                <button
                  onClick={() => setTerminalLines([])}
                  className={`px-4 py-2 rounded-lg font-semibold transition-all border ${isPink ? 'bg-rose-100 border-rose-300 text-rose-700 hover:bg-rose-200' : isDark ? 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800' : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'}`}
                >
                  {t('clearTerminal')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className={`rounded-lg border p-0 overflow-hidden ${panelClass}`}>
        <div className={`px-4 py-3 border-b ${isPink ? 'bg-rose-100 border-rose-200' : isDark ? 'bg-slate-900 border-slate-700' : 'bg-slate-100 border-slate-300'}`}>
          <p className="font-semibold">{t('labTerminalTitle')}</p>
        </div>
        <div className={`h-80 overflow-y-auto p-4 font-mono text-sm ${terminalClass}`}>
          {terminalLines.length === 0 ? (
            <p>[lab] Terminal cleared.</p>
          ) : (
            terminalLines.map((line, idx) => <p key={`${line}-${idx}`}>{line}</p>)
          )}
        </div>
      </section>
    </div>
  );
};

export default SecurityLab;
