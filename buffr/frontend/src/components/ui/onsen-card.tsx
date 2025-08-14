/**
 * OnsenUI iOS-style Card Component
 * Provides iOS-like card styling using Onsen UI Card component
 * Location: /components/ui/onsen-card.tsx
 */

import React, { ReactNode } from 'react';
import { Card } from 'react-onsenui';

interface OnsenCardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
}

export const OnsenCard: React.FC<OnsenCardProps> = ({
  children,
  className = '',
  onClick,
  disabled = false
}) => {
  return (
    <Card
      className={`onsen-card ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      <div className="onsen-card-content">
        {children}
      </div>
    </Card>
  );
};

export default OnsenCard;
