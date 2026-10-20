import type { Overview, OverviewRow } from '@/domain/overview';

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
    { title: 'I dag', data: overview.today },
    { title: 'Neste 7 dager', data: overview.upcoming },
    { title: 'Nylig publisert', data: overview.recent },
  ];
  return sections.filter((section) => section.data.length > 0);
}
