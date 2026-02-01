'use client';

import React from 'react';
import { TransactionRecord } from '@/types';
import { CheckCircle, XCircle, AlertCircle, Eye } from 'lucide-react';

interface RecordComparisonProps {
    record: TransactionRecord;
    matchedRecord?: TransactionRecord;
    matchType?: 'exact' | 'partial' | 'none';
    onViewDetails?: () => void;
}

const RecordComparison: React.FC<RecordComparisonProps> = ({
    record,
    matchedRecord,
    matchType = 'none',
    onViewDetails,
}) => {
    const getStatusIcon = () => {
        switch (record.status) {
            case 'matched':
                return <CheckCircle className="h-5 w-5 text-green-500" />;
            case 'partially_matched':
                return <AlertCircle className="h-5 w-5 text-yellow-500" />;
            case 'unmatched':
                return <XCircle className="h-5 w-5 text-red-500" />;
            case 'duplicate':
                return <AlertCircle className="h-5 w-5 text-purple-500" />;
            default:
                return <AlertCircle className="h-5 w-5 text-gray-500" />;
        }
    };

    const getStatusColor = () => {
        switch (record.status) {
            case 'matched':
                return 'bg-green-50 text-green-700 border-green-200';
            case 'partially_matched':
                return 'bg-yellow-50 text-yellow-700 border-yellow-200';
            case 'unmatched':
                return 'bg-red-50 text-red-700 border-red-200';
            case 'duplicate':
                return 'bg-purple-50 text-purple-700 border-purple-200';
            default:
                return 'bg-gray-50 text-gray-700 border-gray-200';
        }
    };

    return (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className={`px-4 py-3 border-b ${getStatusColor()} flex justify-between items-center`}>
                <div className="flex items-center space-x-2">
                    {getStatusIcon()}
                    <span className="font-medium capitalize">{record.status.replace('_', ' ')}</span>
                    {matchType !== 'none' && (
                        <span className="text-sm">({matchType} match)</span>
                    )}
                </div>
                <div className="flex items-center space-x-2">
                    <span className="text-sm">Transaction ID: {record.transactionId}</span>
                    {onViewDetails && (
                        <button
                            onClick={onViewDetails}
                            className="flex items-center text-sm text-blue-600 hover:text-blue-800"
                        >
                            <Eye className="h-4 w-4 mr-1" />
                            Details
                        </button>
                    )}
                </div>
            </div>

            <div className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Uploaded Record */}
                    <div>
                        <h4 className="font-medium text-gray-900 mb-3">Uploaded Record</h4>
                        <div className="space-y-2">
                            <div className="grid grid-cols-2 gap-2">
                                <div className="text-sm text-gray-500">Amount:</div>
                                <div className="text-sm font-medium">${record.amount.toFixed(2)}</div>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="text-sm text-gray-500">Reference:</div>
                                <div className="text-sm font-medium">{record.referenceNumber}</div>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="text-sm text-gray-500">Date:</div>
                                <div className="text-sm font-medium">
                                    {new Date(record.date).toLocaleDateString()}
                                </div>
                            </div>
                            {Object.entries(record.additionalData || {}).map(([key, value]) => (
                                <div key={key} className="grid grid-cols-2 gap-2">
                                    <div className="text-sm text-gray-500">{key}:</div>
                                    <div className="text-sm font-medium">{String(value)}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Matched Record */}
                    {matchedRecord && (
                        <div>
                            <h4 className="font-medium text-gray-900 mb-3">System Record</h4>
                            <div className="space-y-2">
                                <div className="grid grid-cols-2 gap-2">
                                    <div className="text-sm text-gray-500">Amount:</div>
                                    <div className="text-sm font-medium">${matchedRecord.amount.toFixed(2)}</div>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div className="text-sm text-gray-500">Reference:</div>
                                    <div className="text-sm font-medium">{matchedRecord.referenceNumber}</div>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div className="text-sm text-gray-500">Date:</div>
                                    <div className="text-sm font-medium">
                                        {new Date(matchedRecord.date).toLocaleDateString()}
                                    </div>
                                </div>
                                {Object.entries(matchedRecord.additionalData || {}).map(([key, value]) => (
                                    <div key={key} className="grid grid-cols-2 gap-2">
                                        <div className="text-sm text-gray-500">{key}:</div>
                                        <div className="text-sm font-medium">{String(value)}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Mismatch Highlights */}
                {record.status === 'partially_matched' && record.matchDetails && (
                    <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
                        <h5 className="text-sm font-medium text-yellow-800 mb-2">
                            Partial Match Details
                        </h5>
                        <div className="text-sm text-yellow-700">
                            <div className="grid grid-cols-2 gap-2">
                                <div>Confidence Score:</div>
                                <div className="font-medium">{record.matchDetails.confidenceScore}%</div>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div>Match Type:</div>
                                <div className="font-medium capitalize">{record.matchDetails.matchType}</div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Duplicate Info */}
                {record.isDuplicate && (
                    <div className="mt-4 p-3 bg-purple-50 border border-purple-200 rounded">
                        <h5 className="text-sm font-medium text-purple-800 mb-2">
                            Duplicate Detected
                        </h5>
                        <p className="text-sm text-purple-700">
                            This transaction ID appears multiple times in the uploaded file.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default RecordComparison;
