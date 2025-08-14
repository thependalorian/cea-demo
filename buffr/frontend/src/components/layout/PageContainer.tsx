import React from "react";

type Props = {
  children: React.ReactNode;
  className?: string;
};

const PageContainer = ({ children, className = "" }: Props) => (
  <div className={`max-w-screen-2xl mx-auto px-4 md:px-6 lg:px-8 overflow-y-auto ${className}`}>{children}</div>
);

export default PageContainer;

