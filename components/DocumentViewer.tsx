
import React, { useState, useEffect } from 'react';
import { ImageIcon, FileTextIcon, FilePdfIcon } from './icons.tsx';

interface FilePreviewItemProps {
  file: File;
}

const getFileIcon = (mimeType: string) => {
  if (mimeType.startsWith('image/')) return <ImageIcon className="w-5 h-5 mr-2 text-blue-400" />;
  if (mimeType === 'application/pdf') return <FilePdfIcon className="w-5 h-5 mr-2 text-purple-400" />;
  if (mimeType === 'text/plain') return <FileTextIcon className="w-5 h-5 mr-2 text-green-400" />;
  return <ImageIcon className="w-5 h-5 mr-2 text-gray-400" />; // Fallback
};

const FilePreviewItem: React.FC<FilePreviewItemProps> = ({ file }) => {
  const [textContent, setTextContent] = useState<string>('');

  useEffect(() => {
    let isCancelled = false;
    if (file.type === 'text/plain') {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (!isCancelled) {
          setTextContent(e.target?.result as string);
        }
      };
      reader.readAsText(file);
    }
    return () => {
      isCancelled = true;
    };
  }, [file]);

  const objectUrl = URL.createObjectURL(file);
  useEffect(() => {
    return () => URL.revokeObjectURL(objectUrl);
  }, [objectUrl]);


  const renderPreview = () => {
    switch (file.type) {
      case 'image/png':
      case 'image/jpeg':
      case 'image/webp':
        return <img src={objectUrl} alt={`Preview of ${file.name}`} className="w-full h-auto object-contain rounded-md" />;
      case 'application/pdf':
        return <iframe src={objectUrl} title={`Preview of ${file.name}`} className="w-full h-96 rounded-md border-none" />;
      case 'text/plain':
        return (
          <pre className="text-sm text-gray-300 bg-gray-900 p-4 rounded-md overflow-x-auto whitespace-pre-wrap break-words">
            {textContent || 'Loading...'}
          </pre>
        );
      default:
        return <p className="text-gray-400">No preview available for this file type.</p>;
    }
  };

  return (
    <div className="bg-gray-700/50 rounded-lg p-4">
      <div className="flex items-center font-semibold text-gray-200 mb-3">
        {getFileIcon(file.type)}
        <span className="truncate">{file.name}</span>
      </div>
      {renderPreview()}
    </div>
  );
};


interface DocumentViewerProps {
  files: File[];
}

const DocumentViewer: React.FC<DocumentViewerProps> = ({ files }) => {
  return (
    <div className="bg-gray-800 rounded-lg shadow-2xl p-6">
      <h2 className="text-2xl font-bold text-gray-200 mb-4 flex items-center">
        <ImageIcon className="w-6 h-6 mr-3 text-blue-400" />
        Document Previews
      </h2>
      <div className="mt-4 space-y-4 max-h-[1000px] overflow-y-auto pr-2">
        {files.map((file, index) => (
          <FilePreviewItem key={`${file.name}-${index}`} file={file} />
        ))}
      </div>
    </div>
  );
};

export default DocumentViewer;