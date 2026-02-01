'use client';

import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import SummaryCards from '@/components/dashboard/SummaryCards';
import Charts from '@/components/dashboard/Charts';
import { dashboardService } from '@/services/dashboard.service';
import { useAuth } from '@/contexts/auth.context';
import { useToast } from '@/contexts/toast.context';
import { DashboardSummary, ChartData } from '@/types';
import { Filter, Calendar, User, RotateCw, Download } from 'lucide-react';
import DatePicker from 'react-datepicker';

const DashboardPage = () => {
    const [summary, setSummary] = useState<DashboardSummary | null>(null);
    const [chartData, setChartData] = useState<ChartData | null>(null);
    const [loading, setLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [filters, setFilters] = useState({
        startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        endDate: new Date(),
        uploadedBy: '',
    });
    const [showFilters, setShowFilters] = useState(false);
    const { user } = useAuth();
    const { error, success } = useToast();

    useEffect(() => {
        fetchDashboardData();
    }, [filters]);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const params: any = {};

            // Need to guard check if dates are valid, sometimes DatePicker might return null if cleared
            if (filters.startDate) params.startDate = filters.startDate.toISOString();
            if (filters.endDate) params.endDate = filters.endDate.toISOString();
            if (filters.uploadedBy) params.uploadedBy = filters.uploadedBy;

            const [summaryRes, chartRes] = await Promise.all([
                dashboardService.getDashboardSummary(params),
                dashboardService.getChartData({ period: '7d' }),
            ]);

            setSummary(summaryRes);
            setChartData(chartRes);
        } catch (err: any) {
            error('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (key: string, value: any) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
    };

    const resetFilters = () => {
        setFilters({
            startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
            endDate: new Date(),
            uploadedBy: '',
        });
    };

    const handleRefresh = async () => {
        setIsRefreshing(true);
        try {
            await fetchDashboardData();
            success('Dashboard refreshed');
        } finally {
            setIsRefreshing(false);
        }
    };

    const handleExportSummary = () => {
        if (!summary) return;
        
        const data = {
            exportDate: new Date().toISOString(),
            period: { start: filters.startDate, end: filters.endDate },
            uploads: summary.uploads,
            reconciliation: summary.reconciliation
        };
        
        const json = JSON.stringify(data, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `dashboard-summary-${new Date().getTime()}.json`;
        link.click();
        success('Summary exported');
    };

    // Safe accessor for user name if available in summary
    const userOptions = summary?.users || [];

    return (
        <Layout>
            <div className="space-y-6">
                {/* Header with Actions */}
                <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg shadow-lg p-8 text-white">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-4xl font-bold">Dashboard</h1>
                            <p className="text-blue-100 mt-2">Welcome back, <span className="font-semibold">{user?.name}</span>!</p>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={handleRefresh}
                                disabled={isRefreshing}
                                className="inline-flex items-center px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-white font-medium transition-all disabled:opacity-50"
                            >
                                <RotateCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
                                Refresh
                            </button>
                            <button
                                onClick={handleExportSummary}
                                className="inline-flex items-center px-4 py-2 bg-white text-blue-600 rounded-lg font-medium hover:bg-blue-50 transition-all"
                            >
                                <Download className="h-4 w-4 mr-2" />
                                Export
                            </button>
                            <button
                                onClick={() => setShowFilters(!showFilters)}
                                className="inline-flex items-center px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-white font-medium transition-all"
                            >
                                <Filter className="h-4 w-4 mr-2" />
                                Filters
                            </button>
                        </div>
                    </div>
                </div>

                {/* Filters */}
                {showFilters && (
                    <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-md space-y-4 animate-in slide-in-from-top">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold text-gray-900">Advanced Filters</h3>
                            <button
                                onClick={resetFilters}
                                className="text-sm px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded transition-colors"
                            >
                                Reset All
                            </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    <Calendar className="h-4 w-4 inline mr-1" />
                                    Start Date
                                </label>
                                <DatePicker
                                    selected={filters.startDate}
                                    onChange={(date: Date | null) => date && handleFilterChange('startDate', date)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    <Calendar className="h-4 w-4 inline mr-1" />
                                    End Date
                                </label>
                                <DatePicker
                                    selected={filters.endDate}
                                    onChange={(date: Date | null) => date && handleFilterChange('endDate', date)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    <User className="h-4 w-4 inline mr-1" />
                                    Uploaded By
                                </label>
                                <select
                                    value={filters.uploadedBy}
                                    onChange={(e) => handleFilterChange('uploadedBy', e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                                >
                                    <option value="">All Users</option>
                                    {(summary?.users || []).map((u) => (
                                        <option key={u._id} value={u._id}>
                                            {u.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>
                )}

                {/* Summary Cards */}
                {summary && <SummaryCards data={summary} loading={loading} />}

                {/* Charts */}
                {chartData && <Charts data={chartData} loading={loading} />}

                {/* Recent Uploads */}
                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-md hover:shadow-lg transition-shadow">
                    <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
                        <h3 className="text-lg font-semibold text-gray-900">
                            Recent Uploads
                        </h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                        File Name
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                        Uploaded By
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                        Date
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                        Records
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                        Status
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {loading || !summary ? (
                                    Array.from({ length: 3 }).map((_, index) => (
                                        <tr key={index} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap animate-pulse">
                                                <div className="h-4 bg-gray-200 rounded w-32"></div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap animate-pulse">
                                                <div className="h-4 bg-gray-200 rounded w-24"></div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap animate-pulse">
                                                <div className="h-4 bg-gray-200 rounded w-20"></div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap animate-pulse">
                                                <div className="h-4 bg-gray-200 rounded w-16"></div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap animate-pulse">
                                                <div className="h-6 bg-gray-200 rounded w-20"></div>
                                            </td>
                                        </tr>
                                    ))
                                ) : summary.recentUploads.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                                            No recent uploads
                                        </td>
                                    </tr>
                                ) : (
                                    summary.recentUploads.map((upload) => (
                                        <tr key={upload._id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-gray-900">
                                                    {upload.originalName}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-700">
                                                    {upload.uploadedBy?.name}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-500">
                                                    {new Date(upload.createdAt).toLocaleDateString()}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-gray-900">
                                                    {upload.totalRecords}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span
                                                    className={`px-3 py-1 inline-flex text-xs font-semibold rounded-full transition-colors ${upload.status === 'completed'
                                                        ? 'bg-green-100 text-green-800'
                                                        : upload.status === 'processing'
                                                            ? 'bg-yellow-100 text-yellow-800'
                                                            : upload.status === 'failed'
                                                                ? 'bg-red-100 text-red-800'
                                                                : 'bg-gray-100 text-gray-800'
                                                        }`}
                                                >
                                                    {upload.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default DashboardPage;
