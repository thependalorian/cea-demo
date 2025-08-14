import React from 'react';
import { BuffrMetricTile } from '@/components/ui/buffr-metric-tile';

type Accent = 'primary' | 'success' | 'warning' | 'teal' | 'orange' | 'purple';
const DashboardStats: React.FC<{ stats: { label: string; value: string; accent?: Accent }[] }>=({ stats })=>{
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((s, i) => (
        <BuffrMetricTile key={i} label={s.label} value={s.value} accent={s.accent ?? 'primary'} />
      ))}
    </div>
  );
};

export default DashboardStats;
