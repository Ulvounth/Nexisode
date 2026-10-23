import type { Overview, OverviewRow } from '@/domain/overview';
import { t } from '@/i18n';

export interface OverviewSection {
  title: string;
  data: OverviewRow[];
}

/**
 * The sections of the overview in the order they are shown. A section with no
 * rows is left out, rather than shown with a heading and nothing under it.
 */
export function overviewSections(overview: Overview): OverviewSection[] {
  const sections: OverviewSection[] = [
    { title: t('overview.today'), data: overview.today },
    { title: t('overview.upcoming'), data: overview.upcoming },
    { title: t('overview.recent'), data: overview.recent },
  ];
  return sections.filter((section) => section.data.length > 0);
}
