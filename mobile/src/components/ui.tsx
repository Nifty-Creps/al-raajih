import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import { forwardRef, useState, type ComponentProps, type ReactNode } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { fonts, radius, space, tones, type Tone } from "@/theme";
import { ToneProvider, useColors, useTone } from "./theme";

export type IconName = ComponentProps<typeof Feather>["name"];

export function Icon({ name, size = 18, color, style }: { name: IconName; size?: number; color?: string; style?: StyleProp<TextStyle> }) {
  const c = useColors();
  return <Feather name={name} size={size} color={color ?? c.text} style={style} />;
}

export function tap() {
  if (Platform.OS !== "web") void Haptics.selectionAsync();
}

/* ------------------------------------------------------------------ Text */

type Variant = "hero" | "display" | "title" | "heading" | "body" | "bodyStrong" | "small" | "kicker" | "arabic" | "number";

const variantStyle: Record<Variant, TextStyle> = {
  hero: { fontFamily: fonts.display, fontSize: 46, lineHeight: 50, letterSpacing: -1 },
  display: { fontFamily: fonts.display, fontSize: 34, lineHeight: 39, letterSpacing: -0.6 },
  title: { fontFamily: fonts.display, fontSize: 25, lineHeight: 30, letterSpacing: -0.3 },
  heading: { fontFamily: fonts.bodyBold, fontSize: 17, lineHeight: 23 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24 },
  bodyStrong: { fontFamily: fonts.bodyMedium, fontSize: 16, lineHeight: 23 },
  small: { fontFamily: fonts.body, fontSize: 13.5, lineHeight: 19 },
  kicker: { fontFamily: fonts.mono, fontSize: 10, lineHeight: 15, letterSpacing: 1.4, textTransform: "uppercase" },
  arabic: { fontFamily: fonts.arabic, fontSize: 22, lineHeight: 34, writingDirection: "rtl" },
  number: { fontFamily: fonts.display, fontSize: 56, lineHeight: 60, letterSpacing: -1.5 },
};

export function Txt({
  variant = "body",
  color,
  muted,
  faint,
  accent,
  italic,
  center,
  style,
  ...rest
}: TextProps & { variant?: Variant; color?: string; muted?: boolean; faint?: boolean; accent?: boolean; italic?: boolean; center?: boolean }) {
  const c = useColors();
  const tint = color ?? (accent ? c.accent : muted ? c.muted : faint ? c.faint : c.text);
  return (
    <Text
      {...rest}
      style={[
        variantStyle[variant],
        { color: tint },
        italic && { fontFamily: fonts.displayItalic },
        center && { textAlign: "center" },
        style,
      ]}
    />
  );
}

/** Playfair headline with an italic, accent-coloured tail: "Your learning <em>space.</em>" */
export function Headline({ lead, em, variant = "display", center, emColor }: { lead: string; em?: string; variant?: Variant; center?: boolean; emColor?: string }) {
  const c = useColors();
  return (
    <Txt variant={variant} center={center}>
      {lead}
      {em ? (
        <Text style={{ fontFamily: fonts.displayItalic, color: emColor ?? c.accent }}>{lead.endsWith("\n") || !lead ? "" : " "}{em}</Text>
      ) : null}
    </Txt>
  );
}

export function Kicker({ index, children, color, style }: { index?: string; children: ReactNode; color?: string; style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  return (
    <View style={[{ flexDirection: "row", alignItems: "center", gap: 8 }, style]}>
      {index ? <Txt variant="kicker" color={color ?? c.accent}>{index}</Txt> : null}
      {index ? <View style={{ width: 18, height: StyleSheet.hairlineWidth, backgroundColor: color ?? c.accent }} /> : null}
      <Txt variant="kicker" color={color ?? c.muted}>{children}</Txt>
    </View>
  );
}

/* ------------------------------------------------------------------ Layout */

export function Screen({
  children,
  tone,
  scroll = true,
  padded = true,
  header,
  refreshing,
  onRefresh,
  contentStyle,
  edges = ["top"],
  footer,
}: {
  children: ReactNode;
  tone?: Tone;
  scroll?: boolean;
  padded?: boolean;
  header?: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
  contentStyle?: StyleProp<ViewStyle>;
  edges?: ("top" | "bottom")[];
  footer?: ReactNode;
}) {
  const inherited = useTone();
  const t = tone ?? inherited;
  const c = tones[t];
  const insets = useSafeAreaInsets();
  const top = edges.includes("top") ? insets.top : 0;
  const bottom = edges.includes("bottom") ? insets.bottom : 0;
  const pad = padded ? { paddingHorizontal: space.xl } : null;
  return (
    <ToneProvider tone={t}>
      <StatusBar style={c.statusBar} />
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: c.bg }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={{ paddingTop: top, backgroundColor: c.bg }}>{header}</View>
        {scroll ? (
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={[pad, { paddingBottom: bottom + space.xxxl }, contentStyle]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            refreshControl={
              onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={c.muted} /> : undefined
            }
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[{ flex: 1 }, pad, contentStyle]}>{children}</View>
        )}
        {footer ? <View style={{ paddingBottom: bottom, backgroundColor: c.bg }}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </ToneProvider>
  );
}

export function TopBar({
  title,
  onBack,
  back = true,
  right,
  transparent,
}: {
  title?: string;
  onBack?: () => void;
  back?: boolean;
  right?: ReactNode;
  transparent?: boolean;
}) {
  const c = useColors();
  const goBack = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace("/")));
  return (
    <View
      style={{
        height: 52,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: space.md,
        borderBottomWidth: transparent ? 0 : StyleSheet.hairlineWidth,
        borderBottomColor: c.line,
      }}
    >
      <View style={{ width: 44 }}>
        {back ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Go back" hitSlop={10} onPress={goBack} style={styles.iconButton}>
            <Icon name="chevron-left" size={24} />
          </Pressable>
        ) : null}
      </View>
      <View style={{ flex: 1, alignItems: "center" }}>
        {title ? <Txt variant="kicker" muted numberOfLines={1}>{title}</Txt> : null}
      </View>
      <View style={{ minWidth: 44, alignItems: "flex-end" }}>{right}</View>
    </View>
  );
}

export function Gap({ size = space.lg }: { size?: number }) {
  return <View style={{ height: size }} />;
}

export function Rule({ style }: { style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  return <View style={[{ height: StyleSheet.hairlineWidth, backgroundColor: c.line }, style]} />;
}

export function Card({ children, style, onPress, raised, accessibilityLabel }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; raised?: boolean; accessibilityLabel?: string }) {
  const c = useColors();
  const base: ViewStyle = {
    backgroundColor: raised ? c.raised : c.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: c.line,
    padding: space.lg,
  };
  if (!onPress) return <View style={[base, style]}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [base, style, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  );
}

/* ------------------------------------------------------------------ Controls */

type ButtonKind = "primary" | "secondary" | "ghost" | "danger";

export function Button({
  label,
  onPress,
  kind = "primary",
  icon,
  iconRight,
  loading,
  disabled,
  style,
  compact,
  color,
  textColor,
}: {
  label: string;
  onPress: () => void;
  kind?: ButtonKind;
  icon?: IconName;
  iconRight?: IconName;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
  color?: string;
  textColor?: string;
}) {
  const c = useColors();
  const accent = color ?? c.accent;
  const bg = kind === "primary" ? (color ?? c.text) : kind === "danger" ? "transparent" : "transparent";
  const fg = textColor ?? (kind === "primary" ? c.bg : kind === "danger" ? c.danger : kind === "secondary" ? c.text : accent);
  const border = kind === "secondary" ? c.lineStrong : kind === "danger" ? c.danger : "transparent";
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      disabled={inactive}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [
        {
          minHeight: compact ? 40 : 52,
          paddingHorizontal: kind === "ghost" ? 0 : compact ? space.lg : space.xl,
          borderRadius: radius.pill,
          backgroundColor: bg,
          borderWidth: kind === "secondary" || kind === "danger" ? 1 : 0,
          borderColor: border,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: kind === "ghost" ? "flex-start" : "center",
          gap: 10,
          opacity: inactive ? 0.5 : 1,
        },
        pressed && styles.pressed,
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={fg} size="small" /> : icon ? <Feather name={icon} size={17} color={fg} /> : null}
      <Text style={{ fontFamily: fonts.bodyBold, fontSize: compact ? 14.5 : 16, color: fg }}>{label}</Text>
      {iconRight && !loading ? <Feather name={iconRight} size={17} color={fg} /> : null}
    </Pressable>
  );
}

export function IconButton({ name, onPress, label, size = 20, badge, color }: { name: IconName; onPress: () => void; label: string; size?: number; badge?: number; color?: string }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [styles.iconButton, { backgroundColor: c.surface, borderColor: c.line }, pressed && styles.pressed]}
    >
      <Feather name={name} size={size} color={color ?? c.text} />
      {badge ? (
        <View style={[styles.badge, { backgroundColor: c.accent }]}>
          <Text style={{ fontFamily: fonts.bodyBold, fontSize: 10, color: c.onAccent }}>{badge > 9 ? "9+" : badge}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

export const Field = forwardRef<React.ComponentRef<typeof TextInput>, TextInputProps & { label: string; error?: string; hint?: string; secure?: boolean }>(
  function Field({ label, error, hint, secure, style, multiline, ...rest }, ref) {
    const c = useColors();
    const [focused, setFocused] = useState(false);
    const [hidden, setHidden] = useState(true);
    return (
      <View style={{ gap: 8 }}>
        <Txt variant="kicker" muted>{label}</Txt>
        <View
          style={{
            flexDirection: "row",
            alignItems: multiline ? "flex-start" : "center",
            borderRadius: radius.md,
            borderWidth: 1,
            borderColor: error ? c.danger : focused ? c.accent : c.line,
            backgroundColor: c.surface,
          }}
        >
          <TextInput
            ref={ref}
            placeholderTextColor={c.faint}
            secureTextEntry={secure && hidden}
            multiline={multiline}
            onFocus={(e) => {
              setFocused(true);
              rest.onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              rest.onBlur?.(e);
            }}
            style={[
              {
                flex: 1,
                minHeight: multiline ? 120 : 52,
                paddingHorizontal: space.lg,
                paddingVertical: multiline ? space.md : 0,
                color: c.text,
                fontFamily: fonts.body,
                fontSize: 16,
                textAlignVertical: multiline ? "top" : "center",
              },
              style,
            ]}
            {...rest}
          />
          {secure ? (
            <Pressable accessibilityRole="button" accessibilityLabel={hidden ? "Show password" : "Hide password"} onPress={() => setHidden((v) => !v)} style={{ padding: space.md }}>
              <Feather name={hidden ? "eye" : "eye-off"} size={18} color={c.muted} />
            </Pressable>
          ) : null}
        </View>
        {error ? <Txt variant="small" color={c.danger}>{error}</Txt> : hint ? <Txt variant="small" faint>{hint}</Txt> : null}
      </View>
    );
  },
);

export function Segmented<T extends string>({ options, value, onChange, scroll = true }: { options: { value: T; label: string; badge?: number }[]; value: T; onChange: (value: T) => void; scroll?: boolean }) {
  const c = useColors();
  const content = options.map((option) => {
    const active = option.value === value;
    return (
      <Pressable
        key={option.value}
        accessibilityRole="tab"
        accessibilityState={{ selected: active }}
        onPress={() => {
          tap();
          onChange(option.value);
        }}
        style={{
          paddingHorizontal: space.lg,
          height: 38,
          borderRadius: radius.pill,
          backgroundColor: active ? c.text : "transparent",
          borderWidth: 1,
          borderColor: active ? c.text : c.line,
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "row",
          gap: 6,
          flexGrow: scroll ? 0 : 1,
        }}
      >
        <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 14, color: active ? c.bg : c.muted }}>{option.label}</Text>
        {option.badge ? (
          <View style={[styles.inlineBadge, { backgroundColor: active ? c.bg : c.accent }]}>
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: 10, color: active ? c.text : c.onAccent }}>{option.badge}</Text>
          </View>
        ) : null}
      </Pressable>
    );
  });
  if (!scroll) return <View style={{ flexDirection: "row", gap: 8 }}>{content}</View>;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: space.xl }} style={{ marginHorizontal: -space.xl, flexGrow: 0 }}>
      {content}
    </ScrollView>
  );
}

export function Chip({ label, tone = "neutral", icon }: { label: string; tone?: "neutral" | "accent" | "success" | "danger"; icon?: IconName }) {
  const c = useColors();
  const color = tone === "accent" ? c.accent : tone === "success" ? c.success : tone === "danger" ? c.danger : c.muted;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 5, borderWidth: 1, borderColor: color, borderRadius: radius.pill, paddingHorizontal: 9, paddingVertical: 3, alignSelf: "flex-start" }}>
      {icon ? <Feather name={icon} size={11} color={color} /> : null}
      <Text style={{ fontFamily: fonts.mono, fontSize: 9.5, letterSpacing: 1, color, textTransform: "uppercase" }}>{label}</Text>
    </View>
  );
}

export function Avatar({ name, size = 40, color }: { name: string; size?: number; color?: string }) {
  const c = useColors();
  const letters = (name ?? "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: c.raised, borderWidth: 1, borderColor: c.line, alignItems: "center", justifyContent: "center" }}>
      <Text style={{ fontFamily: fonts.display, fontSize: size * 0.38, color: color ?? c.accent }}>{letters || "·"}</Text>
    </View>
  );
}

export function CheckRow({ checked, onToggle, label, description }: { checked: boolean; onToggle: () => void; label: string; description?: string }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={() => {
        tap();
        onToggle();
      }}
      style={{ flexDirection: "row", gap: space.md, alignItems: "flex-start", paddingVertical: space.sm }}
    >
      <View style={{ width: 24, height: 24, borderRadius: 7, borderWidth: 1.5, borderColor: checked ? c.accent : c.lineStrong, backgroundColor: checked ? c.accent : "transparent", alignItems: "center", justifyContent: "center", marginTop: 1 }}>
        {checked ? <Feather name="check" size={15} color={c.onAccent} /> : null}
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Txt variant="bodyStrong">{label}</Txt>
        {description ? <Txt variant="small" muted>{description}</Txt> : null}
      </View>
    </Pressable>
  );
}

export function OptionList<T extends string>({ options, value, onChange }: { options: { value: T; label: string; description?: string }[]; value: T | null; onChange: (value: T) => void }) {
  const c = useColors();
  return (
    <View style={{ borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: c.line, overflow: "hidden" }}>
      {options.map((option, index) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            onPress={() => {
              tap();
              onChange(option.value);
            }}
            style={({ pressed }) => [
              { flexDirection: "row", alignItems: "center", padding: space.lg, gap: space.md, backgroundColor: active ? c.raised : c.surface, borderTopWidth: index ? StyleSheet.hairlineWidth : 0, borderTopColor: c.line },
              pressed && { opacity: 0.8 },
            ]}
          >
            <View style={{ flex: 1, gap: 2 }}>
              <Txt variant="bodyStrong">{option.label}</Txt>
              {option.description ? <Txt variant="small" muted>{option.description}</Txt> : null}
            </View>
            <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: active ? c.accent : c.lineStrong, alignItems: "center", justifyContent: "center" }}>
              {active ? <View style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: c.accent }} /> : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

/* ------------------------------------------------------------------ States */

export function Loading({ label = "Loading…" }: { label?: string }) {
  const c = useColors();
  return (
    <View style={{ paddingVertical: space.xxxl, alignItems: "center", gap: space.md }}>
      <ActivityIndicator color={c.muted} />
      <Txt variant="small" muted>{label}</Txt>
    </View>
  );
}

export function EmptyState({ icon = "feather", title, copy, action }: { icon?: IconName; title: string; copy?: string; action?: ReactNode }) {
  const c = useColors();
  return (
    <View style={{ paddingVertical: space.xxl, paddingHorizontal: space.lg, alignItems: "center", gap: space.md, borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: c.line, borderStyle: "dashed" }}>
      <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: c.surface, alignItems: "center", justifyContent: "center" }}>
        <Feather name={icon} size={20} color={c.accent} />
      </View>
      <Txt variant="heading" center>{title}</Txt>
      {copy ? <Txt variant="small" muted center>{copy}</Txt> : null}
      {action}
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const c = useColors();
  return (
    <View accessibilityRole="alert" style={{ padding: space.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: c.danger, gap: space.md }}>
      <View style={{ flexDirection: "row", gap: space.sm, alignItems: "center" }}>
        <Feather name="alert-circle" size={16} color={c.danger} />
        <Txt variant="bodyStrong" color={c.danger}>Something didn’t load</Txt>
      </View>
      <Txt variant="small" muted>{message}</Txt>
      {onRetry ? <Button label="Try again" kind="secondary" compact onPress={onRetry} style={{ alignSelf: "flex-start" }} /> : null}
    </View>
  );
}

export function Notice({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "success" | "danger" }) {
  const c = useColors();
  const color = tone === "success" ? c.success : tone === "danger" ? c.danger : c.accent;
  return (
    <View accessibilityRole={tone === "danger" ? "alert" : undefined} style={{ flexDirection: "row", gap: space.md, padding: space.md, borderRadius: radius.md, borderLeftWidth: 3, borderLeftColor: color, backgroundColor: c.surface }}>
      <Txt variant="small" style={{ flex: 1 }}>{children}</Txt>
    </View>
  );
}

/* ------------------------------------------------------------------ Sheet */

export function Sheet({ visible, onClose, title, kicker, children, footer }: { visible: boolean; onClose: () => void; title: string; kicker?: string; children: ReactNode; footer?: ReactNode }) {
  const tone = useTone();
  const c = tones[tone];
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose} transparent={Platform.OS === "web"}>
      <ToneProvider tone={tone}>
        <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.bg }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <View style={{ paddingTop: Platform.OS === "android" ? insets.top : 0 }}>
            <View style={{ alignItems: "center", paddingTop: 8 }}>
              <View style={{ width: 38, height: 4, borderRadius: 2, backgroundColor: c.lineStrong }} />
            </View>
            <View style={{ flexDirection: "row", alignItems: "flex-start", paddingHorizontal: space.xl, paddingTop: space.lg, paddingBottom: space.md, gap: space.md }}>
              <View style={{ flex: 1, gap: 4 }}>
                {kicker ? <Txt variant="kicker" accent>{kicker}</Txt> : null}
                <Txt variant="title">{title}</Txt>
              </View>
              <IconButton name="x" label="Close" onPress={onClose} />
            </View>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: space.xl, paddingTop: space.sm, gap: space.lg, paddingBottom: space.xxxl }}>
            {children}
          </ScrollView>
          {footer ? <View style={{ paddingHorizontal: space.xl, paddingTop: space.md, paddingBottom: insets.bottom + space.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line }}>{footer}</View> : null}
        </KeyboardAvoidingView>
      </ToneProvider>
    </Modal>
  );
}

export function SectionTitle({ index, kicker, title, em, action }: { index?: string; kicker: string; title?: string; em?: string; action?: ReactNode }) {
  return (
    <View style={{ gap: space.sm }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Kicker index={index}>{kicker}</Kicker>
        {action}
      </View>
      {title ? <Headline lead={title} em={em} variant="title" /> : null}
    </View>
  );
}

export const styles = StyleSheet.create({
  pressed: { opacity: 0.82, transform: [{ scale: 0.985 }] },
  iconButton: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", borderWidth: StyleSheet.hairlineWidth, borderColor: "transparent" },
  badge: { position: "absolute", top: -2, right: -2, minWidth: 17, height: 17, borderRadius: 9, alignItems: "center", justifyContent: "center", paddingHorizontal: 3 },
  inlineBadge: { minWidth: 18, height: 18, borderRadius: 9, alignItems: "center", justifyContent: "center", paddingHorizontal: 4 },
});
