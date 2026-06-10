import React, { useMemo } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useSimulation } from '../context/SimulationContext';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#ff0050', '#ff6b00', '#ffb300', '#00d9ff'];
const PINK_COLORS = ['#f43f5e', '#ec4899', '#e879f9', '#d946ef'];

const ChartContainer = ({ title, children }) => {
  const { isDark, isPink } = useTheme();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      className={`p-6 rounded-lg border ${isPink ? 'bg-gradient-to-br from-rose-50 to-pink-50 border-rose-300/50' : isDark ? 'bg-dark-card border-dark-border' : 'bg-white border-slate-200'} glass-morphism`}
    >
      <h3 className={`text-lg font-semibold mb-6 ${isPink ? 'text-rose-700' : isDark ? 'text-neon-blue' : 'text-sky-700'}`}>{title}</h3>
      {children}
    </motion.div>
  );
};

const Charts = () => {
  const { isDark, isPink } = useTheme();
  const { queryRate, detectedAttacks, ATTACK_TYPES } = useSimulation();

  const queryRateData = useMemo(() => {
    if (!queryRate || queryRate.length === 0) {
      return [{ time: '--:--', rate: 0 }];
    }
    return queryRate.slice(-20);
  }, [queryRate]);

  const attackDistributionData = useMemo(() => {
    const typeLabels = Object.values(ATTACK_TYPES);
    const baseCounts = typeLabels.reduce((acc, label) => {
      acc[label] = 0;
      return acc;
    }, {});

    detectedAttacks.forEach((attack) => {
      const key = attack.type;
      if (baseCounts[key] !== undefined) {
        baseCounts[key] += 1;
      } else {
        baseCounts.Other = (baseCounts.Other || 0) + 1;
      }
    });

    const rows = Object.entries(baseCounts).map(([name, value]) => ({ name, value }));
    const total = rows.reduce((sum, row) => sum + row.value, 0);

    if (total === 0) {
      return [{ name: 'No Attacks Yet', value: 1 }];
    }

    return rows.filter((row) => row.value > 0);
  }, [detectedAttacks, ATTACK_TYPES]);

  const gridColor = isPink ? '#fbcfe8' : isDark ? '#334155' : '#e2e8f0';
  const axisColor = isPink ? '#f472b6' : isDark ? '#94a3b8' : '#64748b';
  const lineColor = isPink ? '#ec4899' : '#00d9ff';
  const chartColors = isPink ? PINK_COLORS : COLORS;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <ChartContainer title="Query Rate Over Time">
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={queryRateData}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis stroke={axisColor} dataKey="time" />
            <YAxis stroke={axisColor} />
            <Tooltip
              contentStyle={{
                backgroundColor: isPink ? '#fdf2f8' : isDark ? '#1e293b' : '#f8fafc',
                border: `1px solid ${isPink ? '#fbcfe8' : isDark ? '#334155' : '#e2e8f0'}`,
                borderRadius: '8px',
                color: isPink ? '#be185d' : isDark ? '#e2e8f0' : '#1e293b',
              }}
            />
            <Line
              type="monotone"
              dataKey="rate"
              stroke={lineColor}
              dot={{ r: 2 }}
              activeDot={{ r: 4 }}
              strokeWidth={3}
              isAnimationActive={true}
              animationDuration={600}
            />
          </LineChart>
        </ResponsiveContainer>
      </ChartContainer>

      <ChartContainer title="Attack Distribution">
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={attackDistributionData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, value }) => `${name}: ${value}`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {attackDistributionData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={chartColors[index % chartColors.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: isPink ? '#fdf2f8' : isDark ? '#1e293b' : '#f8fafc',
                border: `1px solid ${isPink ? '#fbcfe8' : isDark ? '#334155' : '#e2e8f0'}`,
                borderRadius: '8px',
                color: isPink ? '#be185d' : isDark ? '#e2e8f0' : '#1e293b',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </ChartContainer>
    </div>
  );
};

export default Charts;
