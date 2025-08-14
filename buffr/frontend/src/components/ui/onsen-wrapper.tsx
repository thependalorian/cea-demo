/**
 * OnsenUI Wrapper Component
 * Provides iOS-like navigation and layout structure using Onsen UI
 * Location: /components/ui/onsen-wrapper.tsx
 */

import React, { ReactNode } from 'react';
import { Page, Navigator, Toolbar, BackButton, Icon } from 'react-onsenui';

interface OnsenWrapperProps {
  children: ReactNode;
  title?: string;
  showBackButton?: boolean;
  onBack?: () => void;
  toolbarContent?: ReactNode;
}

export const OnsenWrapper: React.FC<OnsenWrapperProps> = ({
  children,
  title = 'Buffr',
  showBackButton = false,
  onBack,
  toolbarContent
}) => {
  return (
    <Navigator
      renderPage={(route, navigator) => (
        <Page
          key={route.key}
          renderToolbar={() => (
            <Toolbar>
              <div className="left">
                {showBackButton && (
                  <BackButton onClick={onBack}>
                    <Icon icon="md-arrow-back" />
                  </BackButton>
                )}
              </div>
              <div className="center">{title}</div>
              <div className="right">
                {toolbarContent}
              </div>
            </Toolbar>
          )}
        >
          <div className="onsen-content">
            {children}
          </div>
        </Page>
      )}
    />
  );
};

export default OnsenWrapper;
