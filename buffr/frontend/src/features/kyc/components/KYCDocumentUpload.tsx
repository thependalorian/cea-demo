import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const KYCDocumentUpload: React.FC = () => {
  const [files, setFiles] = useState<Record<string, File | null>>({
    nationalId: null,
    payslip: null,
    bankStatement: null,
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: string) => {
    if (e.target.files) {
      setFiles({ ...files, [type]: e.target.files[0] });
    }
  };

  const handleSubmit = () => {
    // Handle file submission logic here
    console.log(files);
  };

  return (
    <Card className="bg-buffr-card text-buffr-foreground">
      <CardHeader>
        <CardTitle>Upload KYC Documents</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <Label htmlFor="nationalId">National ID</Label>
            <Input id="nationalId" type="file" onChange={(e) => handleFileChange(e, 'nationalId')} />
          </div>
          <div>
            <Label htmlFor="payslip">Latest Payslip</Label>
            <Input id="payslip" type="file" onChange={(e) => handleFileChange(e, 'payslip')} />
          </div>
          <div>
            <Label htmlFor="bankStatement">Bank Statement</Label>
            <Input id="bankStatement" type="file" onChange={(e) => handleFileChange(e, 'bankStatement')} />
          </div>
          <Button className="w-full bg-buffr-primary text-buffr-primary-foreground hover:bg-buffr-primary/90" onClick={handleSubmit}>Submit Documents</Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default KYCDocumentUpload;
