
import React from 'react';
import { BookOpenCheckIcon } from './icons.tsx';

const Header: React.FC = () => {
  return (
    <header className="text-center">
      <div className="flex items-center justify-center mb-4">
        <BookOpenCheckIcon className="w-12 h-12 text-blue-400" />
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white ml-4">
          Legal Document Analyzer
        </h1>
      </div>
      <p className="text-lg text-gray-400 max-w-3xl mx-auto">
        Upload legal document images, PDFs, or text files to automatically extract key entities using the power of Google's Gemini.
      </p>
    </header>
  );
};

export default Header;