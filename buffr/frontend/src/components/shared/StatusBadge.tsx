import React from 'react';
import { Badge } from '@/components/ui/badge';

const colorMap: Record<string, string> = {
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  pending: 'bg-amber-100 text-amber-800',
  active: 'bg-blue-100 text-blue-800',
};

const StatusBadge: React.FC<{ status: string }> = ({ status }) => (
  <Badge className={colorMap[status] ?? ''}>{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>
);

export default StatusBadge;
