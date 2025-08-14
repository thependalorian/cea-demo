import React, { useState, useEffect, useCallback } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, Download, Loader } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/lib/supabase";
import { format } from "date-fns";

interface Loan {
  id: string;
  user_id: string;
  loan_amount: number;
  loan_term: number;
  interest_rate: number;
  monthly_payment: number;
  status: "pending" | "approved" | "active" | "completed" | "rejected" | "defaulted";
  disbursement_date?: string;
  created_at: string;
  updated_at: string;
  purpose?: string;
  remaining_balance?: number;
  next_payment_date?: string;
}

export const LoanHistory = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLoans = useCallback(async () => {
    try {
      setLoading(true);
      const { data: loansData, error } = await supabase
        .from('loan_applications')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });
      if (error) {
        console.error('Error fetching loans:', error);
        toast({ title: 'Error', description: 'Failed to load loan history', variant: 'destructive' });
        return;
      }
      setLoans(loansData || []);
    } catch (error) {
      console.error('Error fetching loans:', error);
      toast({ title: 'Error', description: 'Failed to load loan history', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [toast, user?.id]);

  useEffect(() => {
    if (user) {
      void fetchLoans();
    }
  }, [user, fetchLoans]);

  

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-blue-100 text-blue-800";
      case "completed":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "approved":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      case "defaulted":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NA', {
      style: 'currency',
      currency: 'NAD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const handleViewDetails = (loanId: string) => {
    // Navigate to loan details page
    window.location.href = `/loans/${loanId}`;
  };

  const handleDownloadAgreement = async (loanId: string) => {
    try {
      // In a real implementation, this would generate and download the loan agreement
      toast({
        title: "Download Agreement",
        description: `Downloading agreement for loan ${loanId}`,
      });
    } catch (error) {
      console.error('Error downloading agreement:', error);
      toast({
        title: "Error",
        description: "Failed to download agreement",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <Card className="w-full bg-buffr-card text-buffr-foreground border-buffr-border shadow-buffr-sm">
        <CardContent className="flex items-center justify-center py-8">
          <Loader className="h-8 w-8 animate-spin text-buffr-primary" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full bg-buffr-card text-buffr-foreground border-buffr-border shadow-buffr-sm">
      <CardHeader>
        <CardTitle>Loan History</CardTitle>
        <CardDescription className="text-buffr-muted-foreground">View and manage your current and past loans.</CardDescription>
      </CardHeader>
      <CardContent>
        {loans.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-buffr-muted-foreground">You don't have any loans yet.</p>
            <Button className="mt-4 bg-buffr-primary text-buffr-primary-foreground hover:bg-buffr-primary/90" onClick={() => window.location.href = '/apply'}>
              Apply for a Loan
            </Button>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Loan ID</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Purpose</TableHead>
                <TableHead>Disbursement Date</TableHead>
                <TableHead>Term (Months)</TableHead>
                <TableHead>Monthly Payment</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loans.map((loan) => (
                <TableRow key={loan.id}>
                  <TableCell>{loan.id}</TableCell>
                  <TableCell>{formatCurrency(loan.loan_amount)}</TableCell>
                  <TableCell>{loan.purpose || "Not specified"}</TableCell>
                  <TableCell>
                    {loan.disbursement_date ? format(new Date(loan.disbursement_date), 'PPP') : "Pending"}
                  </TableCell>
                  <TableCell>{loan.loan_term}</TableCell>
                  <TableCell>{formatCurrency(loan.monthly_payment)}</TableCell>
                  <TableCell>
                    <Badge className={getStatusBadgeColor(loan.status)}>
                      {loan.status.charAt(0).toUpperCase() + loan.status.slice(1)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button 
                        size="icon" 
                        variant="ghost"
                        onClick={() => handleViewDetails(loan.id)}
                        title="View Details"
                        className="text-buffr-foreground hover:bg-buffr-secondary"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button 
                        size="icon" 
                        variant="ghost"
                        onClick={() => handleDownloadAgreement(loan.id)}
                        title="Download Agreement"
                        disabled={loan.status === "pending" || loan.status === "rejected"}
                        className="text-buffr-foreground hover:bg-buffr-secondary"
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};

export default LoanHistory;