import React, { useEffect, useMemo, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useSimulation } from '../context/SimulationContext';
import { motion } from 'framer-motion';

const TrafficVisualization = () => {
  const { isDark, isPink } = useTheme();
  const { queryRate, detectedAttacks, isSimulationRunning, simulationMode } = useSimulation();
  const [packets, setPackets] = useState([]);
  const isLiveFlow = isSimulationRunning || simulationMode === 'api';

  const latestRate = queryRate.length > 0 ? queryRate[queryRate.length - 1].rate : 0;
  const recentAttacks = detectedAttacks.slice(0, 8);
  const avgRisk = recentAttacks.length
    ? Math.round(recentAttacks.reduce((sum, attack) => sum + attack.riskScore, 0) / recentAttacks.length)
    : 0;
  const laneCount = Math.min(6, Math.max(3, Math.floor(latestRate / 35) + 2));
  const lanes = useMemo(
    () => Array.from({ length: laneCount }, (_, i) => 20 + i * (60 / (laneCount - 1 || 1))),
    [laneCount]
  );

  useEffect(() => {
    if (!isLiveFlow) {
      setPackets([]);
      return;
    }

    const packetCount = Math.min(10, Math.max(3, Math.floor(latestRate / 25)));
    const durationBase = Math.max(1.2, 3.6 - latestRate / 120);

    const generatedPackets = Array.from({ length: packetCount }).map((_, i) => ({
      id: `${Date.now()}-${i}`,
      lane: lanes[i % lanes.length],
      delay: i * 0.12,
      duration: Number((durationBase + (i % 3) * 0.25).toFixed(2)),
    }));

    setPackets(generatedPackets);
  }, [isLiveFlow, latestRate, lanes]);

  const accentColor = isPink ? '#ec4899' : isDark ? '#00d9ff' : '#0284c7';
  const lightAccent = isPink ? '#f472b6' : isDark ? '#00f0ff' : '#38bdf8';
  const threatColor = avgRisk >= 85 ? '#ef4444' : avgRisk >= 65 ? '#f59e0b' : accentColor;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`p-6 rounded-lg border ${isPink ? 'bg-gradient-to-br from-rose-50 to-pink-50 border-rose-300/50' : isDark ? 'bg-dark-card border-dark-border' : 'bg-white border-slate-200'} glass-morphism`}
    >
      <h3 className={`text-lg font-semibold mb-6 ${isPink ? 'text-rose-700' : isDark ? 'text-neon-blue' : 'text-sky-700'}`}>
        Traffic Flow
      </h3>

      <div className={`relative h-64 rounded-lg overflow-hidden border ${isPink ? 'bg-gradient-to-br from-rose-100/30 to-pink-100/30 border-rose-300/30' : isDark ? 'bg-gradient-to-br from-slate-900/30 to-slate-800/30 border-neon-blue/20' : 'bg-gradient-to-br from-sky-50 to-slate-100 border-sky-200'}`}>
        {/* Background grid */}
        <div className="absolute inset-0 opacity-10">
          <div className={`absolute inset-0 bg-[linear-gradient(90deg,${accentColor}_1px,transparent_1px)] bg-[size:20px]`} />
          <div className={`absolute inset-0 bg-[linear-gradient(${accentColor}_1px,transparent_1px)] bg-[size:20px]`} />
        </div>

        {/* Connection lines and nodes */}
        <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
          {/* Left nodes */}
          {lanes.map((laneY, laneIndex) => (
            <g key={`lane-${laneIndex}`}>
              <motion.circle
                cx="20%"
                cy={`${laneY}%`}
                r="4"
                fill={accentColor}
                opacity="0.8"
                animate={{ r: [4, 6, 4] }}
                transition={{ duration: 2, repeat: Infinity, delay: laneIndex * 0.2 }}
              />
              <motion.circle
                cx="80%"
                cy={`${laneY}%`}
                r="4"
                fill={lightAccent}
                opacity="0.8"
                animate={{ r: [4, 6, 4] }}
                transition={{ duration: 2, repeat: Infinity, delay: laneIndex * 0.2 }}
              />
              <line x1="20%" y1={`${laneY}%`} x2="80%" y2={`${laneY}%`} stroke={accentColor} strokeWidth="1" opacity="0.3" />
            </g>
          ))}
        </svg>

        {/* Data packets flowing */}
        {packets.map((packet) => (
          <motion.div
            key={packet.id}
            initial={{ x: '5%' }}
            animate={{ x: '90%' }}
            transition={{
              duration: packet.duration,
              delay: packet.delay,
              repeat: Infinity,
              repeatType: 'loop',
            }}
            className="absolute w-2 h-2 rounded-full"
            style={{
              top: `${packet.lane}%`,
              backgroundColor: threatColor,
              boxShadow: `0 0 10px ${threatColor}`,
            }}
          />
        ))}

        {/* Animated glow effect */}
        <motion.div
          animate={{
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{ duration: 2, repeat: Infinity }}
          className={`absolute inset-0 border ${isPink ? 'border-rose-400/30' : isDark ? 'border-neon-blue/30' : 'border-sky-400/30'}`}
        />

        {/* Scan line effect for CIA style */}
        {isDark && (
          <motion.div
            animate={{ top: ['0%', '100%'] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="absolute left-0 right-0 h-1 bg-gradient-to-b from-neon-blue/50 to-transparent"
          />
        )}
      </div>

      <p className={`text-xs mt-4 ${isPink ? 'text-rose-600' : isDark ? 'text-slate-400' : 'text-slate-600'}`}>
        {isLiveFlow
          ? `Live flow: ${latestRate} req/min, ${recentAttacks.length} recent attacks, avg risk ${avgRisk || 0}%`
          : 'Start simulation or switch to API mode to drive traffic flow from real events'}
      </p>
    </motion.div>
  );
};

export default TrafficVisualization;
