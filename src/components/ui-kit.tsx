/**
 * Shared primitives matching the Figma prototype
 * (figma/Review Markdown Formatting/src/app/App.tsx).
 */
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { Palette as C } from '@/constants/design';

// ─── BackHeader ──────────────────────────────────────────────────────────────

export function BackHeader({ title, light }: { title: string; light?: boolean }) {
  const router = useRouter();
  const color = light ? C.white : C.gray900;
  return (
    <View style={[styles.backHeader, !light && styles.backHeaderBorder]}>
      <Pressable
        onPress={() => router.back()}
        style={[styles.backBtn, { backgroundColor: light ? 'rgba(255,255,255,0.2)' : C.gray100 }]}
      >
        <ArrowLeft size={18} color={color} />
      </Pressable>
      {title ? <Text style={[styles.backTitle, { color }]}>{title}</Text> : null}
    </View>
  );
}

// ─── Avatar ──────────────────────────────────────────────────────────────────

export function Av({
  size = 44,
  initials,
  color = C.primary,
}: {
  size?: number;
  initials: string;
  color?: string;
}) {
  return (
    <View
      style={[
        styles.av,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: color },
      ]}
    >
      <Text style={[styles.avText, { fontSize: size * 0.33 }]}>{initials}</Text>
    </View>
  );
}

// ─── Tag ─────────────────────────────────────────────────────────────────────

export function Tag({
  label,
  bg = C.gray100,
  color = C.gray500,
}: {
  label: string;
  bg?: string;
  color?: string;
}) {
  return (
    <View style={[styles.tag, { backgroundColor: bg }]}>
      <Text style={[styles.tagText, { color }]}>{label}</Text>
    </View>
  );
}

// ─── Button ──────────────────────────────────────────────────────────────────

type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

const btnStyles: Record<BtnVariant, { container: ViewStyle; color: string }> = {
  primary: { container: { backgroundColor: C.primary }, color: C.white },
  secondary: {
    container: { backgroundColor: C.white, borderWidth: 1.5, borderColor: C.gray200 },
    color: C.gray700,
  },
  ghost: { container: { backgroundColor: 'transparent' }, color: C.primary },
  danger: { container: { backgroundColor: C.dangerLight }, color: C.danger },
};

export function Btn({
  label,
  onPress,
  variant = 'primary',
  style,
}: {
  label: string;
  onPress?: () => void;
  variant?: BtnVariant;
  style?: StyleProp<ViewStyle>;
}) {
  const v = btnStyles[variant];
  return (
    <Pressable onPress={onPress} style={[styles.btn, v.container, style]}>
      <Text style={[styles.btnText, { color: v.color }]}>{label}</Text>
    </Pressable>
  );
}

// ─── Field ───────────────────────────────────────────────────────────────────

export function FieldLabel({ label }: { label: string }) {
  return <Text style={styles.fieldLabel}>{label.toUpperCase()}</Text>;
}

export function Field({
  label,
  placeholder,
  ...inputProps
}: { label: string; placeholder?: string } & TextInputProps) {
  return (
    <View style={styles.field}>
      <FieldLabel label={label} />
      <TextInput
        placeholder={placeholder ?? label}
        placeholderTextColor={C.gray400}
        style={styles.fieldInput}
        {...inputProps}
      />
    </View>
  );
}

// ─── ProgressBar ─────────────────────────────────────────────────────────────

export function ProgressBar({ pct, color = C.primary }: { pct: number; color?: string }) {
  return (
    <View style={styles.progressTrack}>
      <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  backHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  backHeaderBorder: {
    borderBottomWidth: 1,
    borderBottomColor: C.gray200,
  },
  backBtn: {
    padding: 8,
    borderRadius: 12,
  },
  backTitle: {
    fontWeight: '700',
    fontSize: 16,
  },
  av: {
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  avText: {
    color: C.white,
    fontWeight: '700',
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  tagText: {
    fontSize: 12,
    fontWeight: '600',
  },
  btn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
  },
  btnText: {
    fontWeight: '700',
    fontSize: 14,
  },
  field: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: C.gray500,
    letterSpacing: 1,
  },
  fieldInput: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    fontSize: 14,
    backgroundColor: C.gray100,
    color: C.gray900,
  },
  progressTrack: {
    height: 8,
    borderRadius: 999,
    width: '100%',
    backgroundColor: C.gray200,
    overflow: 'hidden',
  },
  progressFill: {
    height: 8,
    borderRadius: 999,
  },
});
