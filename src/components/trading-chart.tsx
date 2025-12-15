'use client';

import { useState } from 'react';
import {
  ComposedChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Line,
} from 'recharts';
import { generateCandlestickData } from '@/lib/mock-data';

interface TradingChartProps {
  tokenSymbol: string;
}

export function TradingChart({ tokenSymbol }: TradingChartProps) {
  const [selectedTimeframe, setSelectedTimeframe] = useState('15m');
  const data = generateCandlestickData(7);

  // Convert candlestick data to line chart data
  const chartData = data.map((d) => ({
    time: new Date(d.time * 1000).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    }),
    price: d.close,
    volume: d.volume,
    high: d.high,
    low: d.low,
    color: d.close > d.open ? '#10b981' : '#ef4444',
  }));

  const timeframes = ['1s', '1m', '5m', '15m', '1h', '4h', 'D'];

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {timeframes.map((timeframe) => (
            <button
              key={timeframe}
              onClick={() => setSelectedTimeframe(timeframe)}
              className={`px-3 py-1 text-xs rounded transition-colors ${
                timeframe === selectedTimeframe
                  ? 'bg-purple-600/20 text-purple-400 border border-purple-600/50'
                  : 'bg-gray-800/50 text-gray-400 hover:bg-gray-700 border border-transparent'
              }`}
            >
              {timeframe}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button className="px-3 py-1 text-xs bg-gray-800/50 text-gray-400 rounded hover:bg-gray-700 border border-gray-800">
            Cours / MCAP
          </button>
          <button className="px-3 py-1 text-xs bg-gray-800/50 text-gray-400 rounded hover:bg-gray-700 border border-gray-800">
            Afficher le graphique des cours de {tokenSymbol}/SOL
          </button>
        </div>
      </div>

      <div className="rounded-lg overflow-hidden border border-gray-800 bg-[#0a0b0d] p-4">
        <div className="mb-4">
          <div className="flex items-center gap-4 text-sm mb-2">
            <div>
              <span className="text-gray-400">O </span>
              <span className="text-red-500">0.01106</span>
            </div>
            <div>
              <span className="text-gray-400">H </span>
              <span className="text-green-500">0.01106</span>
            </div>
            <div>
              <span className="text-gray-400">B </span>
              <span className="text-white">0.01098</span>
            </div>
            <div>
              <span className="text-gray-400">C </span>
              <span className="text-red-500">0.01098</span>
            </div>
            <div>
              <span className="text-gray-400">-0.00008 (-0.68%)</span>
            </div>
          </div>
          <div className="text-xs text-gray-500">
            Volume SMA <span className="text-purple-400">257</span>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={400}>
          <ComposedChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
            <XAxis
              dataKey="time"
              stroke="#9ca3af"
              style={{ fontSize: '11px' }}
              tickLine={false}
            />
            <YAxis
              yAxisId="price"
              orientation="right"
              stroke="#9ca3af"
              style={{ fontSize: '11px' }}
              domain={['auto', 'auto']}
              tickLine={false}
            />
            <YAxis
              yAxisId="volume"
              orientation="left"
              stroke="#9ca3af"
              style={{ fontSize: '11px' }}
              domain={[0, 'auto']}
              hide
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1f2937',
                border: '1px solid #374151',
                borderRadius: '8px',
                color: '#fff',
              }}
              labelStyle={{ color: '#9ca3af' }}
            />
            <Bar
              yAxisId="volume"
              dataKey="volume"
              fill="#374151"
              opacity={0.3}
            />
            <Line
              yAxisId="price"
              type="monotone"
              dataKey="price"
              stroke="#10b981"
              strokeWidth={2}
              dot={false}
            />
          </ComposedChart>
        </ResponsiveContainer>

        <div className="flex items-center justify-between mt-4 text-xs text-gray-400">
          <div className="flex items-center gap-4">
            <button className="hover:text-white">5y</button>
            <button className="hover:text-white">1y</button>
            <button className="hover:text-white">6m</button>
            <button className="hover:text-white">3m</button>
            <button className="hover:text-white">1m</button>
            <button className="hover:text-white">5d</button>
            <button className="hover:text-white">1d</button>
          </div>
          <div className="flex items-center gap-2">
            <span>10:37:01 (UTC+1)</span>
            <span>%</span>
            <span>log</span>
            <span>automatique</span>
          </div>
        </div>
      </div>
    </div>
  );
}
