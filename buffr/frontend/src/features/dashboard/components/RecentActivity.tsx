import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

const RecentActivity: React.FC<{ items: { title: string; description?: string }[] }> = ({ items }) => (
  <Card>
    <CardHeader>
      <CardTitle>Recent Activity</CardTitle>
      <CardDescription>Latest actions in your account</CardDescription>
    </CardHeader>
    <CardContent>
      <ul className="space-y-2">
        {items.map((it, i) => (
          <li key={i} className="border-b last:border-0 pb-2">
            <div className="font-medium">{it.title}</div>
            {it.description && <div className="text-sm text-muted-foreground">{it.description}</div>}
          </li>
        ))}
      </ul>
    </CardContent>
  </Card>
);

export default RecentActivity;
