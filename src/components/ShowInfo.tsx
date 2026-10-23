import type { ReactNode } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import type { Show } from '@/domain/show';
import { t } from '@/i18n';
import { spacing, type Colors } from '@/theme';
import { useThemedStyles } from '@/useTheme';

import { formatDate } from './formatDate';
import { showStatusLabel } from './showStatusLabel';
import { TvmazeCredit } from './TvmazeCredit';

type Props = {
  show: Show;
  /** Shown between the facts and the summary: the follow button and the next airing. */
  children?: ReactNode;
};

export function ShowInfo({ show, children }: Props) {
  const styles = useThemedStyles(createStyles);
  const facts = [
    showStatusLabel(show.status),
    show.premiered
      ? t('show.premiered', { date: formatDate(show.premiered) })
      : null,
    show.ended ? t('show.ended', { date: formatDate(show.ended) }) : null,
    show.originalPlatform
      ? t('show.original-platform', { platform: show.originalPlatform.name })
      : null,
    show.genres.length > 0 ? show.genres.join(', ') : null,
  ].filter((fact): fact is string => fact !== null);

  return (
    <View style={styles.container}>
      <View style={styles.top}>
        {show.imageUrl ? (
          <Image source={{ uri: show.imageUrl }} style={styles.poster} />
        ) : (
          <View style={styles.poster} />
        )}
        <View style={styles.texts}>
          <Text accessibilityRole="header" style={styles.name}>
            {show.name}
          </Text>
          {/* Index keys are safe: the list is rebuilt from props and never reordered,
              and the texts are not guaranteed to be unique. */}
          {facts.map((fact, index) => (
            <Text key={index} style={styles.fact}>
              {fact}
            </Text>
          ))}
        </View>
      </View>
      {children}
      {show.summary ? <Text style={styles.summary}>{show.summary}</Text> : null}
      <TvmazeCredit url={show.tvmazeUrl} />
    </View>
  );
}

function createStyles(colors: Colors) {
  return StyleSheet.create({
    container: {
      gap: spacing.md,
      padding: spacing.md,
    },
    top: {
      flexDirection: 'row',
      gap: spacing.md,
    },
    // Also the placeholder when a show has no image.
    poster: {
      width: 105,
      height: 150,
      borderRadius: 4,
      backgroundColor: colors.line,
    },
    texts: {
      flex: 1,
      gap: 4,
    },
    name: {
      color: colors.text,
      fontSize: 20,
      fontWeight: '700',
    },
    fact: {
      color: colors.muted,
    },
    summary: {
      color: colors.text,
      lineHeight: 22,
    },
  });
}
