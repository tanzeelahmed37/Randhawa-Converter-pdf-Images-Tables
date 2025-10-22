import React, { useState, useCallback } from 'react';
import { FileUpload } from './components/FileUpload';
import { ConversionPanel } from './components/ConversionPanel';
import { PreviewTable } from './components/PreviewTable';
import { PreviewText } from './components/PreviewText';
import { extractTableFromFile, extractTextFromFile } from './services/geminiService';
import { downloadCsv, downloadDoc } from './utils/fileUtils';
import type { ConversionStatus, OutputFormat } from './types';
import { Header } from './components/Header';
import { Loader } from './components/Loader';
import { PdfIcon } from './components/icons/PdfIcon';

const App: React.FC = () => {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
  const [extractedData, setExtractedData] = useState<string[][] | string | null>(null);
  const [status, setStatus] = useState<ConversionStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [selectedOutputFormat, setSelectedOutputFormat] = useState<OutputFormat>('csv');

  const handleFileUpload = useCallback((file: File) => {
    if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
        setError('Invalid file type. Please upload an image or a PDF file.');
        return;
    }
    setUploadedFile(file);
    if (file.type.startsWith('image/')) {
        setFilePreviewUrl(URL.createObjectURL(file));
    } else {
        setFilePreviewUrl(null); // No preview for PDFs
    }
    setStatus('uploaded');
    setError(null);
    setExtractedData(null);
  }, []);

  const handleConvert = useCallback(async () => {
    if (!uploadedFile) return;

    setStatus('processing');
    setError(null);
    setExtractedData(null);

    try {
      let data;
      if (selectedOutputFormat === 'csv') {
        data = await extractTableFromFile(uploadedFile);
        if (!data || data.length === 0) {
             throw new Error("No tabular data was found in the file. Please try another file or a different format.");
        }
      } else {
        data = await extractTextFromFile(uploadedFile);
        if (!data || data.trim() === '') {
            throw new Error("No text could be extracted from the file.");
        }
      }
      setExtractedData(data);
      setStatus('success');
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred during conversion.';
      setError(errorMessage);
      setStatus('error');
    }
  }, [uploadedFile, selectedOutputFormat]);

  const handleReset = useCallback(() => {
    if (filePreviewUrl) {
      URL.revokeObjectURL(filePreviewUrl);
    }
    setUploadedFile(null);
    setFilePreviewUrl(null);
    setExtractedData(null);
    setStatus('idle');
    setError(null);
    setSelectedOutputFormat('csv');
  }, [filePreviewUrl]);

  const handleDownload = useCallback(() => {
    if (!extractedData || !uploadedFile) return;
    
    const baseFileName = uploadedFile.name.split('.').slice(0, -1).join('.');

    if (selectedOutputFormat === 'csv' && Array.isArray(extractedData)) {
        downloadCsv(extractedData, `${baseFileName}.csv`);
    } else if (selectedOutputFormat === 'doc' && typeof extractedData === 'string') {
        downloadDoc(extractedData, `${baseFileName}.doc`);
    }
  }, [extractedData, uploadedFile, selectedOutputFormat]);

  const renderFilePreview = () => {
    if (filePreviewUrl) {
        return <img src={filePreviewUrl} alt="File preview" className="max-h-96 w-full object-contain rounded-lg border border-gray-200 dark:border-gray-600" />;
    }
    if (uploadedFile?.type === 'application/pdf') {
         return (
            <div className="w-full h-full min-h-[300px] flex flex-col items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
                <PdfIcon className="w-24 h-24 text-red-500" />
                <p className="mt-4 text-lg font-semibold text-gray-700 dark:text-gray-200 truncate max-w-full px-4">{uploadedFile.name}</p>
            </div>
        );
    }
    return null;
  };

  const renderContent = () => {
    switch (status) {
      case 'processing':
        return (
          <div className="w-full max-w-5xl bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8 flex flex-col md:flex-row gap-8">
            <div className="w-full md:w-1/2 relative flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-lg min-h-[300px]">
              <div className="opacity-20">{renderFilePreview()}</div>
              <Loader message={`Converting to ${selectedOutputFormat.toUpperCase()}...`} />
            </div>
            <div className="w-full md:w-1/2">
              {uploadedFile && <ConversionPanel file={uploadedFile} onConvert={handleConvert} isProcessing={true} selectedFormat={selectedOutputFormat} onFormatChange={setSelectedOutputFormat} />}
            </div>
          </div>
        );
      case 'uploaded':
      case 'error':
        return (
          <div className="w-full max-w-5xl bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8 flex flex-col md:flex-row gap-8">
            <div className="w-full md:w-1/2">
              {renderFilePreview()}
            </div>
            <div className="w-full md:w-1/2">
              {uploadedFile && <ConversionPanel file={uploadedFile} onConvert={handleConvert} isProcessing={false} selectedFormat={selectedOutputFormat} onFormatChange={setSelectedOutputFormat} />}
               {status === 'error' && (
                <div className="mt-4 p-3 bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-200 rounded-lg">
                    <p className="font-bold">Conversion Failed</p>
                    <p className="text-sm">{error}</p>
                </div>
               )}
            </div>
          </div>
        );
      case 'success':
        return (
            <div className="w-full max-w-5xl bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Conversion Successful!</h2>
                <p className="text-gray-600 dark:text-gray-300 mb-6">Review the extracted data below. You can download it as a {selectedOutputFormat.toUpperCase()} file.</p>
                <div className="mb-6">
                    {selectedOutputFormat === 'csv' && Array.isArray(extractedData) ? <PreviewTable data={extractedData} /> : null}
                    {selectedOutputFormat === 'doc' && typeof extractedData === 'string' ? <PreviewText text={extractedData} /> : null}
                </div>
                <div className="flex items-center gap-4">
                    <button
                        onClick={handleDownload}
                        className="px-6 py-2 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-75 transition-colors"
                    >
                        Download {selectedOutputFormat.toUpperCase()}
                    </button>
                    <button
                        onClick={handleReset}
                        className="px-6 py-2 bg-gray-500 text-white font-semibold rounded-lg shadow-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-opacity-75 transition-colors"
                    >
                        Convert Another File
                    </button>
                </div>
            </div>
        );
      case 'idle':
      default:
        return <FileUpload onFileUpload={handleFileUpload} error={error} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 flex flex-col items-center justify-center p-4 transition-colors duration-300">
      <Header />
      <main className="w-full flex-grow flex items-center justify-center">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;