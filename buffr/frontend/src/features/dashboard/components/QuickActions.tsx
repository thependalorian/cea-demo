import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const QuickActions: React.FC<{ actions: { label: string; onClick: () => void }[] }> = ({ actions }) => (
  <Card>
    <CardHeader>
      <CardTitle>Quick Actions</CardTitle>
    </CardHeader>
    <CardContent className="flex gap-2 flex-wrap">
      {actions.map((a, i) => (
        <Button key={i} onClick={a.onClick}>{a.label}</Button>
      ))}
    </CardContent>
  </Card>
);

export default QuickActions;
