'use client';

import React from 'react';
import { HelpCircle } from 'lucide-react';

interface ColumnMappingProps {
    headers: string[];
    systemFields: Array<{
        key: string;
        label: string;
        required: boolean;
        description: string;
    }>;
    mapping: Record<string, string>;
    onMappingChange: (mapping: Record<string, string>) => void;
}

const ColumnMapping: React.FC<ColumnMappingProps> = ({
    headers,
    systemFields,
    mapping,
    onMappingChange,
}) => {
    const handleChange = (systemField: string, uploadedField: string) => {
        const newMapping = { ...mapping, [systemField]: uploadedField };
        onMappingChange(newMapping);
    };

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium text-gray-900">
                    Map Your Columns
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                    Match your file columns with our system fields
                </p>
            </div>

            <div className="space-y-4">
                {systemFields.map((field) => (
                    <div key={field.key} className="space-y-2">
                        <div className="flex items-center">
                            <label className="block text-sm font-medium text-gray-700">
                                {field.label}
                                {field.required && <span className="text-red-500 ml-1">*</span>}
                            </label>
                            <div className="ml-2 group relative">
                                <HelpCircle className="h-4 w-4 text-gray-400 cursor-help" />
                                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block w-48 p-2 bg-gray-900 text-white text-xs rounded shadow-lg z-10">
                                    {field.description}
                                </div>
                            </div>
                        </div>
                        <select
                            value={mapping[field.key] || ''}
                            onChange={(e) => handleChange(field.key, e.target.value)}
                            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                            required={field.required}
                        >
                            <option value="">Select a column...</option>
                            {headers.map((header) => (
                                <option key={header} value={header}>
                                    {header}
                                </option>
                            ))}
                        </select>
                        {mapping[field.key] && (
                            <p className="text-xs text-gray-500">
                                Mapped to: <span className="font-medium">{mapping[field.key]}</span>
                            </p>
                        )}
                    </div>
                ))}
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="text-sm font-medium text-blue-800">Mapping Tips</h4>
                <ul className="mt-2 text-sm text-blue-700 space-y-1">
                    <li>• Transaction ID must be unique for each record</li>
                    <li>• Amount should be numeric values only</li>
                    <li>• Date format should be recognizable (YYYY-MM-DD preferred)</li>
                    <li>• Reference number is used for partial matching</li>
                </ul>
            </div>
        </div>
    );
};

export default ColumnMapping;
