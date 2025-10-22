
import React from 'react';

export const Header: React.FC = () => {
    return (
        <header className="text-center mb-8 md:mb-12">
            <h1 className="text-4xl md:text-5xl font-extrabold text-gray-800 dark:text-white">
                Randhawa Converter
            </h1>
            <p className="mt-3 text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                Extract tables from your images with the power of AI.
            </p>
        </header>
    );
}
