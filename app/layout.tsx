import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import 'react-datepicker/dist/react-datepicker.css';
import { AuthProvider } from '@/contexts/auth.context';
import { ToastProvider } from '@/contexts/toast.context';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
    title: 'Smart Reconciliation & Audit System',
    description: 'Transaction reconciliation and audit system',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body className={inter.className}>
                <ToastProvider>
                    <AuthProvider>{children}</AuthProvider>
                </ToastProvider>
            </body>
        </html>
    );
}
