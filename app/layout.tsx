import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Toaster } from '@/components/ui/sonner';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'GCC Circ Board - Cricket Management System',
  description: 'Complete cricket match management and scoring system',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body className={inter.className + " bg-green-50 min-h-screen antialiased"}>
        <div className="flex flex-col min-h-screen">
          <main className="flex-1 w-full">{children}</main>
          <Toaster />
        </div>
      </body>
    </html>
  );
}