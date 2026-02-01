'use client';

import React from 'react';
import {
    TrendingUp,
    TrendingDown,
    CheckCircle,
    XCircle,
    AlertCircle,
    Percent,
    Upload,
} from 'lucide-react';

interface SummaryCardProps {
    title: string;
    value: string | number;
    icon: React.ReactNode;
    trend?: number;
    color: 'blue' | 'green' | 'red' | 'orange' | 'purple';
    loading?: boolean;
}

const SummaryCard: React.FC<SummaryCardProps> = ({
    title,
    value,
    icon,
    trend,
    color,
    loading = false,
}) => {
    const colorClasses = {
        blue: 'from-blue-400 to-blue-600',
        green: 'from-green-400 to-green-600',
        red: 'from-red-400 to-red-600',
        orange: 'from-orange-400 to-orange-600',
        purple: 'from-purple-400 to-purple-600',
    };

    const textColorClasses = {
        blue: 'text-blue-700',
        green: 'text-green-700',
        red: 'text-red-700',
        orange: 'text-orange-700',
        purple: 'text-purple-700',
    };

    if (loading) {
        return (
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm animate-pulse">
                <div className="flex justify-between items-start">
                    <div className="space-y-2 flex-1">
                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                        <div className="h-8 bg-gray-200 rounded w-3/4"></div>
                    </div>
                    <div className="h-12 w-12 bg-gray-200 rounded-lg"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-sm font-medium text-gray-600">{title}</p>
                    <p className="text-3xl font-bold mt-2 text-gray-900">{value}</p>
                    {trend !== undefined && (
                        <div className="flex items-center mt-3">
                            {trend > 0 ? (
                                <TrendingUp className="h-4 w-4 mr-1 text-green-600" />
                            ) : (
                                <TrendingDown className="h-4 w-4 mr-1 text-red-600" />
                            )}
                            <span
                                className={`text-xs font-semibold ${trend > 0 ? 'text-green-600' : 'text-red-600'
                                    }`}
                            >
                                {Math.abs(trend)}% {trend > 0 ? 'increase' : 'decrease'}
                            </span>
                        </div>
                    )}
                </div>
                <div className={`p-3 rounded-lg bg-gradient-to-br ${colorClasses[color]} text-white`}>
                    {icon}
                </div>
            </div>
        </div>
    );
};

interface SummaryCardsProps {
    data: {
        uploads: {
            totalUploads: number;
            totalRecords: number;
            processing: number;
            completed: number;
            failed: number;
        };
        reconciliation: {
            totalReconciliations: number;
            avgAccuracy: number;
            totalMatched: number;
            totalPartiallyMatched: number;
            totalUnmatched: number;
            totalDuplicates: number;
        };
    };
    loading?: boolean;
}

const SummaryCards: React.FC<SummaryCardsProps> = ({ data, loading }) => {
    const cards = [
        {
            title: 'Total Uploads',
            value: data?.uploads.totalUploads || 0,
            icon: <Upload className="h-6 w-6" />,
            color: 'blue' as const,
        },
        {
            title: 'Matched Records',
            value: data?.reconciliation.totalMatched || 0,
            icon: <CheckCircle className="h-6 w-6" />,
            color: 'green' as const,
        },
        {
            title: 'Unmatched Records',
            value: data?.reconciliation.totalUnmatched || 0,
            icon: <XCircle className="h-6 w-6" />,
            color: 'red' as const,
        },
        {
            title: 'Accuracy Rate',
            value: `${data?.reconciliation.avgAccuracy?.toFixed(1) || '0'}%`,
            icon: <Percent className="h-6 w-6" />,
            color: 'orange' as const,
        },
        {
            title: 'Duplicates',
            value: data?.reconciliation.totalDuplicates || 0,
            icon: <AlertCircle className="h-6 w-6" />,
            color: 'purple' as const,
        },
    ];

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {cards.map((card, index) => (
                <SummaryCard key={index} {...card} loading={loading} />
            ))}
        </div>
    );
};

export default SummaryCards;
