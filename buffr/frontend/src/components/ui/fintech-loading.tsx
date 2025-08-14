/**
 * Fintech Loading Component
 * Provides secure, trust-building loading states for financial operations
 * Location: /components/ui/fintech-loading.tsx
 */

import React from 'react';
import { OnsenCard } from './onsen-card';

interface FintechLoadingProps {
  message?: string;
  operation?: 'transaction' | 'verification' | 'processing' | 'security';
  showSecurityIndicator?: boolean;
}

export const FintechLoading: React.FC<FintechLoadingProps> = ({
  message = 'Processing your request securely...',
  operation = 'processing',
  showSecurityIndicator = true
}) => {
  const getOperationIcon = () => {
    switch (operation) {
      case 'transaction':
        return '💳';
      case 'verification':
        return '🔒';
      case 'security':
        return '🛡️';
      default:
        return '⚡';
    }
  };

  const getOperationMessage = () => {
    switch (operation) {
      case 'transaction':
        return 'Securing your transaction...';
      case 'verification':
        return 'Verifying your identity...';
      case 'security':
        return 'Security check in progress...';
      default:
        return message;
    }
  };

  return (
    <OnsenCard className="text-center p-8 max-w-md mx-auto">
      <div className="space-y-6">
        {/* Security indicator */}
        {showSecurityIndicator && (
          <div className="flex items-center justify-center space-x-2 text-sm text-muted-foreground">
            <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
            <span>Secure Connection</span>
            <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
          </div>
        )}
        
        {/* Operation icon */}
        <div className="text-4xl animate-bounce">
          {getOperationIcon()}
        </div>
        
        {/* Loading animation */}
        <div className="flex justify-center">
          <div className="relative">
            <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
            <div className="absolute inset-0 w-12 h-12 border-4 border-transparent border-t-success/60 rounded-full animate-spin" style={{ animationDelay: '0.5s' }}></div>
          </div>
        </div>
        
        {/* Message */}
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-foreground">
            {getOperationMessage()}
          </h3>
          <p className="text-sm text-muted-foreground">
            Please don't close this window
          </p>
        </div>
        
        {/* Progress indicator */}
        <div className="w-full bg-muted rounded-full h-2">
          <div className="bg-primary h-2 rounded-full animate-pulse" style={{ width: '60%' }}></div>
        </div>
      </div>
    </OnsenCard>
  );
};

export default FintechLoading;
