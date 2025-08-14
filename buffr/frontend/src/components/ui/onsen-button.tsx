/**
 * OnsenUI iOS-style Button Component
 * Provides iOS-like button styling using Onsen UI Button component
 * Location: /components/ui/onsen-button.tsx
 */

import React, { ReactNode } from 'react';
import { Button } from 'react-onsenui';

interface OnsenButtonProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  modifier?: string;
  size?: 'small' | 'large';
  type?: 'primary' | 'secondary' | 'outline';
}

export const OnsenButton: React.FC<OnsenButtonProps> = ({
  children,
  className = '',
  onClick,
  disabled = false,
  modifier = 'material',
  size = 'large',
  type = 'primary'
}) => {
  const buttonClass = `onsen-button onsen-button-${type} onsen-button-${size} ${className}`;
  
  return (
    <Button
      className={buttonClass}
      modifier={modifier}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </Button>
  );
};

export default OnsenButton;
