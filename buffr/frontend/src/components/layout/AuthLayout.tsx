import React from 'react';

const AuthLayout = ({ children }: { children: React.ReactNode }) => (
  <div className="flex min-h-screen items-center justify-center bg-buffr-background text-buffr-foreground">
    <div className="w-full max-w-md p-8 space-y-8 bg-buffr-card rounded-md shadow-lg">
      {children}
    </div>
  </div>
);

export default AuthLayout;