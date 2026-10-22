import type { ReactElement } from 'react';
import { SectionList, StyleSheet, Text } from 'react-native';

import { colors, spacing } from '@/theme';

import { OverviewItem } from './OverviewItem';
import type { OverviewSection } from './overviewSections';

type Props = {
  sections: OverviewSection[];
  now: Date;
  /** Shown above the first section, e.g. the loading progress. */
  header?: ReactElement;
  /** Shown when there are no sections, below the header. */
  empty?: ReactElement;
  onSelect: (showId: number) => void;
  /** Pull down to refresh. */
  refreshing: boolean;
  onRefresh: () => void;
};

/**
 * The sections of the episode overview, each with one row per show and day. The
 * states with nothing to list are shown inside the list, so it can be pulled
 * down to refresh then too.
 */
export function OverviewList({
  sections,
  now,
  header,
  empty,
  onSelect,
  refreshing,
  onRefresh,
}: Props) {
  return (
    <SectionList
      sections={sections}
      // A show has at most one row on a day (D-021).
      keyExtractor={(row) => `${row.show.id}-${row.day}`}
      renderItem={({ item }) => (
        <OverviewItem
          row={item}
          now={now}
          onPress={() => onSelect(item.show.id)}
        />
      )}
      renderSectionHeader={({ section }) => (
        <Text accessibilityRole="header" style={styles.sectionTitle}>
          {section.title}
        </Text>
      )}
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      // Lets a centered message fill what the header leaves.
      contentContainerStyle={styles.content}
      refreshing={refreshing}
      onRefresh={onRefresh}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
  },
  // A background, so the rows do not show through if the heading sticks.
  sectionTitle: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.background,
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
});
