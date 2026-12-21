import { Feather } from "@/components/icon";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import { forwardRef, useEffect, useState, type ComponentProps, type ReactNode } from "react";
import {
  ActivityIndicator,
  Dimensions,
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
  type PressableProps,
  type StyleProp,
  type TextInputProps,
  useWindowDimensions,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { fonts, radius, space, TAB_BAR_SPACE, type Tone } from "@/theme";
import { ToneProvider, useColors, useTone } from "./theme";
import { arabicStyle, tr, trChildren, useLang } from "@/lib/i18n";

export type IconName = ComponentProps<typeof Feather>["name"];

export function Icon({ name, size = 18, color, style }: { name: IconName; size?: number; color?: string; style?: StyleProp<TextStyle> }) {
  const c = useColors();
  return <Feather name={name} size={size} color={color ?? c.text} style={style} />;
}

export function tap() {
  if (Platform.OS !== "web") void Haptics.selectionAsync();
}

export function success() {
  if (Platform.OS !== "web") void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
}

/* ------------------------------------------------------------------ Motion */

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Pressable with a soft spring "give" and a selection haptic. The building block for every tappable surface. */
export function Tappable({
  children,
  style,
  onPress,
  scaleTo = 0.97,
  haptic = true,
  ...rest
}: Omit<PressableProps, "style" | "children"> & { children: ReactNode; style?: StyleProp<ViewStyle>; scaleTo?: number; haptic?: boolean }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <AnimatedPressable
      accessibilityRole="button"
      {...rest}
      onPressIn={(e) => {
        scale.value = withSpring(scaleTo, { damping: 18, stiffness: 420 });
        rest.onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.value = withSpring(1, { damping: 14, stiffness: 300 });
        rest.onPressOut?.(e);
      }}
      onPress={(e) => {
        if (haptic) tap();
        onPress?.(e);
      }}
      style={[style, animated]}
    >
      {children}
    </AnimatedPressable>
  );
}

/* ------------------------------------------------------------------ Text */

type Variant = "hero" | "display" | "title" | "heading" | "body" | "bodyStrong" | "small" | "kicker" | "caption" | "arabic" | "quran" | "number";

const variantStyle: Record<Variant, TextStyle> = {
  hero: { fontFamily: fonts.display, fontSize: 42, lineHeight: 47, letterSpacing: -0.8 },
  display: { fontFamily: fonts.display, fontSize: 32, lineHeight: 37, letterSpacing: -0.5 },
  title: { fontFamily: fonts.display, fontSize: 23, lineHeight: 28, letterSpacing: -0.2 },
  heading: { fontFamily: fonts.bodyBold, fontSize: 17, lineHeight: 22, letterSpacing: -0.1 },
  body: { fontFamily: fonts.body, fontSize: 15.5, lineHeight: 23 },
  bodyStrong: { fontFamily: fonts.bodyMedium, fontSize: 15.5, lineHeight: 21 },
  small: { fontFamily: fonts.body, fontSize: 13.5, lineHeight: 19 },
  kicker: { fontFamily: fonts.bodyBold, fontSize: 11, lineHeight: 15, letterSpacing: 1.2, textTransform: "uppercase" },
  caption: { fontFamily: fonts.bodyMedium, fontSize: 12, lineHeight: 16 },
  arabic: { fontFamily: fonts.arabic, fontSize: 22, lineHeight: 38, writingDirection: "rtl" },
  quran: { fontFamily: fonts.quran, fontSize: 28, lineHeight: 58, writingDirection: "rtl", textAlign: "center" },
  number: { fontFamily: fonts.display, fontSize: 48, lineHeight: 52, letterSpacing: -1.2 },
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
  const { lang } = useLang();
  const tint = color ?? (accent ? c.accent : muted ? c.muted : faint ? c.faint : c.text);
  const base = [variantStyle[variant], { color: tint }, italic && { fontFamily: fonts.displayItalic }, center && { textAlign: "center" as const }, style];
  return (
    <Text
      {...rest}
      accessibilityLabel={rest.accessibilityLabel ? tr(rest.accessibilityLabel, lang) : undefined}
      style={arabicStyle(base, lang)}
    >
      {trChildren(rest.children, lang)}
    </Text>
  );
}

/** Plain Text that follows the app language (translation, Arabic faces, no letter-spacing). */
export function TText({ style, children, ...rest }: TextProps) {
  const { lang } = useLang();
  return (
    <Text {...rest} style={arabicStyle(style, lang)}>
      {trChildren(children, lang)}
    </Text>
  );
}

/** Playfair headline with an italic gold tail: "Your learning <em>space.</em>" */
export function Headline({ lead, em, variant = "display", center, emColor }: { lead: string; em?: string; variant?: Variant; center?: boolean; emColor?: string }) {
  const c = useColors();
  const { lang } = useLang();
  if (lang === "ar" && em) {
    // Arabic word order differs, so a split headline is translated as one phrase: "lead|em".
    const whole = tr(`${lead.replace(/\s+$/, "")} ${em}`.replace(/\s+/g, " ").trim(), lang);
    const [l, e] = whole.split("|");
    if (e !== undefined) {
      return (
        <Txt variant={variant} center={center}>
          {l}
          <TText style={{ fontFamily: fonts.displayItalic, color: emColor ?? c.accent }}>{" "}{e}</TText>
        </Txt>
      );
    }
  }
  return (
    <Txt variant={variant} center={center}>
      {lead}
      {em ? <TText style={{ fontFamily: fonts.displayItalic, color: emColor ?? c.accent }}>{lead.endsWith("\n") || !lead ? "" : " "}{em}</TText> : null}
    </Txt>
  );
}

export function Kicker({ index, children, color, style }: { index?: string; children: ReactNode; color?: string; style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  return (
    <View style={[{ flexDirection: "row", alignItems: "center", gap: 8 }, style]}>
      {index ? <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: color ?? c.accent }} /> : null}
      <Txt variant="kicker" color={color ?? c.muted}>{children}</Txt>
    </View>
  );
}

/* ------------------------------------------------------------------ Layout */

const orbImage = require("../../assets/images/orb.png");

function AmbientOrb({ color, size, x, y, dx, dy, duration, opacity }: { color: string; size: number; x: number; y: number; dx: number; dy: number; duration: number; opacity: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    if (Platform.OS === "web") return; // keep the light still in browsers so scrolling stays smooth
    t.value = withRepeat(withTiming(1, { duration, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [t, duration]);
  const drift = useAnimatedStyle(() => ({ transform: [{ translateX: t.value * dx }, { translateY: t.value * dy }, { scale: 1 + t.value * 0.08 }] }));
  return (
    <Animated.View pointerEvents="none" style={[{ position: "absolute", left: x, top: y, width: size, height: size, opacity }, drift]}>
      <Image source={orbImage} tintColor={color} style={{ width: size, height: size }} contentFit="contain" />
    </Animated.View>
  );
}

/** Fixed backdrop: the plain charcoal or pale grey of the original site, no drifting light. */
export function Ambient() {
  const c = useColors();
  return <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: c.bg }]} />;
}

/** No frosted glass anywhere: jef prefers the original site's solid, flat panels. */
const canBlur = false;

/**
 * Frosted-glass surface. Blurs whatever is behind it (iOS and web), then lays a translucent
 * fill, a hairline rim and a light sheen on top. Android gets the same look without the blur.
 */
export function Glass({
  children,
  style,
  intensity = 24,
  fill,
  rim,
  sheen = true,
}: {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  intensity?: number;
  fill?: string;
  rim?: string;
  sheen?: boolean;
}) {
  const c = useColors();
  return (
    <View style={[{ overflow: "hidden", borderWidth: 1, borderColor: rim ?? c.line, backgroundColor: canBlur ? undefined : c.glassFallback }, style]}>
      {canBlur ? <BlurView tint={c.blur} intensity={intensity} style={StyleSheet.absoluteFill} /> : null}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: fill ?? c.surface }]} />
      {sheen ? <LinearGradient pointerEvents="none" colors={[c.sheen, "rgba(255,255,255,0)"]} style={[StyleSheet.absoluteFill, { height: 70 }]} /> : null}
      {children}
    </View>
  );
}

/** Small diamond marker (replaces the old eight-pointed star). */
export function Khatam({ size = 14, color, filled }: { size?: number; color?: string; filled?: boolean }) {
  const c = useColors();
  const tint = color ?? c.accent;
  const d = size * 0.58;
  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <View style={{ width: d, height: d, borderWidth: filled ? 0 : 1.2, borderColor: tint, backgroundColor: filled ? tint : "transparent", borderRadius: size * 0.06, transform: [{ rotate: "45deg" }] }} />
    </View>
  );
}

/** Full-width frosted bar for sticky headers, chat headers and composers. */
export function GlassBar({ children, style, edge = "bottom" }: { children?: ReactNode; style?: StyleProp<ViewStyle>; edge?: "top" | "bottom" | "none" }) {
  const c = useColors();
  const border: ViewStyle = edge === "bottom" ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.lineStrong } : edge === "top" ? { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.lineStrong } : {};
  return (
    <View style={[{ overflow: "hidden", backgroundColor: canBlur ? c.bar : c.barFallback }, border, style]}>
      {canBlur ? <BlurView tint={c.blur} intensity={40} style={StyleSheet.absoluteFill} /> : null}
      {children}
    </View>
  );
}

/** Ornamental divider: rule · star · rule. */
export function Ornament({ color, style }: { color?: string; style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  const tint = color ?? c.accent;
  return (
    <View style={[{ flexDirection: "row", alignItems: "center", gap: 10, justifyContent: "center" }, style]}>
      <LinearGradient colors={["transparent", `${tint}88`]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ height: 1, flex: 1, maxWidth: 90 }} />
      <Khatam size={12} color={tint} />
      <LinearGradient colors={[`${tint}88`, "transparent"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ height: 1, flex: 1, maxWidth: 90 }} />
    </View>
  );
}

/** Kept for callers; the flat look has no top glow. */
export function Glow(_: { color?: string; height?: number }) {
  return null;
}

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
  tabs,
  glow,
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
  /** The screen sits above the floating tab bar. */
  tabs?: boolean;
  /** Draw the gold top light (or a course colour). */
  glow?: boolean | string;
}) {
  const inherited = useTone();
  const t = tone ?? inherited;
  const c = useColors();
  const insets = useSafeAreaInsets();
  const top = edges.includes("top") ? insets.top : 0;
  const bottom = tabs ? TAB_BAR_SPACE + insets.bottom * 0.5 : (edges.includes("bottom") ? insets.bottom : 0) + space.xxxl;
  const pad = padded ? { paddingHorizontal: space.xl } : null;
  return (
    <ToneProvider tone={t}>
      <StatusBar style={c.statusBar} />
      <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.bg }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <Ambient />
        {glow ? <Glow color={typeof glow === "string" ? glow : undefined} /> : null}
        <View style={{ paddingTop: top }}>{header}</View>
        {scroll ? (
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={[pad, { paddingBottom: bottom }, contentStyle]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={c.accent} /> : undefined}
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[{ flex: 1 }, pad, contentStyle]}>{children}</View>
        )}
        {footer ? (
          <Glass intensity={40} fill={c.bar} sheen={false} style={{ paddingBottom: insets.bottom, borderWidth: 0, borderTopWidth: StyleSheet.hairlineWidth }}>
            {footer}
          </Glass>
        ) : null}
      </KeyboardAvoidingView>
    </ToneProvider>
  );
}

export function TopBar({
  title,
  subtitle,
  onBack,
  back = true,
  right,
  transparent,
  backIcon = "chevron-left",
}: {
  title?: string;
  subtitle?: string;
  onBack?: () => void;
  back?: boolean;
  right?: ReactNode;
  transparent?: boolean;
  backIcon?: IconName;
}) {
  const c = useColors();
  const goBack = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace("/")));
  return (
    <View
      style={{
        height: 56,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: space.lg,
        gap: space.sm,
        borderBottomWidth: transparent ? 0 : StyleSheet.hairlineWidth,
        borderBottomColor: c.line,
      }}
    >
      <View style={{ width: 40 }}>{back ? <IconButton name={backIcon} size={20} label="Go back" onPress={goBack} /> : null}</View>
      <View style={{ flex: 1, alignItems: "center" }}>
        {title ? <Txt variant="heading" numberOfLines={1} style={{ fontSize: 15.5 }}>{title}</Txt> : null}
        {subtitle ? <Txt variant="caption" faint numberOfLines={1}>{subtitle}</Txt> : null}
      </View>
      <View style={{ minWidth: 40, alignItems: "flex-end" }}>{right}</View>
    </View>
  );
}

/** Large left-aligned page title used at the top of tab screens. */
export function PageHeader({ eyebrow, title, em, copy, right }: { eyebrow?: string; title: string; em?: string; copy?: string; right?: ReactNode }) {
  return (
    <View style={{ paddingTop: space.lg, gap: space.sm }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 40 }}>
        {eyebrow ? <Txt variant="kicker" accent>{eyebrow}</Txt> : <View />}
        {right}
      </View>
      <Headline lead={title} em={em} variant="display" />
      {copy ? <Txt muted>{copy}</Txt> : null}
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

/** Glass surface: raised fill, hairline border and a faint top sheen. */
export function Card({
  children,
  style,
  onPress,
  raised,
  accessibilityLabel,
  padded = true,
  highlight,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  raised?: boolean;
  accessibilityLabel?: string;
  padded?: boolean;
  /** Border colour for an emphasised card. */
  highlight?: string;
}) {
  const c = useColors();
  const inner = (
    <Glass fill={raised ? c.raised : c.surface} rim={highlight} style={[{ borderRadius: radius.lg, padding: padded ? space.lg : 0 }, style]}>
      {children}
    </Glass>
  );
  if (!onPress) return inner;
  return (
    <Tappable accessibilityLabel={accessibilityLabel} onPress={onPress} scaleTo={0.985}>
      {inner}
    </Tappable>
  );
}

/** Rounded square icon tile, tinted with an accent colour. */
export function IconTile({ name, color, size = 42, filled }: { name: IconName; color?: string; size?: number; filled?: boolean }) {
  const c = useColors();
  const tint = color ?? c.accent;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.32,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: filled ? tint : `${tint}22`,
        borderWidth: filled ? 0 : 1,
        borderColor: `${tint}33`,
      }}
    >
      <Feather name={name} size={size * 0.43} color={filled ? c.onAccent : tint} />
    </View>
  );
}

/** Grouped list container, iOS-settings style. */
export function ListGroup({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <Glass style={[{ borderRadius: radius.lg }, style]}>{children}</Glass>;
}

export function ListRow({
  icon,
  iconColor,
  leading,
  title,
  subtitle,
  trailing,
  onPress,
  first,
  chevron = true,
  accessibilityLabel,
}: {
  icon?: IconName;
  iconColor?: string;
  leading?: ReactNode;
  title: string;
  subtitle?: string;
  trailing?: ReactNode;
  onPress?: () => void;
  first?: boolean;
  chevron?: boolean;
  accessibilityLabel?: string;
}) {
  const c = useColors();
  const content = (
    <>
      {leading ?? (icon ? <IconTile name={icon} color={iconColor} size={38} /> : null)}
      <View style={{ flex: 1, gap: 2 }}>
        <Txt variant="bodyStrong" numberOfLines={2}>{title}</Txt>
        {subtitle ? <Txt variant="small" muted numberOfLines={2}>{subtitle}</Txt> : null}
      </View>
      {trailing}
      {onPress && chevron ? <Feather name="chevron-right" size={17} color={c.faint} /> : null}
    </>
  );
  const rowStyle: ViewStyle = { flexDirection: "row", alignItems: "center", gap: space.md, paddingHorizontal: space.lg, paddingVertical: 14, borderTopWidth: first ? 0 : StyleSheet.hairlineWidth, borderTopColor: c.line };
  if (!onPress) return <View style={rowStyle}>{content}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [rowStyle, pressed && { backgroundColor: c.raised }]}
    >
      {content}
    </Pressable>
  );
}

export function ProgressBar({ value, color, track, height = 6 }: { value: number; color?: string; track?: string; height?: number }) {
  const c = useColors();
  const pct = Math.max(0, Math.min(100, value));
  const width = useSharedValue(0);
  useEffect(() => {
    width.value = withTiming(pct, { duration: 700 });
  }, [pct, width]);
  const animated = useAnimatedStyle(() => ({ width: `${width.value}%` }));
  return (
    <View style={{ height, borderRadius: height / 2, backgroundColor: track ?? c.sunken, overflow: "hidden" }}>
      <Animated.View style={[{ height, borderRadius: height / 2, backgroundColor: color ?? c.accent }, animated]} />
    </View>
  );
}

export function StatTile({ value, label, icon, color, style }: { value: string | number; label: string; icon?: IconName; color?: string; style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  return (
    <Glass style={[{ flex: 1, padding: space.lg, borderRadius: radius.lg, gap: 6 }, style]}>
      {icon ? <Feather name={icon} size={16} color={color ?? c.accent} /> : null}
      <Txt variant="title" style={{ fontSize: 26, lineHeight: 30 }}>{value}</Txt>
      <Txt variant="caption" muted>{label}</Txt>
    </Glass>
  );
}

/* ------------------------------------------------------------------ Controls */

type ButtonKind = "primary" | "secondary" | "ghost" | "danger" | "soft";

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
  /** Solid fill instead of the gold gradient (primary), or tint (soft/ghost). */
  color?: string;
  textColor?: string;
}) {
  const c = useColors();
  const tint = color ?? c.accent;
  const gradient = kind === "primary" && !color;
  const bg = kind === "primary" ? (color ?? "transparent") : kind === "secondary" ? c.raised : kind === "soft" ? `${tint}1F` : "transparent";
  const fg = textColor ?? (kind === "primary" ? c.onAccent : kind === "danger" ? c.danger : kind === "secondary" ? c.text : tint);
  const border = kind === "secondary" ? c.lineStrong : kind === "danger" ? `${c.danger}66` : "transparent";
  const inactive = disabled || loading;
  return (
    <Tappable
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      accessibilityLabel={tr(label)}
      disabled={inactive}
      onPress={onPress}
      style={[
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
          gap: 9,
          opacity: inactive ? 0.45 : 1,
          overflow: "hidden",
        },
        gradient && Platform.OS !== "android" ? { shadowColor: "#ADBFCA", shadowOpacity: 0.28, shadowRadius: 16, shadowOffset: { width: 0, height: 6 } } : null,
        style,
      ]}
    >
      {gradient ? <LinearGradient colors={c.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} /> : null}
      {loading ? <ActivityIndicator color={fg} size="small" /> : icon ? <Feather name={icon} size={compact ? 15 : 17} color={fg} /> : null}
      <TText style={{ fontFamily: fonts.bodyBold, fontSize: compact ? 14 : 15.5, color: fg, letterSpacing: 0.1 }}>{label}</TText>
      {iconRight && !loading ? <Feather name={iconRight} size={compact ? 15 : 17} color={fg} /> : null}
    </Tappable>
  );
}

export function IconButton({ name, onPress, label, size = 19, badge, color, solid }: { name: IconName; onPress: () => void; label: string; size?: number; badge?: number; color?: string; solid?: boolean }) {
  const c = useColors();
  return (
    <Tappable
      accessibilityLabel={tr(label)}
      hitSlop={8}
      onPress={onPress}
      scaleTo={0.9}
      style={[styles.iconButton, { borderColor: c.line, overflow: "visible" }]}
    >
      <View style={[StyleSheet.absoluteFill, { borderRadius: 20, overflow: "hidden" }]}>
        {canBlur ? <BlurView tint={c.blur} intensity={solid ? 40 : 20} style={StyleSheet.absoluteFill} /> : null}
        <View style={[StyleSheet.absoluteFill, { backgroundColor: solid ? c.bar : canBlur ? c.raised : c.glassFallback }]} />
      </View>
      <Feather name={name} size={size} color={color ?? c.text} />
      {badge ? (
        <View style={[styles.badge, { backgroundColor: c.accent, borderColor: c.bg }]}>
          <TText style={{ fontFamily: fonts.bodyBold, fontSize: 10, color: c.onAccent }}>{badge > 9 ? "9+" : badge}</TText>
        </View>
      ) : null}
    </Tappable>
  );
}

export const Field = forwardRef<React.ComponentRef<typeof TextInput>, TextInputProps & { label: string; error?: string; hint?: string; secure?: boolean; icon?: IconName }>(
  function Field({ label, error, hint, secure, style, multiline, icon, ...rest }, ref) {
    const c = useColors();
    const [focused, setFocused] = useState(false);
    const [hidden, setHidden] = useState(true);
    const { lang } = useLang();
    return (
      <View style={{ gap: 8 }}>
        {label ? <Txt variant="caption" muted>{label}</Txt> : null}
        <View
          style={{
            flexDirection: "row",
            alignItems: multiline ? "flex-start" : "center",
            borderRadius: radius.md,
            borderWidth: 1,
            borderColor: error ? c.danger : focused ? c.accent : c.line,
            backgroundColor: focused ? c.raised : c.surface,
          }}
        >
          {icon ? <Feather name={icon} size={17} color={focused ? c.accent : c.faint} style={{ marginLeft: space.lg }} /> : null}
          <TextInput
            ref={ref}
            {...rest}
            placeholder={rest.placeholder ? tr(rest.placeholder) : undefined}
            placeholderTextColor={c.faint}
            secureTextEntry={secure && hidden}
            multiline={multiline}
            selectionColor={c.accent}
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
                paddingHorizontal: icon ? space.md : space.lg,
                paddingVertical: multiline ? space.md : 0,
                color: c.text,
                fontFamily: fonts.body,
                fontSize: 16,
                textAlignVertical: multiline ? "top" : "center",
              },
              Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : null,
              style,
              lang === "ar" ? { fontFamily: "IBMPlexSansArabic_400Regular" } : null,
            ]}
          />
          {secure ? (
            <Pressable accessibilityRole="button" accessibilityLabel={tr(hidden ? "Show password" : "Hide password")} onPress={() => setHidden((v) => !v)} style={{ padding: space.md }}>
              <Feather name={hidden ? "eye" : "eye-off"} size={18} color={c.muted} />
            </Pressable>
          ) : null}
        </View>
        {error ? <Txt variant="small" color={c.danger}>{error}</Txt> : hint ? <Txt variant="small" faint>{hint}</Txt> : null}
      </View>
    );
  },
);

/** Pill tabs on a recessed track. Scrolls horizontally when there are many options. */
export function Segmented<T extends string>({ options, value, onChange, scroll = true }: { options: { value: T; label: string; badge?: number; icon?: IconName }[]; value: T; onChange: (value: T) => void; scroll?: boolean }) {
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
          height: 36,
          borderRadius: radius.pill,
          backgroundColor: active ? c.accentSoft : "transparent",
          borderWidth: 1,
          borderColor: active ? "rgba(173,191,202,0.35)" : "transparent",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "row",
          gap: 6,
          flexGrow: scroll ? 0 : 1,
          flexBasis: scroll ? undefined : 0,
        }}
      >
        {option.icon ? <Feather name={option.icon} size={14} color={active ? c.accent : c.faint} /> : null}
        <TText style={{ fontFamily: active ? fonts.bodyBold : fonts.bodyMedium, fontSize: 14, color: active ? c.accent : c.muted }}>{option.label}</TText>
        {option.badge ? (
          <View style={[styles.inlineBadge, { backgroundColor: c.accent }]}>
            <TText style={{ fontFamily: fonts.bodyBold, fontSize: 10, color: c.onAccent }}>{option.badge}</TText>
          </View>
        ) : null}
      </Pressable>
    );
  });
  const track: ViewStyle = { flexDirection: "row", gap: 4, padding: 4, borderRadius: radius.pill };
  if (!scroll) return <Glass sheen={false} style={track}>{content}</Glass>;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space.xl }} style={{ marginHorizontal: -space.xl, flexGrow: 0 }}>
      <Glass sheen={false} style={track}>{content}</Glass>
    </ScrollView>
  );
}

export function Chip({ label, tone = "neutral", icon, color, center }: { label: string; tone?: "neutral" | "accent" | "success" | "danger" | "info"; icon?: IconName; color?: string; center?: boolean }) {
  const c = useColors();
  const tint = color ?? (tone === "accent" ? c.accent : tone === "success" ? c.success : tone === "danger" ? c.danger : tone === "info" ? c.info : c.muted);
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: `${tint}1C`, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4, alignSelf: center ? "center" : "flex-start" }}>
      {icon ? <Feather name={icon} size={11} color={tint} /> : null}
      <TText style={{ fontFamily: fonts.bodyBold, fontSize: 11.5, color: tint, textTransform: "capitalize" }}>{label}</TText>
    </View>
  );
}

const avatarHues = ["#ADBFCA", "#8FB7EA", "#82D6B2", "#E7A0B4", "#B9A6F0", "#F0A57A"];

export function avatarColor(name: string) {
  let h = 0;
  for (const ch of name ?? "") h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return avatarHues[h % avatarHues.length];
}

export function Avatar({ name, size = 40, color, ring }: { name: string; size?: number; color?: string; ring?: boolean }) {
  const tint = color ?? avatarColor(name ?? "");
  const letters = (name ?? "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, padding: ring ? 2 : 0, borderWidth: ring ? 1.5 : 0, borderColor: tint }}>
      <LinearGradient
        colors={[`${tint}55`, `${tint}1A`]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ flex: 1, borderRadius: size, alignItems: "center", justifyContent: "center" }}
      >
        <TText style={{ fontFamily: fonts.bodyBold, fontSize: size * 0.36, color: tint }}>{letters || "·"}</TText>
      </LinearGradient>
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
      <View style={{ width: 24, height: 24, borderRadius: 8, borderWidth: 1.5, borderColor: checked ? c.accent : c.lineStrong, backgroundColor: checked ? c.accent : "transparent", alignItems: "center", justifyContent: "center", marginTop: 1 }}>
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
    <View style={{ gap: space.sm }}>
      {options.map((option) => {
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
              { flexDirection: "row", alignItems: "center", padding: space.lg, gap: space.md, borderRadius: radius.md, borderWidth: 1, borderColor: active ? c.accent : c.line, backgroundColor: active ? c.accentSoft : c.surface },
              pressed && { opacity: 0.85 },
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
      <ActivityIndicator color={c.accent} />
      <Txt variant="small" muted>{label}</Txt>
    </View>
  );
}

/** Shimmer-free skeleton block for list placeholders. */
export function Skeleton({ height = 72, style }: { height?: number; style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  return <View style={[{ height, borderRadius: radius.lg, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, opacity: 0.7 }, style]} />;
}

export function EmptyState({ icon = "feather", title, copy, action }: { icon?: IconName; title: string; copy?: string; action?: ReactNode }) {
  const c = useColors();
  return (
    <Glass style={{ paddingVertical: space.xxl, paddingHorizontal: space.xl, alignItems: "center", gap: space.md, borderRadius: radius.lg }}>
      <IconTile name={icon} size={52} />
      <Txt variant="heading" center>{title}</Txt>
      {copy ? <Txt variant="small" muted center>{copy}</Txt> : null}
      <Ornament style={{ width: 160, marginVertical: 2 }} color={c.lineStrong} />
      {action}
    </Glass>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const c = useColors();
  return (
    <View accessibilityRole="alert" style={{ padding: space.lg, borderRadius: radius.lg, backgroundColor: `${c.danger}14`, borderWidth: 1, borderColor: `${c.danger}40`, gap: space.md }}>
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
    <View accessibilityRole={tone === "danger" ? "alert" : undefined} style={{ flexDirection: "row", gap: space.md, padding: space.md, paddingHorizontal: space.lg, borderRadius: radius.md, backgroundColor: `${color}14`, borderWidth: 1, borderColor: `${color}33` }}>
      <Feather name={tone === "success" ? "check-circle" : tone === "danger" ? "alert-circle" : "info"} size={16} color={color} style={{ marginTop: 2 }} />
      <Txt variant="small" style={{ flex: 1 }}>{children}</Txt>
    </View>
  );
}

/* ------------------------------------------------------------------ Sheet */

export function Sheet({ visible, onClose, title, kicker, children, footer }: { visible: boolean; onClose: () => void; title: string; kicker?: string; children: ReactNode; footer?: ReactNode }) {
  const tone = useTone();
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  // On wide web screens a sheet is a centred panel instead of a full-width page.
  const panel = Platform.OS === "web" && width >= 760;
  return (
    <Modal visible={visible} animationType={panel ? "fade" : "slide"} presentationStyle="pageSheet" onRequestClose={onClose} transparent={Platform.OS === "web"}>
      <ToneProvider tone={tone}>
        {panel ? <Pressable accessibilityLabel="Close" onPress={onClose} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(10,13,15,0.55)" }} /> : null}
        <KeyboardAvoidingView style={panel ? { width: 620, height: "90%", marginTop: "3%", alignSelf: "center", borderRadius: radius.xl, overflow: "hidden", backgroundColor: c.solid, borderWidth: 1, borderColor: c.line } : { flex: 1, backgroundColor: c.solid }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <Ambient />
          <Glow height={220} />
          <View style={{ paddingTop: Platform.OS === "android" ? insets.top : 0 }}>
            <View style={{ alignItems: "center", paddingTop: 8 }}>
              <View style={{ width: 40, height: 5, borderRadius: 3, backgroundColor: c.lineStrong }} />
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

/** Compact section heading with an optional "See all" action. */
export function Section({ title, action, onAction, children, style }: { title: string; action?: string; onAction?: () => void; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  return (
    <View style={[{ gap: space.md }, style]}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Txt variant="heading">{title}</Txt>
        {action && onAction ? (
          <Pressable accessibilityRole="button" hitSlop={8} onPress={() => { tap(); onAction(); }} style={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
            <Txt variant="caption" color={c.accent}>{action}</Txt>
            <Feather name="chevron-right" size={14} color={c.accent} />
          </Pressable>
        ) : null}
      </View>
      {children}
    </View>
  );
}

export const styles = StyleSheet.create({
  pressed: { opacity: 0.85, transform: [{ scale: 0.985 }] },
  iconButton: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "transparent" },
  badge: { position: "absolute", top: -3, right: -3, minWidth: 18, height: 18, borderRadius: 9, alignItems: "center", justifyContent: "center", paddingHorizontal: 4, borderWidth: 2 },
  inlineBadge: { minWidth: 18, height: 18, borderRadius: 9, alignItems: "center", justifyContent: "center", paddingHorizontal: 4 },
});
