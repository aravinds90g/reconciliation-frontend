'use client';

import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, X, AlertCircle } from 'lucide-react';
import * as XLSX from 'xlsx';
import { useToast } from '@/contexts/toast.context';

interface FileUploadProps {
    onFileSelect: (file: File, preview: { headers: string[]; rows: any[] }) => void;
    acceptedTypes?: string[];
    maxSize?: number;
}

const FileUpload: React.FC<FileUploadProps> = ({
    onFileSelect,
    acceptedTypes = ['.csv', '.xlsx', '.xls'],
    maxSize = 50 * 1024 * 1024, // 50MB
}) => {
    const [preview, setPreview] = useState<any[]>([]);
    const [error, setError] = useState<string>('');
    const { error: toastError } = useToast();

    const parseFile = async (file: File) => {
        try {
            const arrayBuffer = await file.arrayBuffer();
            const workbook = XLSX.read(arrayBuffer, { type: 'array' });
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

            // Get headers and first 5 rows
            const headers = data[0] as string[];
            const rows = data.slice(1, 6).map((row: any) => {
                const obj: any = {};
                headers.forEach((header, index) => {
                    obj[header] = row[index] || '';
                });
                return obj;
            });

            return { headers, rows };
        } catch (err) {
            throw new Error('Failed to parse file');
        }
    };

    const onDrop = useCallback(async (acceptedFiles: File[]) => {
        const file = acceptedFiles[0];
        setError('');

        if (!file) {
            setError('No file selected');
            return;
        }

        if (file.size > maxSize) {
            setError(`File size exceeds ${maxSize / 1024 / 1024}MB limit`);
            return;
        }

        try {
            const { headers, rows } = await parseFile(file);
            setPreview(rows);
            onFileSelect(file, { headers, rows });
        } catch (err) {
            toastError('Failed to parse file. Please ensure it is a valid CSV or Excel file.');
            setError('Invalid file format');
        }
    }, [maxSize, onFileSelect, toastError]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'text/csv': ['.csv'],
            'application/vnd.ms-excel': ['.xls'],
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
        },
        maxFiles: 1,
        maxSize,
    });

    const clearFile = () => {
        setPreview([]);
        setError('');
        onFileSelect(null as any, { headers: [], rows: [] });
    };

    return (
        <div className="space-y-4">
            <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all duration-200 ${isDragActive
                    ? 'border-blue-500 bg-blue-50 scale-105'
                    : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50/50'
                    } ${error ? 'border-red-300 bg-red-50' : ''}`}
            >
                <input {...getInputProps()} />
                <div className="space-y-3">
                    <div className="inline-flex p-3 bg-blue-100 rounded-full">
                        <Upload className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                        <p className="text-base font-semibold text-gray-900">
                            {isDragActive ? '📁 Drop your file here' : 'Drag & drop your file'}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                            or <span className="text-blue-600 font-medium cursor-pointer">browse files</span> (CSV, Excel up to 50MB)
                        </p>
                    </div>
                </div>
            </div>

            {error && (
                <div className="flex items-center p-4 text-sm text-red-800 border border-red-300 rounded-lg bg-red-50 animate-in">
                    <AlertCircle className="flex-shrink-0 mr-3 h-5 w-5" />
                    <span>{error}</span>
                </div>
            )}

            {preview.length > 0 && (
                <div className="space-y-3 animate-in slide-in-from-top">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center">
                            <FileText className="h-5 w-5 text-blue-600 mr-2" />
                            <span className="text-sm font-semibold text-gray-900">
                                Preview (first 5 rows)
                            </span>
                        </div>
                        <button
                            onClick={clearFile}
                            className="text-gray-400 hover:text-gray-600 transition-colors"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                    <div className="overflow-x-auto border border-gray-200 rounded-lg shadow-sm">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                                <tr>
                                    {Object.keys(preview[0] || {}).map((header) => (
                                        <th
                                            key={header}
                                            className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider"
                                        >
                                            {header}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {preview.map((row, rowIndex) => (
                                    <tr key={rowIndex}>
                                        {Object.values(row).map((value: any, colIndex) => (
                                            <td
                                                key={colIndex}
                                                className="px-4 py-3 text-sm text-gray-900 whitespace-nowrap"
                                            >
                                                {value}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FileUpload;
