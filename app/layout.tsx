import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'InstaTrend Meme Agent',
  description: 'Agent that hunts Instagram viral trends and generates fresh memes in seconds.',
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
