import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';

const KYCVerification: React.FC = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Application #12345 - John Doe</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="checks">
          <TabsList>
            <TabsTrigger value="details">Applicant Details</TabsTrigger>
            <TabsTrigger value="documents">Uploaded Documents</TabsTrigger>
            <TabsTrigger value="checks">Verification Checks</TabsTrigger>
            <TabsTrigger value="decision">Decision</TabsTrigger>
          </TabsList>
          <TabsContent value="checks" className="pt-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border p-3">
                <p>National ID</p>
                <Badge variant="success">Verified</Badge>
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3">
                <p>Payslip</p>
                <Badge variant="success">Verified</Badge>
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3">
                <p>Bank Statement</p>
                <Badge variant="destructive">Flagged</Badge>
              </div>
              <div className="text-center">
                <p className="text-lg font-semibold">Risk Score: 65/100</p>
              </div>
              <div className="flex justify-center space-x-2">
                <Button>Approve</Button>
                <Button variant="destructive">Reject</Button>
                <Button variant="outline">Request More Information</Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default KYCVerification;
