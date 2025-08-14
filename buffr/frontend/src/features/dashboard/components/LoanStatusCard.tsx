/**
 * Loan Status Card Component
 * Purpose: Displays loan status and quick actions on dashboard
 * Location: /components/LoanStatusCard.tsx
 */

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { Calendar, DollarSign, TrendingUp, AlertCircle } from 'lucide-react';

type LoanData = {
  status?: string;
  serial_number?: string;
};

interface LoanStatusCardProps {
  loanData?: LoanData;
  hasActiveLoan: boolean;
  nextPaymentDue?: string;
  nextPaymentAmount?: number;
  totalLoanAmount?: number;
  amountPaid?: number;
  paymentProgress?: number;
}

const LoanStatusCard: React.FC<LoanStatusCardProps> = ({
  loanData,
  hasActiveLoan,
  nextPaymentDue,
  nextPaymentAmount = 0,
  totalLoanAmount = 0,
  amountPaid = 0,
  paymentProgress = 0
}) => {
  const navigate = useNavigate();

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-NA', {
      style: 'currency',
      currency: 'NAD',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { color: 'bg-yellow-100 text-yellow-800', text: 'Pending' },
      approved: { color: 'bg-green-100 text-green-800', text: 'Approved' },
      active: { color: 'bg-blue-100 text-blue-800', text: 'Active' },
      completed: { color: 'bg-gray-100 text-gray-800', text: 'Completed' },
      rejected: { color: 'bg-red-100 text-red-800', text: 'Rejected' },
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    return <Badge className={config.color}>{config.text}</Badge>;
  };

  if (!hasActiveLoan) {
    return (
      <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center text-blue-800">
            <DollarSign className="h-5 w-5 mr-2" />
            No Active Loans
          </CardTitle>
          <CardDescription className="text-blue-600">
            Apply for a loan to get started
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="text-center">
              <p className="text-sm text-blue-700 mb-3">
                Get quick access to funds with our competitive 15% rate
              </p>
              <Button 
                onClick={() => navigate('/loans')}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              >
                Apply for Loan
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="text-center">
                <p className="font-semibold text-blue-800">N$ 500</p>
                <p className="text-blue-600">Min Amount</p>
              </div>
              <div className="text-center">
                <p className="font-semibold text-blue-800">N$ 10,000</p>
                <p className="text-blue-600">Max Amount</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center text-green-800">
            <TrendingUp className="h-5 w-5 mr-2" />
            Active Loan
          </CardTitle>
          {loanData?.status && getStatusBadge(loanData.status)}
        </div>
        <CardDescription className="text-green-600">
          Serial: {loanData?.serial_number || 'N/A'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Loan Details */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-green-700">Loan Amount</p>
              <p className="font-semibold text-green-800">{formatCurrency(totalLoanAmount)}</p>
            </div>
            <div>
              <p className="text-sm text-green-700">Amount Paid</p>
              <p className="font-semibold text-green-800">{formatCurrency(amountPaid)}</p>
            </div>
          </div>

          {/* Payment Progress */}
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-green-700">Payment Progress</span>
              <span className="text-green-800 font-semibold">{paymentProgress.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-green-200 rounded-full h-2">
              <div 
                className="bg-green-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${paymentProgress}%` }}
              ></div>
            </div>
          </div>

          {/* Next Payment */}
          {nextPaymentDue && (
            <div className="bg-white rounded-lg p-3 border border-green-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-700">Next Payment</p>
                  <p className="font-semibold text-green-800">{formatCurrency(nextPaymentAmount)}</p>
                  <p className="text-xs text-green-600 flex items-center">
                    <Calendar className="h-3 w-3 mr-1" />
                    Due: {new Date(nextPaymentDue).toLocaleDateString('en-NA')}
                  </p>
                </div>
                <Button 
                  size="sm"
                  onClick={() => navigate('/payments')}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  Pay Now
                </Button>
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div className="flex space-x-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => navigate('/loans')}
              className="flex-1 border-green-300 text-green-700 hover:bg-green-50"
            >
              View Details
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => navigate('/chat')}
              className="flex-1 border-green-300 text-green-700 hover:bg-green-50"
            >
              Get Help
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default LoanStatusCard;
