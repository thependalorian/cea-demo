import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';

const FinancialReporting: React.FC = () => {
  const [reportType, setReportType] = useState('NAMFISA_COMPLIANCE');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reportData, setReportData] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [session, setSession] = useState<{ access_token?: string } | null>(null);

  useEffect(() => {
    // Get current session
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setSession(session);
    };
    getSession();
  }, []);

  const generateReport = async () => {
    if (!session?.access_token) {
      toast.error('Please sign in to generate reports');
      return;
    }

    setLoading(true);
    setReportData(null);
    try {
      // Call the backend API with authentication
      const response = await fetch('http://localhost:8002/api/generate-financial-report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ 
          report_type: reportType, 
          start_date: startDate, 
          end_date: endDate 
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      if (data.status === 'success') {
        setReportData(JSON.stringify(data.data, null, 2));
        toast.success('Report generated successfully!');
      } else {
        toast.error(`Error: ${data.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Report generation error:', error);
      const message = (error as Error).message ?? 'Unknown error';
      toast.error(`Failed to generate report: ${message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Financial Reporting</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4">
          <p className="mb-2">Generate NAMFISA compliance reports.</p>
          <div className="grid gap-2">
            <Label htmlFor="reportType">Report Type</Label>
            <Input
              id="reportType"
              type="text"
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              placeholder="e.g., NAMFISA_COMPLIANCE"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="startDate">Start Date</Label>
            <Input
              id="startDate"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="endDate">End Date</Label>
            <Input
              id="endDate"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          <Button onClick={generateReport} disabled={loading}>
            {loading ? 'Generating...' : 'Generate Report'}
          </Button>

          {reportData && (
            <div className="mt-4">
              <h3 className="text-lg font-semibold mb-2">Generated Report:</h3>
              <pre className="bg-gray-100 p-4 rounded-md overflow-auto text-sm">
                {reportData}
              </pre>
              <Button className="mt-2" onClick={() => {
                const blob = new Blob([reportData], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${reportType}_report_${startDate}_to_${endDate}.json`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
              }}>
                Download Report
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default FinancialReporting;

