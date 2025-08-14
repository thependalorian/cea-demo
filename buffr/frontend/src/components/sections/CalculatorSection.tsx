import React from 'react';
import PageContainer from '@/components/layout/PageContainer';
import { IOSCard } from '@/components/ui/ios-card';
import LoanCalculator from '@/features/loans/components/LoanCalculator';

// Component: CalculatorSection
// Purpose: Loan calculator wrapped in iOS-styled card with heading and copy
// Location: src/components/sections/CalculatorSection.tsx

export const CalculatorSection: React.FC = () => (
  <section id="loan-calculator" className="py-20 bg-base-100 text-base-content">
    <PageContainer>
      <div className="text-center mb-16">
        <h2 className="text-4xl font-bold tracking-tight mb-4">Calculate Your Loan</h2>
        <p className="text-xl text-base-content/70 max-w-2xl mx-auto">
          Estimate your monthly payments and total repayment with our transparent calculator
        </p>
      </div>
      <div className="flex justify-center">
        <IOSCard className="w-full max-w-3xl p-6">
          <LoanCalculator minAmount={1000} maxAmount={10000} minMonths={1} maxMonths={5} />
        </IOSCard>
      </div>
    </PageContainer>
  </section>
);

export default CalculatorSection;


