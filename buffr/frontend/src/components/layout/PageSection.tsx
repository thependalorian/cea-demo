import React from "react";

type Props = {
  children: React.ReactNode;
  className?: string;
};

const PageSection = ({ children, className = "" }: Props) => (
  <section className={`my-8 md:my-12 space-y-4 md:space-y-6 ${className}`}>{children}</section>
);

export default PageSection;

