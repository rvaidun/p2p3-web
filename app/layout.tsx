import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'P2P3 Poker',
  description: 'Peer-to-Peer Poker Protocol Implementation',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

