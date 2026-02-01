'use client';

import React, { useState } from 'react';
import { useAuth } from '@/contexts/auth.context';
import {
    LayoutDashboard,
    Upload,
    RefreshCw,
    FileText,
    Users,
    LogOut,
    Menu,
    X,
    Bell,
    User as UserIcon,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const Layout = ({ children }: { children: React.ReactNode }) => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const { user, logout } = useAuth();
    const pathname = usePathname();

    const navigation = [
        { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['admin', 'analyst', 'viewer'] },
        { name: 'Upload', href: '/upload', icon: Upload, roles: ['admin', 'analyst'] },
        { name: 'Reconciliation', href: '/reconciliation', icon: RefreshCw, roles: ['admin', 'analyst', 'viewer'] },
        { name: 'Audit Trail', href: '/audit', icon: FileText, roles: ['admin', 'analyst', 'viewer'] },
        { name: 'User Management', href: '/admin/users', icon: Users, roles: ['admin'] },
    ];

    const filteredNavigation = navigation.filter(item =>
        item.roles.includes(user?.role || '')
    );

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            {/* Sidebar for desktop */}
            <div className="hidden md:fixed md:inset-y-0 md:flex md:w-64 md:flex-col">
                <div className="flex flex-col flex-1 min-h-0 border-r border-gray-200 bg-white shadow-sm">
                    <div className="flex flex-col flex-1 pt-5 pb-4 overflow-y-auto">
                        <div className="flex items-center flex-shrink-0 px-4 mb-8">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center text-white font-bold text-lg">
                                R
                            </div>
                            <span className="ml-3 text-lg font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                                Reconcil.io
                            </span>
                        </div>
                        <nav className="flex-1 px-2 space-y-1">
                            {filteredNavigation.map((item) => {
                                const isActive = pathname === item.href;
                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        className={`group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all ${isActive
                                                ? 'bg-blue-50 text-blue-700 shadow-sm'
                                                : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                                            }`}
                                    >
                                        <item.icon
                                            className={`mr-3 flex-shrink-0 h-5 w-5 ${isActive
                                                    ? 'text-blue-600'
                                                    : 'text-gray-400 group-hover:text-gray-600'
                                                }`}
                                        />
                                        {item.name}
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>
                    <div className="flex flex-shrink-0 p-4 border-t border-gray-100">
                        <div className="flex items-center w-full">
                            <div className="flex-shrink-0">
                                <div className="w-9 h-9 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-medium text-sm">
                                    {user?.name?.charAt(0).toUpperCase()}
                                </div>
                            </div>
                            <div className="ml-3 flex-1">
                                <p className="text-sm font-semibold text-gray-900">{user?.name}</p>
                                <p className="text-xs text-gray-500 capitalize bg-blue-50 text-blue-700 px-2 py-0.5 rounded inline-block">{user?.role}</p>
                            </div>
                            <button
                                onClick={logout}
                                className="ml-auto p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                                title="Logout"
                            >
                                <LogOut className="h-5 w-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Mobile sidebar */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-40 flex md:hidden">
                    <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)} />
                    <div className="relative flex flex-col flex-1 w-full max-w-xs bg-white">
                        <div className="absolute top-0 right-0 pt-2 -mr-12">
                            <button
                                className="flex items-center justify-center w-10 h-10 ml-1 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                                onClick={() => setSidebarOpen(false)}
                            >
                                <X className="w-6 h-6 text-white" />
                            </button>
                        </div>
                        <div className="flex-1 h-0 pt-5 pb-4 overflow-y-auto">
                            <div className="flex items-center flex-shrink-0 px-4">
                                <div className="w-8 h-8 bg-blue-600 rounded-lg" />
                                <span className="ml-3 text-xl font-semibold text-gray-900">
                                    Reconcil.io
                                </span>
                            </div>
                            <nav className="px-2 mt-5 space-y-1">
                                {filteredNavigation.map((item) => {
                                    const isActive = pathname === item.href;
                                    return (
                                        <Link
                                            key={item.name}
                                            href={item.href}
                                            className={`group flex items-center px-2 py-2 text-base font-medium rounded-md ${isActive
                                                    ? 'bg-blue-50 text-blue-700'
                                                    : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                                                }`}
                                            onClick={() => setSidebarOpen(false)}
                                        >
                                            <item.icon
                                                className={`mr-4 flex-shrink-0 h-6 w-6 ${isActive
                                                        ? 'text-blue-500'
                                                        : 'text-gray-400 group-hover:text-gray-500'
                                                    }`}
                                            />
                                            {item.name}
                                        </Link>
                                    );
                                })}
                            </nav>
                        </div>
                        <div className="flex flex-shrink-0 p-4 border-t border-gray-200">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                                        <UserIcon className="h-5 w-5 text-gray-600" />
                                    </div>
                                </div>
                                <div className="ml-3">
                                    <p className="text-sm font-medium text-gray-700">{user?.name}</p>
                                    <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
                                </div>
                                <button
                                    onClick={logout}
                                    className="ml-auto p-2 text-gray-400 hover:text-gray-500"
                                >
                                    <LogOut className="h-5 w-5" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Main content */}
            <div className="md:pl-64 flex flex-col flex-1">
                <div className="sticky top-0 z-10 flex flex-shrink-0 h-16 bg-white shadow-sm border-b border-gray-100">
                    <button
                        type="button"
                        className="px-4 text-gray-500 border-r border-gray-200 hover:bg-gray-50 focus:outline-none md:hidden transition-colors"
                        onClick={() => setSidebarOpen(true)}
                    >
                        <Menu className="w-6 h-6" />
                    </button>
                    <div className="flex justify-between flex-1 px-6">
                        <div className="flex flex-1 items-center">
                            <h1 className="text-lg font-semibold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                                {navigation.find(nav => nav.href === pathname)?.name || 'Dashboard'}
                            </h1>
                        </div>
                        <div className="flex items-center space-x-4">
                            <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                                <Bell className="w-5 h-5" />
                            </button>
                            <div className="w-1 h-6 bg-gray-200"></div>
                            <button
                                onClick={logout}
                                className="flex items-center px-3 py-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors text-sm font-medium"
                            >
                                <LogOut className="w-4 h-4 mr-2" />
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
                <main className="flex-1">
                    <div className="py-8">
                        <div className="px-4 mx-auto max-w-7xl sm:px-6 md:px-8">
                            {children}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Layout;
