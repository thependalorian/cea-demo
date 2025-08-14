/**
 * OnsenUI iOS-style List Component
 * Provides iOS-like list styling using Onsen UI List and ListItem components
 * Location: /components/ui/onsen-list.tsx
 */

import React, { ReactNode } from 'react';
import { List, ListItem } from 'react-onsenui';

interface OnsenListProps {
  children: ReactNode;
  className?: string;
}

interface OnsenListItemProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  tappable?: boolean;
  modifier?: string;
}

export const OnsenList: React.FC<OnsenListProps> = ({
  children,
  className = ''
}) => {
  return (
    <List className={`onsen-list ${className}`}>
      {children}
    </List>
  );
};

export const OnsenListItem: React.FC<OnsenListItemProps> = ({
  children,
  className = '',
  onClick,
  disabled = false,
  tappable = true,
  modifier = 'material'
}) => {
  return (
    <ListItem
      className={`onsen-list-item ${className}`}
      onClick={onClick}
      disabled={disabled}
      tappable={tappable}
      modifier={modifier}
    >
      <div className="onsen-list-item-content">
        {children}
      </div>
    </ListItem>
  );
};

export default OnsenList;
