import React from 'react';

const CurrencyDisplay: React.FC<{ amount: number; currency?: string }> = ({ amount, currency = 'NAD' }) => {
  const text = new Intl.NumberFormat('en-NA', { style: 'currency', currency }).format(amount);
  return <span>{text}</span>;
};

export default CurrencyDisplay;
