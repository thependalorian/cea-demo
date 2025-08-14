/**
 * Loan Application Component
 * Purpose: Handles loan application submission with serial number and agreement generation
 * Location: /components/LoanApplication.tsx
 */

import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';

interface LoanApplicationData {
  loan_amount: number;
  loan_term_months: number;
  net_income: number;
  serial_number: string;
  agreement_url?: string;
}

interface LoanAgreement {
  serial_number: string;
  borrower_name: string;
  borrower_id: string;
  loan_amount: number;
  loan_term_months: number;
  monthly_payment: number;
  total_payable: number;
  interest_rate: number;
  fees_breakdown: {
    buffr_fees: number;
    user_fees: number;
    total_fees: number;
  };
  payment_schedule: Array<{
    payment_number: number;
    due_date: string;
    amount: number;
    remaining_balance: number;
  }>;
  terms_and_conditions: string[];
}

type Calculation = {
  loan_amount: number;
  loan_term_months: number;
  monthly_payment: number;
  total_payable: number;
  buffr_interest_rate: number;
  buffr_total_fees: number;
  user_total_fees: number;
};

const LoanApplication: React.FC<{ calculation: Calculation | null }> = ({ calculation }) => {
  const { session, user } = useAuth();
  const [applicationData, setApplicationData] = useState<LoanApplicationData>({
    loan_amount: calculation?.loan_amount || 0,
    loan_term_months: calculation?.loan_term_months || 3,
    net_income: 0,
    serial_number: '',
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [agreement, setAgreement] = useState<LoanAgreement | null>(null);
  const [showAgreement, setShowAgreement] = useState<boolean>(false);

  // Generate serial number in format: MM/DD/YYYY/#
  const generateSerialNumber = (): string => {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const year = now.getFullYear();
    
    // For now, we'll use a random number for daily application count
    // In production, this should be fetched from database
    const dailyCount = Math.floor(Math.random() * 100) + 1;
    
    return `${month}/${day}/${year}/${dailyCount}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!session?.access_token) {
      setError('Please log in to submit application');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Generate serial number
      const serialNumber = generateSerialNumber();
      
      // Submit application
      const response = await fetch('/api/loan/apply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          ...applicationData,
          serial_number: serialNumber,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to submit application');
      }

      const data = await response.json();
      
      // Generate agreement
      const agreementData = await generateAgreement(serialNumber, data);
      setAgreement(agreementData);
      setShowAgreement(true);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Application failed');
    } finally {
      setLoading(false);
    }
  };

  const generateAgreement = async (
    serialNumber: string,
    applicationData: {
      loan_amount: number;
      loan_term_months: number;
      monthly_payment: number;
      total_payable: number;
      buffr_interest_rate: number;
      buffr_total_fees: number;
      user_total_fees: number;
    }
  ): Promise<LoanAgreement> => {
    const now = new Date();
    const paymentSchedule = [];
    
    for (let i = 1; i <= applicationData.loan_term_months; i++) {
      const dueDate = new Date(now);
      dueDate.setMonth(dueDate.getMonth() + i);
      
      paymentSchedule.push({
        payment_number: i,
        due_date: dueDate.toLocaleDateString('en-NA'),
        amount: applicationData.monthly_payment,
        remaining_balance: applicationData.total_payable - (i * applicationData.monthly_payment),
      });
    }

    return {
      serial_number: serialNumber,
      borrower_name: user?.user_metadata?.full_name || 'Borrower Name',
      borrower_id: user?.id || '',
      loan_amount: applicationData.loan_amount,
      loan_term_months: applicationData.loan_term_months,
      monthly_payment: applicationData.monthly_payment,
      total_payable: applicationData.total_payable,
      interest_rate: applicationData.buffr_interest_rate,
      fees_breakdown: {
        buffr_fees: applicationData.buffr_total_fees,
        user_fees: applicationData.user_total_fees,
        total_fees: applicationData.buffr_total_fees + applicationData.user_total_fees,
      },
      payment_schedule: paymentSchedule,
      terms_and_conditions: [
        "This loan agreement is governed by the laws of Namibia",
        "All payments must be made through RealPay as specified",
        "Late payments will incur additional fees as per NAMFISA regulations",
        "Early repayment is allowed without penalty",
        "BUFFR reserves the right to verify income through payslip",
        "This agreement is valid only when signed by both parties",
      ],
    };
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-NA', {
      style: 'currency',
      currency: 'NAD',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">
          Loan Application
        </h2>
        <p className="text-gray-600">
          Complete your application and generate your loan agreement
        </p>
      </div>

      {!showAgreement ? (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Application Summary */}
          <div className="bg-blue-50 p-6 rounded-lg">
            <h3 className="text-xl font-semibold text-blue-800 mb-4">
              Application Summary
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p><strong>Loan Amount:</strong> {formatCurrency(calculation?.loan_amount || 0)}</p>
                <p><strong>Term:</strong> {calculation?.loan_term_months || 0} months</p>
                <p><strong>Monthly Payment:</strong> {formatCurrency(calculation?.monthly_payment || 0)}</p>
              </div>
              <div>
                <p><strong>Total Payable:</strong> {formatCurrency(calculation?.total_payable || 0)}</p>
                <p><strong>Interest Rate:</strong> {calculation?.buffr_interest_rate || 0}%</p>
                <p><strong>Total Fees:</strong> {formatCurrency((calculation?.buffr_total_fees || 0) + (calculation?.user_total_fees || 0))}</p>
              </div>
            </div>
          </div>

          {/* Net Income Verification */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Net Income (from Payslip) *
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                N$
              </span>
              <input
                type="number"
                required
                value={applicationData.net_income}
                onChange={(e) => setApplicationData({
                  ...applicationData,
                  net_income: parseFloat(e.target.value) || 0
                })}
                min="0"
                step="100"
                className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter your net income from payslip"
              />
            </div>
            <p className="text-xs text-gray-500">
              This will be verified against your payslip during processing
            </p>
          </div>

          {/* Terms and Conditions */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800">
              Terms and Conditions
            </h3>
            <div className="bg-gray-50 p-4 rounded-lg max-h-40 overflow-y-auto">
              <ul className="text-sm text-gray-700 space-y-2">
                <li>• This loan is subject to NAMFISA regulations and compliance</li>
                <li>• All payments will be processed through RealPay</li>
                <li>• Your income will be verified through payslip submission</li>
                <li>• Late payments may affect your credit rating</li>
                <li>• Early repayment is allowed without penalty</li>
                <li>• This agreement is legally binding when signed</li>
              </ul>
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                required
                id="terms"
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="terms" className="ml-2 text-sm text-gray-700">
                I agree to the terms and conditions
              </label>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600">{error}</p>
            </div>
          )}

          {/* Submit Button */}
          <div className="text-center">
            <button
              type="submit"
              disabled={loading || !applicationData.net_income}
              className="bg-green-600 text-white py-4 px-8 rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors text-lg font-semibold"
            >
              {loading ? 'Processing...' : 'Submit Application & Generate Agreement'}
            </button>
          </div>
        </form>
      ) : (
        <LoanAgreementDocument agreement={agreement} />
      )}
    </div>
  );
};

// Loan Agreement Document Component
const LoanAgreementDocument: React.FC<{ agreement: LoanAgreement | null }> = ({ agreement }) => {
  if (!agreement) return null;

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-NA', {
      style: 'currency',
      currency: 'NAD',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">
          Loan Agreement
        </h2>
        <p className="text-gray-600">
          Serial Number: <strong>{agreement.serial_number}</strong>
        </p>
      </div>

      <div className="bg-white border border-gray-300 rounded-lg p-8 space-y-6">
        {/* Header */}
        <div className="text-center border-b pb-4">
          <h1 className="text-2xl font-bold text-gray-800">BUFFR LEND LOAN AGREEMENT</h1>
          <p className="text-gray-600">The most affordable micro-lender in Namibia</p>
          <p className="text-sm text-gray-500 mt-2">
            Serial Number: {agreement.serial_number} | Date: {new Date().toLocaleDateString('en-NA')}
          </p>
        </div>

        {/* Parties */}
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold text-gray-800 mb-2">BORROWER</h3>
            <p>Name: {agreement.borrower_name}</p>
            <p>ID: {agreement.borrower_id}</p>
          </div>
          <div>
            <h3 className="font-semibold text-gray-800 mb-2">LENDER</h3>
            <p>BUFFR Lend</p>
            <p>Namibia's Most Affordable Micro-Lender</p>
          </div>
        </div>

        {/* Loan Details */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="font-semibold text-gray-800 mb-3">LOAN DETAILS</h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div>
              <p><strong>Principal Amount:</strong> {formatCurrency(agreement.loan_amount)}</p>
              <p><strong>Loan Term:</strong> {agreement.loan_term_months} months</p>
              <p><strong>Interest Rate:</strong> {agreement.interest_rate}%</p>
            </div>
            <div>
              <p><strong>Monthly Payment:</strong> {formatCurrency(agreement.monthly_payment)}</p>
              <p><strong>Total Payable:</strong> {formatCurrency(agreement.total_payable)}</p>
              <p><strong>Total Fees:</strong> {formatCurrency(agreement.fees_breakdown.total_fees)}</p>
            </div>
          </div>
        </div>

        {/* Payment Schedule */}
        <div>
          <h3 className="font-semibold text-gray-800 mb-3">PAYMENT SCHEDULE</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border border-gray-300">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-gray-300 px-3 py-2">Payment #</th>
                  <th className="border border-gray-300 px-3 py-2">Due Date</th>
                  <th className="border border-gray-300 px-3 py-2">Amount</th>
                  <th className="border border-gray-300 px-3 py-2">Remaining Balance</th>
                </tr>
              </thead>
              <tbody>
                {agreement.payment_schedule.map((payment) => (
                  <tr key={payment.payment_number}>
                    <td className="border border-gray-300 px-3 py-2 text-center">{payment.payment_number}</td>
                    <td className="border border-gray-300 px-3 py-2">{payment.due_date}</td>
                    <td className="border border-gray-300 px-3 py-2 text-right">{formatCurrency(payment.amount)}</td>
                    <td className="border border-gray-300 px-3 py-2 text-right">{formatCurrency(payment.remaining_balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Terms and Conditions */}
        <div>
          <h3 className="font-semibold text-gray-800 mb-3">TERMS AND CONDITIONS</h3>
          <ol className="list-decimal list-inside space-y-2 text-sm">
            {agreement.terms_and_conditions.map((term, index) => (
              <li key={index} className="text-gray-700">{term}</li>
            ))}
          </ol>
        </div>

        {/* Signature Spaces */}
        <div className="grid md:grid-cols-2 gap-8 pt-8 border-t">
          <div className="text-center">
            <div className="border-b-2 border-gray-400 h-16 mb-2"></div>
            <p className="text-sm font-semibold">BORROWER SIGNATURE</p>
            <p className="text-xs text-gray-500">Date: _________________</p>
          </div>
          <div className="text-center">
            <div className="border-b-2 border-gray-400 h-16 mb-2"></div>
            <p className="text-sm font-semibold">BUFFR REPRESENTATIVE</p>
            <p className="text-xs text-gray-500">Date: _________________</p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-gray-500 border-t pt-4">
          <p>This agreement is valid only when signed by both parties</p>
          <p>Serial Number: {agreement.serial_number} | Generated on {new Date().toLocaleString('en-NA')}</p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-center space-x-4">
        <button
          onClick={() => window.print()}
          className="bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Print Agreement
        </button>
        <button
          onClick={() => {/* Download PDF logic */}}
          className="bg-green-600 text-white py-3 px-6 rounded-lg hover:bg-green-700 transition-colors"
        >
          Download PDF
        </button>
      </div>
    </div>
  );
};

export default LoanApplication;
