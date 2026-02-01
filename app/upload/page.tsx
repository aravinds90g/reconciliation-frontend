'use client';

import React, { useState } from 'react';
import Layout from '@/components/Layout';
import FileUpload from '@/components/forms/FileUpload';
import ColumnMapping from '@/components/forms/ColumnMapping';
import { uploadService } from '@/services/upload.service';
import { useToast } from '@/contexts/toast.context';
import { Upload, FileText, AlertCircle } from 'lucide-react';

const UploadPage = () => {
    const [step, setStep] = useState(1);
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<any>(null);
    const [mapping, setMapping] = useState<Record<string, string>>({});
    const [isUploading, setIsUploading] = useState(false);
    // Renaming loading from toast to avoid conflict if we used loading state for component
    const { success, error, loading: toastLoading, dismiss } = useToast();

    const systemFields = [
        {
            key: 'transactionId',
            label: 'Transaction ID',
            required: true,
            description: 'Unique identifier for each transaction',
        },
        {
            key: 'amount',
            label: 'Amount',
            required: true,
            description: 'Transaction amount (numeric)',
        },
        {
            key: 'referenceNumber',
            label: 'Reference Number',
            required: true,
            description: 'Reference number for the transaction',
        },
        {
            key: 'date',
            label: 'Date',
            required: true,
            description: 'Transaction date (YYYY-MM-DD format preferred)',
        },
    ];

    const handleFileSelect = (selectedFile: File, previewData: any) => {
        setFile(selectedFile);
        setPreview(previewData);

        // Auto-map based on column names
        const autoMapping: Record<string, string> = {};
        systemFields.forEach((field) => {
            const matchingHeader = previewData.headers.find((header: string) =>
                header.toLowerCase().includes(field.key.toLowerCase())
            );
            if (matchingHeader) {
                autoMapping[field.key] = matchingHeader;
            }
        });
        setMapping(autoMapping);

        if (selectedFile) {
            setStep(2);
        }
    };

    const validateMapping = () => {
        const errors: string[] = [];
        systemFields.forEach((field) => {
            if (field.required && !mapping[field.key]) {
                errors.push(`${field.label} is required`);
            }
        });
        return errors;
    };

    const handleUpload = async () => {
        const validationErrors = validateMapping();
        if (validationErrors.length > 0) {
            error(validationErrors.join(', '));
            return;
        }

        if (!file) {
            error('No file selected');
            return;
        }

        setIsUploading(true);
        const toastId = toastLoading('Uploading file...');

        try {
            await uploadService.uploadFile(file, mapping);
            dismiss(toastId);
            success('File uploaded successfully! Processing has started.');

            // Reset form
            setFile(null);
            setPreview(null);
            setMapping({});
            setStep(1);
        } catch (err: any) {
            dismiss(toastId);
            error(err.response?.data?.error || 'Upload failed');
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <Layout>
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-900">Upload Transactions</h1>
                    <p className="text-gray-600">
                        Upload CSV or Excel files for reconciliation
                    </p>
                </div>

                {/* Progress Steps */}
                <div className="mb-8">
                    <div className="flex items-center justify-between">
                        {[
                            { number: 1, label: 'Select File' },
                            { number: 2, label: 'Map Columns' },
                            { number: 3, label: 'Upload & Process' },
                        ].map((item) => (
                            <div key={item.number} className="flex flex-col items-center">
                                <div
                                    className={`w-8 h-8 rounded-full flex items-center justify-center mb-2 ${step >= item.number
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-gray-200 text-gray-500'
                                        }`}
                                >
                                    {item.number}
                                </div>
                                <span className="text-sm font-medium">{item.label}</span>
                            </div>
                        ))}
                    </div>
                    <div className="relative mt-2">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-200"></div>
                        </div>
                        <div className="relative flex justify-between">
                            <div className="bg-white px-2"></div>
                            <div className="bg-white px-2"></div>
                        </div>
                    </div>
                </div>

                {/* Step 1: File Selection */}
                {step === 1 && (
                    <div className="bg-white rounded-lg border border-gray-200 p-6">
                        <div className="mb-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-2">
                                Select File
                            </h2>
                            <p className="text-gray-600">
                                Upload a CSV or Excel file containing transaction data
                            </p>
                        </div>
                        <FileUpload
                            onFileSelect={handleFileSelect}
                            acceptedTypes={['.csv', '.xlsx', '.xls']}
                            maxSize={50 * 1024 * 1024}
                        />
                        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                            <div className="flex">
                                <AlertCircle className="h-5 w-5 text-blue-400 flex-shrink-0 mr-3" />
                                <div>
                                    <h4 className="text-sm font-medium text-blue-800">
                                        File Requirements
                                    </h4>
                                    <ul className="mt-2 text-sm text-blue-700 space-y-1">
                                        <li>• Maximum file size: 50MB</li>
                                        <li>• Supported formats: CSV, Excel (.xlsx, .xls)</li>
                                        <li>• Required columns: Transaction ID, Amount, Reference Number, Date</li>
                                        <li>• First row should contain column headers</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Step 2: Column Mapping */}
                {step === 2 && preview && (
                    <div className="bg-white rounded-lg border border-gray-200 p-6">
                        <div className="mb-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-2">
                                Map Columns
                            </h2>
                            <p className="text-gray-600">
                                Match your file columns with our system fields
                            </p>
                        </div>

                        <ColumnMapping
                            headers={preview.headers}
                            systemFields={systemFields}
                            mapping={mapping}
                            onMappingChange={setMapping}
                        />

                        <div className="mt-8 flex justify-between">
                            <button
                                onClick={() => setStep(1)}
                                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                            >
                                Back
                            </button>
                            <div className="space-x-3">
                                <button
                                    onClick={() => {
                                        setFile(null);
                                        setPreview(null);
                                        setMapping({});
                                        setStep(1);
                                    }}
                                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleUpload}
                                    disabled={isUploading}
                                    className="px-4 py-2 bg-blue-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isUploading ? (
                                        <>
                                            <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white inline-block mr-2"></span>
                                            Uploading...
                                        </>
                                    ) : (
                                        <>
                                            <Upload className="h-4 w-4 inline mr-2" />
                                            Upload & Process
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Upload History */}
                <div className="mt-8 bg-white rounded-lg border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-900">
                            Recent Uploads
                        </h3>
                    </div>
                    <div className="p-6">
                        <div className="text-center py-8">
                            <FileText className="mx-auto h-12 w-12 text-gray-400" />
                            <h3 className="mt-2 text-sm font-medium text-gray-900">
                                No recent uploads
                            </h3>
                            <p className="mt-1 text-sm text-gray-500">
                                Uploaded files will appear here
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default UploadPage;
