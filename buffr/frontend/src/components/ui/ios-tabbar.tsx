import React from 'react';
import { cn } from '@/lib/utils';
import { NavLink } from 'react-router-dom';

// Component: IOSTabBar
// Purpose: iOS-style bottom tab bar with active indicator
// Location: src/components/ui/ios-tabbar.tsx

type Tab = {
  to: string;
  label: string;
  icon: React.ReactNode;
};

type IOSTabBarProps = React.HTMLAttributes<HTMLDivElement> & {
  tabs: Tab[];
};

export const IOSTabBar: React.FC<IOSTabBarProps> = ({ tabs, className }) => (
  <nav
    className={cn(
      'fixed bottom-0 left-0 right-0 z-40 border-t border-base-300/60 bg-base-100/80 backdrop-blur supports-[backdrop-filter]:bg-base-100/70',
      className
    )}
  >
    <div className="mx-auto max-w-7xl px-4">
      <ul className="grid grid-cols-4 gap-1 py-2">
        {tabs.map((t) => (
          <li key={t.to} className="flex items-center justify-center">
            <NavLink
              to={t.to}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center justify-center rounded-xl px-3 py-1.5 text-xs font-medium transition-colors',
                  isActive ? 'text-primary' : 'text-base-content/70 hover:text-base-content'
                )
              }
            >
              <div className="[&>svg]:h-5 [&>svg]:w-5">{t.icon}</div>
              <span className="mt-0.5">{t.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  </nav>
);

export default IOSTabBar;


