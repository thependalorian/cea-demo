import React, { useRef } from 'react';
import { Button } from '@/components/ui/button';

interface FileUploadProps {
  onFilesSelected: (files: FileList) => void;
  accept?: string;
  multiple?: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFilesSelected, accept, multiple }) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  return (
    <>
      <input ref={inputRef} type="file" className="hidden" accept={accept} multiple={multiple}
        onChange={(e) => { if (e.target.files) onFilesSelected(e.target.files); }} />
      <Button variant="outline" onClick={() => inputRef.current?.click()}>Upload</Button>
    </>
  );
};

export default FileUpload;
