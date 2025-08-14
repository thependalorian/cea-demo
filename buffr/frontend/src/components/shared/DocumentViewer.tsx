import React from 'react';

const DocumentViewer: React.FC<{ url: string; className?: string }> = ({ url, className }) => {
  return (
    <iframe src={url} className={`w-full h-[600px] rounded ${className ?? ''}`} title="Document" />
  );
};

export default DocumentViewer;
