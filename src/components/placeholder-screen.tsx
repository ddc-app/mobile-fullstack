import { Link, type Href } from 'expo-router';
import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export type PlaceholderLink = {
  label: string;
  href: Href;
  replace?: boolean;
};

type PlaceholderScreenProps = {
  title: string;
  note?: string;
  links?: PlaceholderLink[];
};

export function PlaceholderScreen({ title, note, links = [] }: PlaceholderScreenProps) {
  return (
    <ThemedView style={styles.container}>
      <ThemedText type="subtitle" style={styles.title}>
        {title}
      </ThemedText>
      {note ? (
        <ThemedText type="small" style={styles.note}>
          {note}
        </ThemedText>
      ) : null}
      {links.map(({ label, href, replace }) => (
        <Link key={label} href={href} replace={replace} style={styles.link}>
          <ThemedText type="linkPrimary">{label} →</ThemedText>
        </Link>
      ))}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 24,
  },
  title: {
    textAlign: 'center',
  },
  note: {
    textAlign: 'center',
    opacity: 0.7,
    marginBottom: 8,
  },
  link: {
    paddingVertical: 4,
  },
});
