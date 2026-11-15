import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ZEUS — Enterprise Operations & Intelligence Platform',
  description: 'Enterprise operations suite for strategic projects, workforce governance, credentials vault, and corporate intelligence.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#0B0F17] text-slate-100 min-h-screen selection:bg-indigo-500 selection:text-white flex flex-col font-sans bg-grid-pattern antialiased">
        {children}
      </body>
    </html>
  );
}

