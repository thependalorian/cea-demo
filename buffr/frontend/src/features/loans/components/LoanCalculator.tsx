/**
 * Loan Calculator Component
 * Purpose: Provides loan calculation functionality with NAD currency
 * Location: /components/LoanCalculator.tsx
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { BuffrCard, BuffrCardHeader, BuffrCardTitle, BuffrCardContent } from '@/components/ui/buffr-card';
import { BuffrButton } from '@/components/ui/buffr-button';

interface LoanCalculation {
  loan_amount: number;
  loan_term_months: number;
  currency: string;
  buffr_interest_rate: number;
  buffr_interest_amount: number;
  buffr_collection_fee: number;
  buffr_admin_fee: number;
  buffr_total_fees: number;
  user_namfisa_levy: number;
  user_namfisa_amount: number;
  user_stamp_duty: number;
  user_realpay_processing_fee: number;
  user_realpay_transaction_fee: number;
  user_realpay_monthly_fee: number;
  user_total_fees: number;
  total_payable: number;
  monthly_payment: number;
  bond_payment_amount: number;
  coupon_payment_amount: number;
  buffr_profit: number;
  user_total_cost: number;
}

const LoanCalculator: React.FC<{ onCalculationComplete?: (calculation: LoanCalculation) => void }> = ({ onCalculationComplete }) => {
  const { session } = useAuth();
  const [loanAmount, setLoanAmount] = useState<number>(1000);
  const [loanTerm, setLoanTerm] = useState<number>(3);
  const [netIncome, setNetIncome] = useState<number>(0);
  const [calculation, setCalculation] = useState<LoanCalculation | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  // Validate loan amount (500 to 10000 NAD)
  const validateLoanAmount = (amount: number): boolean => {
    return amount >= 500 && amount <= 10000;
  };

  const calculateLoan = useCallback(async () => {
    if (!session?.access_token) {
      setError('Please log in to calculate loans');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/loan/calculate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          loan_amount: loanAmount,
          loan_term_months: loanTerm,
          net_income: netIncome || undefined,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to calculate loan');
      }

      const data = await response.json();
      setCalculation(data);
      
      // Call the callback if provided
      if (onCalculationComplete) {
        onCalculationComplete(data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Calculation failed');
    } finally {
      setLoading(false);
    }
  }, [session?.access_token, loanAmount, loanTerm, netIncome, onCalculationComplete]);

  // Calculate loan when inputs change
  useEffect(() => {
    if (validateLoanAmount(loanAmount) && loanTerm >= 1 && loanTerm <= 5) {
      void calculateLoan();
    }
  }, [loanAmount, loanTerm, calculateLoan]);

  const handleLoanAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    if (!isNaN(value)) {
      setLoanAmount(value);
    }
  };

  const handleLoanTermChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value)) {
      setLoanTerm(value);
    }
  };

  const handleNetIncomeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    if (!isNaN(value)) {
      setNetIncome(value);
    }
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-NA', {
      style: 'currency',
      currency: 'NAD',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatPercentage = (value: number): string => {
    return `${value.toFixed(2)}%`;
  };

  return (
    <div className="w-full max-w-6xl mx-auto">
      <BuffrCard variant="loan-calculator" className="p-8">
        <BuffrCardHeader>
          <BuffrCardTitle>Buffr Lend Loan Calculator</BuffrCardTitle>
          <p className="text-muted-foreground">
            The most affordable micro-lender in Namibia - 15% competitive rate
          </p>
        </BuffrCardHeader>
        
        <BuffrCardContent>
          {/* Input Section */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {/* Loan Amount */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-foreground">
                Loan Amount (NAD)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                  N$
                </span>
                <input
                  type="number"
                  value={loanAmount}
                  onChange={handleLoanAmountChange}
                  min="500"
                  max="10000"
                  step="100"
                  className={`buffr-input w-full pl-8 ${
                    !validateLoanAmount(loanAmount) ? 'border-destructive' : ''
                  }`}
                  placeholder="Enter amount (500 - 10,000 NAD)"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Maximum loan amount: N$ 10,000
              </p>
              {!validateLoanAmount(loanAmount) && (
                <p className="text-xs text-destructive">
                  Amount must be between N$ 500 and N$ 10,000
                </p>
              )}
            </div>

            {/* Loan Term */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-foreground">
                Loan Term (Months)
              </label>
              <select
                value={loanTerm}
                onChange={(e) => setLoanTerm(parseInt(e.target.value))}
                className="buffr-input w-full"
              >
                <option value={1}>1 Month</option>
                <option value={2}>2 Months</option>
                <option value={3}>3 Months</option>
                <option value={4}>4 Months</option>
                <option value={5}>5 Months</option>
              </select>
              <p className="text-xs text-muted-foreground">
                Maximum term: 5 months
              </p>
            </div>

            {/* Net Income */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-foreground">
                Net Income (from Payslip)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                  N$
                </span>
                <input
                  type="number"
                  value={netIncome}
                  onChange={handleNetIncomeChange}
                  min="0"
                  step="100"
                  className="buffr-input w-full pl-8"
                  placeholder="Enter net income"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Based on your payslip (to be verified)
              </p>
            </div>

            {/* Calculate Button */}
            <div className="flex items-end">
              <BuffrButton
                onClick={calculateLoan}
                disabled={loading || !validateLoanAmount(loanAmount) || !session?.access_token}
                loading={loading}
                className="w-full"
              >
                {loading ? 'Calculating...' : 'Calculate Loan'}
              </BuffrButton>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="mb-6 buffr-error p-4 rounded-lg">
              <p>{error}</p>
            </div>
          )}

          {/* Results Section */}
          {calculation && (
            <div className="space-y-6">
              {/* Summary Cards */}
              <div className="grid md:grid-cols-3 gap-4">
                <div className="financial-card p-4">
                  <h3 className="text-lg font-semibold text-primary">Loan Amount</h3>
                  <p className="text-2xl font-bold text-primary">
                    {formatCurrency(calculation.loan_amount)}
                  </p>
                </div>
                <div className="financial-card p-4">
                  <h3 className="text-lg font-semibold text-success">Monthly Payment</h3>
                  <p className="text-2xl font-bold text-success">
                    {formatCurrency(calculation.monthly_payment)}
                  </p>
                </div>
                <div className="financial-card p-4">
                  <h3 className="text-lg font-semibold text-accent">Total Payable</h3>
                  <p className="text-2xl font-bold text-accent">
                    {formatCurrency(calculation.total_payable)}
                  </p>
                </div>
              </div>

              {/* Detailed Breakdown */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* Buffr Fees */}
                <div className="financial-card p-6">
                  <h3 className="text-xl font-semibold mb-4">
                    Buffr Fees (Charged by Buffr)
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Interest Rate:</span>
                      <span className="font-semibold">{formatPercentage(calculation.buffr_interest_rate)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Interest Amount:</span>
                      <span className="font-semibold">{formatCurrency(calculation.buffr_interest_amount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Collection Fee:</span>
                      <span className="font-semibold">{formatCurrency(calculation.buffr_collection_fee)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Admin Fee:</span>
                      <span className="font-semibold">{formatCurrency(calculation.buffr_admin_fee)}</span>
                    </div>
                    <hr className="my-3" />
                    <div className="flex justify-between text-lg font-bold text-primary">
                      <span>Total Buffr Profit:</span>
                      <span>{formatCurrency(calculation.buffr_total_fees)}</span>
                    </div>
                  </div>
                </div>

                {/* User Fees */}
                <div className="financial-card p-6">
                  <h3 className="text-xl font-semibold mb-4">
                    User Fees (Charged to You)
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>NAMFISA Levy ({formatPercentage(calculation.user_namfisa_levy)}):</span>
                      <span className="font-semibold">{formatCurrency(calculation.user_namfisa_amount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Stamp Duty:</span>
                      <span className="font-semibold">{formatCurrency(calculation.user_stamp_duty)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>RealPay Processing:</span>
                      <span className="font-semibold">{formatCurrency(calculation.user_realpay_processing_fee)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>RealPay Transaction:</span>
                      <span className="font-semibold">{formatCurrency(calculation.user_realpay_transaction_fee)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>RealPay Monthly:</span>
                      <span className="font-semibold">{formatCurrency(calculation.user_realpay_monthly_fee)}</span>
                    </div>
                    <hr className="my-3" />
                    <div className="flex justify-between text-lg font-bold text-success">
                      <span>Total User Fees:</span>
                      <span>{formatCurrency(calculation.user_total_fees)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Options */}
              <div className="financial-card p-6">
                <h3 className="text-xl font-semibold mb-4">
                  Payment Options
                </h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold mb-2">Bond Payment</h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      Principal + interest distributed across {calculation.loan_term_months} months
                    </p>
                    <p className="text-lg font-bold text-primary">
                      {formatCurrency(calculation.bond_payment_amount)} per month
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Coupon Payment</h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      Interest-only payment per month
                    </p>
                    <p className="text-lg font-bold text-success">
                      {formatCurrency(calculation.coupon_payment_amount)} per month
                    </p>
                  </div>
                </div>
              </div>

              {/* Apply Button */}
              <div className="text-center">
                <BuffrButton className="bg-success hover:bg-success/90 text-lg px-8 py-4">
                  Apply for This Loan
                </BuffrButton>
                <p className="text-sm text-muted-foreground mt-2">
                  Fast and seamless application process
                </p>
              </div>
            </div>
          )}

          {/* Security Notice */}
          <div className="mt-8 buffr-info p-4 rounded-lg">
            <h3 className="font-semibold mb-2">Maximum Security</h3>
            <p className="text-sm">
              Your loan application is protected with maximum security measures. 
              All data is encrypted and processed securely through our RealPay integration.
            </p>
          </div>
        </BuffrCardContent>
      </BuffrCard>
    </div>
  );
};

export default LoanCalculator;
