import React from 'react';

interface PreviewTextProps {
  text: string;
}

export const PreviewText: React.FC<PreviewTextProps> = ({ text }) => {
  if (!text) {
    return <p>No text to display.</p>;
  }

  return (
    <div className="w-full h-96 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-white dark:bg-gray-900">
      <pre className="whitespace-pre-wrap text-sm text-gray-700 dark:text-gray-200 font-sans">{text}</pre>
    </div>
  );
};
