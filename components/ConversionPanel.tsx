import React from 'react';
import { FileIcon } from './icons/FileIcon';
import { ArrowRightIcon } from './icons/ArrowRightIcon';
import { CsvIcon } from './icons/CsvIcon';
import { DocIcon } from './icons/DocIcon';
import { PdfIcon } from './icons/PdfIcon';
import type { OutputFormat } from '../types';

interface ConversionPanelProps {
  file: File;
  onConvert: () => void;
  isProcessing: boolean;
  selectedFormat: OutputFormat;
  onFormatChange: (format: OutputFormat) => void;
}

const formatOptions: {id: OutputFormat; name: string; description: string; icon: React.FC<React.SVGProps<SVGSVGElement>>}[] = [
    { id: 'csv', name: 'CSV', description: 'Best for spreadsheets', icon: CsvIcon },
    { id: 'doc', name: 'Word (.doc)', description: 'Best for documents', icon: DocIcon },
];

export const ConversionPanel: React.FC<ConversionPanelProps> = ({ file, onConvert, isProcessing, selectedFormat, onFormatChange }) => {
    const fileSize = (file.size / (1024 * 1024)).toFixed(2);
    const isPdf = file.type === 'application/pdf';

    const SourceIcon = isPdf ? PdfIcon : FileIcon;

    return (
        <div className="bg-gray-50 dark:bg-gray-700/50 p-6 rounded-lg border border-gray-200 dark:border-gray-600 h-full flex flex-col justify-between">
            <div>
                <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Conversion Options</h3>
                <div className="mb-6">
                    <p className="font-semibold text-gray-700 dark:text-gray-200">Source File</p>
                    <div className="flex items-center gap-3 mt-2 p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-300 dark:border-gray-500">
                        <SourceIcon className={`w-8 h-8 ${isPdf ? 'text-red-500' : 'text-blue-500'}`}/>
                        <div>
                            <p className="font-medium text-gray-800 dark:text-gray-100 truncate w-48" title={file.name}>{file.name}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{fileSize} MB</p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-center my-2">
                    <ArrowRightIcon className="w-8 h-8 text-gray-400 dark:text-gray-500"/>
                </div>

                <div>
                    <p className="font-semibold text-gray-700 dark:text-gray-200 mb-2">Target Format</p>
                    <div className="space-y-2">
                        {formatOptions.map(option => {
                            const isSelected = selectedFormat === option.id;
                            return (
                                <div
                                    key={option.id}
                                    onClick={() => onFormatChange(option.id)}
                                    className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${isSelected ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-500 dark:border-blue-400 ring-2 ring-blue-200 dark:ring-blue-500/50' : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-500 hover:border-gray-400 dark:hover:border-gray-400'}`}
                                >
                                    <option.icon className={`w-8 h-8 ${option.id === 'csv' ? 'text-green-500' : 'text-blue-600'}`}/>
                                    <div>
                                        <p className="font-medium text-gray-800 dark:text-gray-100">{option.name}</p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">{option.description}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            <button
                onClick={onConvert}
                disabled={isProcessing}
                className="w-full mt-8 py-3 px-4 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-75 disabled:bg-blue-300 dark:disabled:bg-blue-800 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center"
            >
                {isProcessing ? (
                    <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Processing...
                    </>
                ) : `Convert to ${selectedFormat.toUpperCase()}`}
            </button>
        </div>
    );
};