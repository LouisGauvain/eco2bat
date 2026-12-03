import type { Metadata } from 'next';

import { AdminGate } from '@/components/admin/AdminGate';
import { InsightsBoard } from '@/components/admin/InsightsBoard';

export const metadata: Metadata = {
  title: 'Insights — administration ECO2BAT',
  robots: { index: false, follow: false },
};

export default function InsightsPage() {
  return (
    <AdminGate title="Insights">
      <InsightsBoard />
    </AdminGate>
  );
}
