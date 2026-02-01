'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '@/types';
import { authService } from '@/services/auth.service';
import jwtDecode from 'jwt-decode';

interface AuthContextType {
    user: User | null;
    token: string | null;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
    updateUser: (userData: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const initAuth = async () => {
            if (typeof window === 'undefined') {
                setIsLoading(false);
                return;
            }

            const storedToken = localStorage.getItem('token');
            const storedUser = localStorage.getItem('user');

            if (storedToken && storedUser) {
                try {
                    // Check token expiration
                    const decoded: any = jwtDecode(storedToken);
                    // Only check if exp exists
                    if (decoded.exp && decoded.exp * 1000 < Date.now()) {
                        localStorage.removeItem('token');
                        localStorage.removeItem('user');
                        setToken(null);
                        setUser(null);
                    } else {
                        setToken(storedToken);
                        setUser(JSON.parse(storedUser));

                        // Refresh user data
                        try {
                            const response = await authService.getProfile();
                            setUser(response.user);
                            localStorage.setItem('user', JSON.stringify(response.user));
                        } catch (error) {
                            // Silent refresh failure is acceptable
                        }
                    }
                } catch (error) {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                }
            }
            setIsLoading(false);
        };

        initAuth();
    }, []);

    const login = async (email: string, password: string) => {
        const response = await authService.login(email, password);
        console.log('[AuthContext Debug] Login Response:', response);

        if (!response || !response.token) {
            console.error('[AuthContext Debug] Invalid response structure:', response);
            throw new Error('Invalid server response');
        }

        setUser(response.user);
        setToken(response.token);
        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response.user));
    };

    const logout = () => {
        authService.logout();
        setUser(null);
        setToken(null);
    };

    const updateUser = async (userData: Partial<User>) => {
        const response = await authService.updateProfile(userData);
        setUser(response.user);
        localStorage.setItem('user', JSON.stringify(response.user));
    };

    return (
        <AuthContext.Provider value={{ user, token, isLoading, login, logout, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
};
