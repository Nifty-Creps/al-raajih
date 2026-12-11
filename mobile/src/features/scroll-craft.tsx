/**
 * Small scroll-driven toolkit, after the scroll-craft skill's devices:
 * one shared scroll value, layered planes that move at different rates (parallax),
 * pinned acts whose content advances while the frame holds (pin), lateral rails
 * driven by vertical scroll (pan), and cue windows for copy that crosses over.
 *
 * Everything is transforms and opacity on the UI thread. With reduced motion the
 * acts render as ordinary, complete, static sections.
 */
import { createContext, useContext, useState, type ReactNode } from "react";
import { useContentWidth } from "./frame";
import { Platform, useWindowDimensions, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from "react-native";
import Animated, { Extrapolation, interpolate, useAnimatedStyle, useDerivedValue, useReducedMotion, type SharedValue } from "react-native-reanimated";

/**
 * In browsers the page scrolls on the compositor thread and our scroll value arrives a
 * frame later, so anything that counter-moves against the scroll judders on phones.
 * On web we therefore pin with native `position: sticky` and drop translate-parallax,
 * keeping only fades and gentle scale, which do not fight the scroll.
 */
const WEB = Platform.OS === "web";


/**
 * vw: width of the page's content (capped, so wide screens keep readable sections).
 * ww: width of the page itself, which colour bands and rails can use edge to edge.
 * gutter: extra side space that centres content inside ww.
 */
type Ctx = { y: SharedValue<number>; vh: number; vw: number; ww: number; gutter: number; still: boolean };
const ScrollCtx = createContext<Ctx | null>(null);

export function ScrollCraft({ y, children }: { y: SharedValue<number>; children: ReactNode }) {
  const { height } = useWindowDimensions();
  const { container, content, gutter } = useContentWidth();
  const still = useReducedMotion();
  return <ScrollCtx.Provider value={{ y, vh: height, vw: content, ww: container, gutter, still }}>{children}</ScrollCtx.Provider>;
}

export function useCraft() {
  const ctx = useContext(ScrollCtx);
  if (!ctx) throw new Error("useCraft must be used inside <ScrollCraft>");
  return ctx;
}

/**
 * A plane that moves at its own rate. `rate` is how much slower (positive) or faster
 * (negative) than the page it travels; `zoom` scales it as the page scrolls past `range`.
 */
export function Plane({ rate = 0, zoom = 0, fade, range, style, children, pointerEvents }: { rate?: number; zoom?: number; fade?: [number, number]; range?: number; style?: StyleProp<ViewStyle>; children?: ReactNode; pointerEvents?: "none" | "auto" | "box-none" }) {
  const { y, vh, still } = useCraft();
  const span = range ?? vh;
  const animated = useAnimatedStyle(() => {
    if (still) return {};
    const t = Math.max(0, y.value);
    return {
      transform: WEB ? [] : [{ translateY: t * rate }, { scale: 1 + interpolate(t, [0, span], [0, zoom], Extrapolation.CLAMP) }],
      opacity: fade ? interpolate(t, [fade[0] * span, fade[1] * span], [1, 0], Extrapolation.CLAMP) : 1,
    };
  });
  return <Animated.View pointerEvents={pointerEvents} style={[style, animated]}>{children}</Animated.View>;
}

/**
 * Pinned act. The section is `span` viewports tall; its stage holds still while the
 * visitor scrolls through, and `progress` runs 0 → 1 across that travel.
 * Must be a direct child of the scroll content so its layout y is the scroll offset.
 */
export function Pinned({ span, height, children, style }: { span: number; height?: number; children: (progress: SharedValue<number>, still: boolean) => ReactNode; style?: StyleProp<ViewStyle> }) {
  const { y, vh, still } = useCraft();
  const stageH = height ?? vh;
  const [top, setTop] = useState(0);
  const total = Math.max(stageH * span, stageH + 1);
  const travel = total - stageH;
  const progress = useDerivedValue(() => (still ? 1 : Math.min(1, Math.max(0, (y.value - top) / travel))));
  const stage = useAnimatedStyle(() => (still || WEB ? {} : { transform: [{ translateY: Math.min(travel, Math.max(0, y.value - top)) }] }));
  if (still) return <View style={style}>{children(progress, true)}</View>;
  return (
    <View style={[{ height: total }, style]} onLayout={(e: LayoutChangeEvent) => setTop(e.nativeEvent.layout.y)}>
      <Animated.View style={[{ height: stageH, overflow: "hidden" }, WEB ? ({ position: "sticky", top: 0 } as object) : null, stage]}>{children(progress, false)}</Animated.View>
    </View>
  );
}

/** Copy that is visible inside a cue window of a pinned act. The last cue may hold (`to` omitted). */
export function Cue({ progress, from, to, children, style, lift = 18 }: { progress: SharedValue<number>; from: number; to?: number; children: ReactNode; style?: StyleProp<ViewStyle>; lift?: number }) {
  const animated = useAnimatedStyle(() => {
    const p = progress.value;
    const fadeIn = interpolate(p, [from, from + 0.1], [0, 1], Extrapolation.CLAMP);
    const fadeOut = to === undefined ? 1 : interpolate(p, [to - 0.1, to], [1, 0], Extrapolation.CLAMP);
    const o = Math.min(fadeIn, fadeOut);
    return { opacity: o, transform: [{ translateY: (1 - fadeIn) * lift - (1 - fadeOut) * lift }] };
  });
  return <Animated.View style={[style, animated]}>{children}</Animated.View>;
}
