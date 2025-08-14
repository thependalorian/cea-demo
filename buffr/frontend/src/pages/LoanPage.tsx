/**
 * Loan Page Component
 * Purpose: Main loan page combining calculator and application
 * Location: /pages/LoanPage.tsx
 */

import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import LoanCalculator from '@/features/loans/components/LoanCalculator';
import LoanApplication from '@/features/loans/components/LoanApplication';
import { OnsenButton } from '@/components/ui/onsen-button';
import { OnsenCard } from '@/components/ui/onsen-card';
import PageContainer from '@/components/layout/PageContainer';

const LoanPage: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<'calculator' | 'application'>('calculator');
  type Calculation = {
    loan_amount: number;
    loan_term_months: number;
    monthly_payment: number;
    total_payable: number;
    buffr_interest_rate: number;
    buffr_total_fees: number;
    user_total_fees: number;
  } | null;
  const [calculation, setCalculation] = useState<Calculation>(null);

  const handleCalculationComplete = (calc: NonNullable<Calculation>) => {
    setCalculation(calc);
    setCurrentStep('application');
  };

  const handleBackToCalculator = () => {
    setCurrentStep('calculator');
    setCalculation(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Apply for Loan — Buffr Lend</title>
        <meta name="description" content="Apply for a loan with Buffr Lend - Calculate repayments and complete your application with Namibia's most affordable micro-lender" />
      </Helmet>
      <PageContainer className="py-0">
        {/* Header */}
        <div className="text-center mb-8 mt-6">
          <p className="text-base-content/70 mb-2">The most affordable micro-lender in Namibia</p>
          
          {/* Progress Steps */}
          <div className="flex justify-center items-center space-x-8 mb-8">
            <div className={`flex items-center ${currentStep === 'calculator' ? 'text-primary' : 'text-muted-foreground'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${
                currentStep === 'calculator' ? 'border-primary bg-primary text-primary-foreground' : 'border-border'
              }`}>
                1
              </div>
              <span className="ml-2 font-medium">Calculate Loan</span>
            </div>
            
            <div className="w-16 h-0.5 bg-border"></div>
            
            <div className={`flex items-center ${currentStep === 'application' ? 'text-primary' : 'text-muted-foreground'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${
                currentStep === 'application' ? 'border-primary bg-primary text-primary-foreground' : 'border-border'
              }`}>
                2
              </div>
              <span className="ml-2 font-medium">Apply for Loan</span>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <OnsenCard className="overflow-hidden">
          {currentStep === 'calculator' ? (
            <div>
              <div className="bg-primary text-primary-foreground p-6 rounded-t-2xl">
                <h2 className="text-2xl font-bold">Step 1: Calculate Your Loan</h2>
                <p className="text-primary-foreground/80">
                  Enter your loan amount and term to see your personalized loan breakdown
                </p>
              </div>
              <div className="p-6">
                <LoanCalculator onCalculationComplete={handleCalculationComplete} />
              </div>
            </div>
          ) : (
            <div>
              <div className="bg-success text-success-foreground p-6 rounded-t-2xl">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-2xl font-bold">Step 2: Apply for Your Loan</h2>
                    <p className="text-success-foreground/80">
                      Complete your application and generate your loan agreement
                    </p>
                  </div>
                  <OnsenButton
                    type="outline"
                    onClick={handleBackToCalculator}
                    className="bg-white text-success"
                  >
                    Back to Calculator
                  </OnsenButton>
                </div>
              </div>
              <div className="p-6">
                <LoanApplication calculation={calculation} />
              </div>
            </div>
          )}
        </OnsenCard>

        {/* Features Section */}
        <div className="mt-12 grid md:grid-cols-3 gap-8">
          <OnsenCard className="text-center p-6">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold mb-2">Competitive Rates</h3>
            <p className="text-muted-foreground">
              15% interest rate - the most affordable micro-lender in Namibia
            </p>
          </OnsenCard>

          <OnsenCard className="text-center p-6">
            <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold mb-2">Fast & Secure</h3>
            <p className="text-muted-foreground">
              Maximum security with RealPay integration and instant processing
            </p>
          </OnsenCard>

          <OnsenCard className="text-center p-6">
            <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold mb-2">Legal Agreement</h3>
            <p className="text-muted-foreground">
              Professional loan agreements with unique serial numbers for tracking
            </p>
          </OnsenCard>
        </div>

        {/* Loan Information */}
        <OnsenCard className="mt-12 p-8">
          <h3 className="text-2xl font-bold text-primary mb-6 text-center">
            Loan Information
          </h3>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h4 className="text-lg font-semibold mb-4">Loan Terms</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li>• <strong>Amount Range:</strong> N$ 500 - N$ 10,000</li>
                <li>• <strong>Term:</strong> 1 - 5 months</li>
                <li>• <strong>Interest Rate:</strong> 15% (one-time)</li>
                <li>• <strong>Currency:</strong> NAD (Namibian Dollar)</li>
                <li>• <strong>Processing:</strong> Fast and seamless</li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Required Documents</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li>• <strong>Payslip:</strong> For income verification</li>
                <li>• <strong>ID Document:</strong> Valid Namibian ID</li>
                <li>• <strong>Proof of Address:</strong> Recent utility bill</li>
                <li>• <strong>Bank Details:</strong> For RealPay integration</li>
                <li>• <strong>Employment Letter:</strong> If required</li>
              </ul>
            </div>
          </div>
        </OnsenCard>

        {/* Compliance Notice */}
        <OnsenCard className="mt-8 p-6 buffr-warning">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg className="h-6 w-6 text-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-lg font-medium text-warning-foreground">
                NAMFISA Compliance
              </h3>
              <div className="mt-2 text-sm text-warning-foreground/80">
                <p>
                  Buffr Lend operates in full compliance with NAMFISA regulations. 
                  All loans are subject to responsible lending practices and regulatory oversight. 
                  Your loan agreement will include all required disclosures and terms as mandated by Namibian law.
                </p>
              </div>
                          </div>
            </div>
          </OnsenCard>
        </PageContainer>
      </div>
    );
};

export default LoanPage;
