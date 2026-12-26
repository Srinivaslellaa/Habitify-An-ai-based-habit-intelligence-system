/**
 * ProgressChart Component
 * Displays habit completion progress over time using Recharts
 */

import { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import Card from '../common/Card';
import { useHabits } from '../../hooks';

interface ProgressChartProps {
  timeRange?: 'week' | 'month' | 'quarter' | 'year';
  height?: number;
}

const TIME_RANGE_DAYS: Record<'week' | 'month' | 'quarter' | 'year', number> = {
  week: 7,
  month: 30,
  quarter: 90,
  year: 365,
};

const ProgressChart = ({ timeRange = 'month', height = 300 }: ProgressChartProps) => {
  const { habitLogs } = useHabits();

  // Generate data from actual habit logs
  const data = useMemo(() => {
    if (!habitLogs || habitLogs.length === 0) {
      return [];
    }

    const days = TIME_RANGE_DAYS[timeRange] ?? 30;
    const cutoff = new Date();
    cutoff.setHours(0, 0, 0, 0);
    cutoff.setDate(cutoff.getDate() - days);

    // Group logs by date and calculate completion rate
    const dateMap = new Map<string, { completed: number; total: number }>();
    
    habitLogs.forEach(log => {
      const logDate = new Date(log.date);
      if (Number.isNaN(logDate.getTime()) || logDate < cutoff) return;
      const dateStr = logDate.toISOString().split('T')[0];
      const existing = dateMap.get(dateStr) || { completed: 0, total: 0 };
      
      if (log.completedAt) {
        existing.completed++;
      }
      existing.total++;
      
      dateMap.set(dateStr, existing);
    });

    // Convert to array and sort by date
    const sortedDates = Array.from(dateMap.entries())
      .sort((a, b) => new Date(a[0]).getTime() - new Date(b[0]).getTime())
      .slice(-days);

    return sortedDates.map(([date, stats]) => ({
      date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      completion: stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0,
      target: 100
    }));
  }, [habitLogs, timeRange]);

  if (data.length === 0) {
    return (
      <Card variant="default" padding="md">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
          Completion Progress
        </h3>
        <div className="flex items-center justify-center py-12 text-slate-600 dark:text-slate-400">
          <p>No data yet. Start tracking habits to see your progress!</p>
        </div>
      </Card>
    );
  }

  return (
    <Card variant="default" padding="md">
      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
        Completion Progress
      </h3>
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-700" />
          <XAxis 
            dataKey="date" 
            className="text-slate-600 dark:text-slate-400"
            tick={{ fontSize: 12 }}
          />
          <YAxis 
            className="text-slate-600 dark:text-slate-400"
            tick={{ fontSize: 12 }}
            domain={[0, 100]}
          />
          <Tooltip 
            contentStyle={{
              backgroundColor: 'rgba(255, 255, 255, 0.9)',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              color: '#1e293b'
            }}
          />
          <Legend />
          <Line 
            type="monotone" 
            dataKey="completion" 
            stroke="#3b82f6" 
            strokeWidth={2}
            name="Completion Rate"
            dot={{ fill: '#3b82f6' }}
          />
          <Line 
            type="monotone" 
            dataKey="target" 
            stroke="#10b981" 
            strokeWidth={2}
            strokeDasharray="5 5"
            name="Target"
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
};

export default ProgressChart;
