import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface ApplicationStatusProps {
  status: 'PENDING REVIEW' | 'APPROVED' | 'REJECTED';
}

const ApplicationStatus: React.FC<ApplicationStatusProps> = ({ status }) => {
  return (
    <Card className="bg-buffr-card text-buffr-foreground">
      <CardHeader>
        <CardTitle>Application Status</CardTitle>
      </CardHeader>
      <CardContent className="text-center">
        <p className="text-2xl font-bold mb-4">{status}</p>
        <p className="mb-4 text-buffr-muted-foreground">
          We have received your application and documents. We will notify you once the
          review is complete.
        </p>
        <Button className="bg-buffr-primary text-buffr-primary-foreground hover:bg-buffr-primary/90">Back to Dashboard</Button>
      </CardContent>
    </Card>
  );
};

export default ApplicationStatus;
