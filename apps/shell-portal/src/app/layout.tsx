import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Ecosystem ERP - Shell Portal',
  description: 'Enterprise Resource Planning Shell Portal',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
