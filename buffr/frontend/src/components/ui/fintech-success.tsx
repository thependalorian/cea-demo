/**
 * Fintech Success Component
 * Provides trust-building success states for financial operations
 * Location: /components/ui/fintech-success.tsx
 */

import React from 'react';
import { OnsenCard } from './onsen-card';
import { OnsenButton } from './onsen-button';

interface FintechSuccessProps {
  title?: string;
  message?: string;
  operation?: 'transaction' | 'verification' | 'application' | 'payment';
  referenceId?: string;
  amount?: string;
  onContinue?: () => void;
  onViewDetails?: () => void;
}

export const FintechSuccess: React.FC<FintechSuccessProps> = ({
  title = 'Success!',
  message = 'Your request has been processed successfully.',
  operation = 'transaction',
  referenceId,
  amount,
  onContinue,
  onViewDetails
}) => {
  const getOperationIcon = () => {
    switch (operation) {
      case 'transaction':
        return '✅';
      case 'verification':
        return '🔐';
      case 'application':
        return '📋';
      case 'payment':
        return '💳';
      default:
        return '✅';
    }
  };

  const getOperationTitle = () => {
    switch (operation) {
      case 'transaction':
        return 'Transaction Completed';
      case 'verification':
        return 'Identity Verified';
      case 'application':
        return 'Application Submitted';
      case 'payment':
        return 'Payment Successful';
      default:
        return title;
    }
  };

  return (
    <OnsenCard className="text-center p-8 max-w-md mx-auto">
      <div className="space-y-6">
        {/* Success icon with animation */}
        <div className="text-6xl animate-bounce">
          {getOperationIcon()}
        </div>
        
        {/* Title */}
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-success">
            {getOperationTitle()}
          </h2>
          <p className="text-muted-foreground">
            {message}
          </p>
        </div>
        
        {/* Transaction details */}
        {(referenceId || amount) && (
          <div className="bg-muted/50 rounded-lg p-4 space-y-2">
            {amount && (
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Amount:</span>
                <span className="font-semibold text-lg">{amount}</span>
              </div>
            )}
            {referenceId && (
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Reference:</span>
                <span className="font-mono text-sm bg-background px-2 py-1 rounded">
                  {referenceId}
                </span>
              </div>
            )}
          </div>
        )}
        
        {/* Security confirmation */}
        <div className="flex items-center justify-center space-x-2 text-sm text-success">
          <div className="w-2 h-2 bg-success rounded-full"></div>
          <span>Securely processed and encrypted</span>
        </div>
        
        {/* Action buttons */}
        <div className="flex flex-col space-y-3">
          {onViewDetails && (
            <OnsenButton 
              type="outline" 
              onClick={onViewDetails}
              className="w-full"
            >
              View Details
            </OnsenButton>
          )}
          {onContinue && (
            <OnsenButton 
              type="primary" 
              onClick={onContinue}
              className="w-full"
            >
              Continue
            </OnsenButton>
          )}
        </div>
      </div>
    </OnsenCard>
  );
};

export default FintechSuccess;
