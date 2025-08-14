import React from 'react';
import { cn } from '@/lib/utils';
import { BuffrGlassCard } from './buffr-glass-card';

// Component: BuffrMetricTile
// Purpose: KPI tile with Buffr accent border and compact typography
// Location: src/components/ui/buffr-metric-tile.tsx

type BuffrMetricTileProps = React.HTMLAttributes<HTMLDivElement> & {
  label: string;
  value: React.ReactNode;
  accent?: 'primary' | 'success' | 'warning' | 'teal' | 'orange' | 'purple';
  helper?: React.ReactNode;
};

export const BuffrMetricTile: React.FC<BuffrMetricTileProps> = ({ label, value, accent = 'primary', helper, className }) => (
  <BuffrGlassCard className={cn('border-l-4',
    accent === 'primary' && 'border-l-primary',
    accent === 'success' && 'border-l-success',
    accent === 'warning' && 'border-l-warning',
    accent === 'teal' && 'border-l-teal',
    accent === 'orange' && 'border-l-orange',
    accent === 'purple' && 'border-l-purple',
    className)}>
    <div className="text-sm text-base-content/60 mb-1">{label}</div>
    <div className="text-2xl font-semibold text-base-content">{value}</div>
    {helper && <div className="text-xs mt-1">{helper}</div>}
  </BuffrGlassCard>
);


