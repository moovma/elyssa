import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pre-order Elyssa',
  description: 'Reserve Elyssa, the first Tunisian dev board (ESP32-S3). Choose how many boards you want and tell us the price you would pay.',
  alternates: { canonical: '/preorder' },
};

export default function PreorderLayout({ children }: { children: React.ReactNode }) {
  return children;
}
