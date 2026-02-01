'use client';

import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import RecordComparison from '@/components/reconciliation/RecordComparison';
import { reconciliationService, uploadService } from '@/services';
import { useToast } from '@/contexts/toast.context';
import { ReconciliationResult, UploadJob, TransactionRecord } from '@/types';
import { Filter, Search, RefreshCw, Download } from 'lucide-react';

const ReconciliationPage = () => {
    const [selectedJob, setSelectedJob] = useState<string>('');
    const [uploadJobs, setUploadJobs] = useState<UploadJob[]>([]);
    // results state populated but not used in render yet in this snippet, likely for detailed view or future use
    const [results, setResults] = useState<ReconciliationResult[]>([]);
    const [comparisonData, setComparisonData] = useState<{
        data: TransactionRecord[];
        summary: Record<string, number>;
        pagination: any;
    } | null>(null);
    const [loading, setLoading] = useState(false);
    const { error, success } = useToast();

    useEffect(() => {
        fetchUploadJobs();
    }, []);

    useEffect(() => {
        if (selectedJob) {
            fetchComparisonView(selectedJob);
        }
    }, [selectedJob]);

    const fetchUploadJobs = async () => {
        try {
            const response = await uploadService.getUploadJobs({
                status: 'completed',
                limit: 10,
            });
            setUploadJobs(response.data);
            if (response.data.length > 0 && !selectedJob) {
                setSelectedJob(response.data[0]._id);
            }
        } catch (err) {
            error('Failed to load upload jobs');
        }
    };

    const fetchComparisonView = async (jobId: string) => {
        try {
            setLoading(true);
            const response = await reconciliationService.getComparisonView(jobId, {
                limit: 10,
            });
            setComparisonData(response);
        } catch (err) {
            error('Failed to load comparison data');
        } finally {
            setLoading(false);
        }
    };

    const handleReconcile = async () => {
        if (!selectedJob) return;

        try {
            setLoading(true);
            await reconciliationService.reconcileUpload(selectedJob);
            success('Reconciliation started successfully!');
            fetchComparisonView(selectedJob);
        } catch (err) {
            error('Failed to start reconciliation');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Reconciliation</h1>
                        <p className="text-gray-600">Review and reconcile transaction records</p>
                    </div>
                    <div className="flex space-x-3">
                        <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                            <Download className="h-4 w-4 mr-2" />
                            Export
                        </button>
                        <button
                            onClick={handleReconcile}
                            disabled={loading || !selectedJob}
                            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <RefreshCw className="h-4 w-4 mr-2" />
                            {loading ? 'Processing...' : 'Reconcile'}
                        </button>
                    </div>
                </div>

                {/* Job Selection & Filters */}
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Select Upload Job
                            </label>
                            <select
                                value={selectedJob}
                                onChange={(e) => setSelectedJob(e.target.value)}
                                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                            >
                                <option value="">Select an upload job...</option>
                                {uploadJobs.map((job) => (
                                    <option key={job._id} value={job._id}>
                                        {job.originalName} ({new Date(job.createdAt).toLocaleDateString()})
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                <Search className="h-4 w-4 inline mr-1" />
                                Search Records
                            </label>
                            <input
                                type="text"
                                placeholder="Search by transaction ID, reference..."
                                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                            />
                        </div>
                    </div>
                </div>

                {/* Summary Stats */}
                {comparisonData && comparisonData.summary && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {Object.entries(comparisonData.summary).map(([status, count]) => (
                            <div key={status} className="bg-white rounded-lg border border-gray-200 p-4">
                                <div className="text-sm font-medium text-gray-500 capitalize">
                                    {status.replace('_', ' ')}
                                </div>
                                <div className="mt-1 text-2xl font-semibold text-gray-900">
                                    {count}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Records List */}
                <div className="space-y-4">
                    {loading ? (
                        Array.from({ length: 3 }).map((_, index) => (
                            <div key={index} className="bg-white rounded-lg border border-gray-200 p-6 animate-pulse">
                                <div className="space-y-4">
                                    <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                                            <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                                        </div>
                                        <div className="space-y-2">
                                            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                                            <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : comparisonData?.data.length ? (
                        comparisonData.data.map((record) => (
                            <RecordComparison
                                key={record._id}
                                record={record}
                                matchType={record.matchDetails?.matchType}
                            />
                        ))
                    ) : (
                        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                            <RefreshCw className="mx-auto h-12 w-12 text-gray-400" />
                            <h3 className="mt-2 text-sm font-medium text-gray-900">
                                No records to display
                            </h3>
                            <p className="mt-1 text-sm text-gray-500">
                                {selectedJob
                                    ? 'No records found for this upload job'
                                    : 'Select an upload job to view records'}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default ReconciliationPage;
