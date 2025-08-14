import React from 'react';
import PageContainer from '@/components/layout/PageContainer';
import { Steps } from '@/components/ui/steps';

// Component: HowItWorks
// Purpose: iOS-styled process section using Steps
// Location: src/components/sections/HowItWorks.tsx

export const HowItWorks: React.FC = () => (
  <section className="py-20 bg-gradient-to-b from-base-200/40 to-base-100 text-base-content">
    <PageContainer>
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold tracking-tight mb-3">How It Works</h2>
        <p className="text-lg text-base-content/70 max-w-2xl mx-auto">
          Get a loan in three simple steps with Buffr Lend’s streamlined process
        </p>
      </div>
      <Steps
        steps={[
          {
            title: 'Verify Your Employer',
            description: "Check if your employer is registered with Buffr Lend's secure system",
            icon: (
              <svg xmlns='http://www.w3.org/2000/svg' className='h-8 w-8 text-primary' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                <circle cx='12' cy='12' r='10' />
                <path d='M12 16v-4' />
                <path d='M12 8h.01' />
              </svg>
            )
          },
          {
            title: 'Complete Application',
            description: 'Fill out the online form with AI assistance',
            icon: (
              <svg xmlns='http://www.w3.org/2000/svg' className='h-8 w-8 text-accent' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                <rect x='3' y='4' width='18' height='16' rx='2' />
                <path d='M7 8h10' />
                <path d='M7 12h8' />
              </svg>
            )
          },
          {
            title: 'Receive Funds',
            description: 'Instant disbursement via payroll after approval',
            icon: (
              <svg xmlns='http://www.w3.org/2000/svg' className='h-8 w-8 text-success' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                <path d='M12 3v18' />
                <path d='M17 7H9.5a3.5 3.5 0 0 0 0 7H15a3.5 3.5 0 0 1 0 7H6' />
              </svg>
            )
          }
        ]}
      />
    </PageContainer>
  </section>
);

export default HowItWorks;


