import React from 'react';

const KYCStatus: React.FC<{ status: string }> = ({ status }) => (
  <div className="text-sm">KYC Status: <span className="font-medium capitalize">{status}</span></div>
);
export default KYCStatus;
