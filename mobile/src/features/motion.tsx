/**
 * Motion that browsers run on the compositor (Reanimated CSS animations become real
 * CSS on web), so it stays smooth in Safari and Chrome alike. Nothing here follows the
 * scroll position: things animate once, when they first come into view.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Platform, View, type StyleProp, type ViewStyle } from "react-native";
import Animated, { cubicBezier, useReducedMotion } from "react-native-reanimated";

const ease = cubicBezier(0.22, 1, 0.36, 1);

/** True once the view has scrolled into the viewport (always true on native). */
export function useInView(): [React.RefObject<any>, boolean] {
  const ref = useRef<any>(null);
  const [seen, setSeen] = useState(Platform.OS !== "web");
  useEffect(() => {
    if (seen || Platform.OS !== "web") return;
    const node = ref.current as unknown as Element | null;
    if (!node || typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.01 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [seen]);
  return [ref, seen];
}

/** Fades and lifts its children into place the first time they come into view. */
export function Appear({ children, delay = 0, lift = 28, duration = 900, style }: { children: ReactNode; delay?: number; lift?: number; duration?: number; style?: StyleProp<ViewStyle> }) {
  const still = useReducedMotion();
  const [ref, seen] = useInView();
  if (still) return <View style={style}>{children}</View>;
  return (
    <Animated.View
      ref={ref}
      style={[
        style,
        seen
          ? {
              animationName: { from: { opacity: 0, transform: [{ translateY: lift }] }, to: { opacity: 1, transform: [{ translateY: 0 }] } },
              animationDuration: `${duration}ms`,
              animationDelay: `${delay}ms`,
              animationTimingFunction: ease,
              animationFillMode: "both",
            }
          : { opacity: 0 },
      ]}
    >
      {children}
    </Animated.View>
  );
}

/** A line of display type that rises out of its own baseline (masked), on first view. */
export function RiseLine({ children, delay = 0, height, style }: { children: ReactNode; delay?: number; height: number; style?: StyleProp<ViewStyle> }) {
  const still = useReducedMotion();
  const [ref, seen] = useInView();
  return (
    <View ref={ref} style={[{ overflow: "hidden", height }, style]}>
      {still ? (
        children
      ) : (
        <Animated.View
          style={
            seen
              ? {
                  animationName: { from: { transform: [{ translateY: height }] }, to: { transform: [{ translateY: 0 }] } },
                  animationDuration: "1100ms",
                  animationDelay: `${delay}ms`,
                  animationTimingFunction: ease,
                  animationFillMode: "both",
                }
              : { transform: [{ translateY: height }] }
          }
        >
          {children}
        </Animated.View>
      )}
    </View>
  );
}

/** Very slow push-in for a photograph, looping back and forth. */
export function Breathe({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const still = useReducedMotion();
  return (
    <Animated.View
      style={[
        style,
        still
          ? null
          : {
              animationName: { from: { transform: [{ scale: 1 }] }, to: { transform: [{ scale: 1.08 }] } },
              animationDuration: "16s",
              animationIterationCount: "infinite",
              animationDirection: "alternate",
              animationTimingFunction: "ease-in-out",
            },
      ]}
    >
      {children}
    </Animated.View>
  );
}

/** Endless, slow horizontal ticker. Children are rendered twice for a seamless loop. */
export function Marquee({ children, seconds = 40 }: { children: ReactNode; seconds?: number }) {
  const still = useReducedMotion();
  const [w, setW] = useState(0);
  return (
    <View style={{ overflow: "hidden" }}>
      <Animated.View
        style={[
          { flexDirection: "row", alignSelf: "flex-start" },
          w && !still
            ? {
                animationName: { from: { transform: [{ translateX: 0 }] }, to: { transform: [{ translateX: -w }] } },
                animationDuration: `${seconds}s`,
                animationIterationCount: "infinite",
                animationTimingFunction: "linear",
              }
            : null,
        ]}
      >
        <View style={{ flexDirection: "row" }} onLayout={(e) => setW(Math.round(e.nativeEvent.layout.width))}>{children}</View>
        <View style={{ flexDirection: "row" }} aria-hidden>{children}</View>
      </Animated.View>
    </View>
  );
}

/**
 * Reveals its child from the right edge leftwards, the way Arabic is written: a veil in
 * the page colour shrinks towards the left once the child comes into view.
 */
export function InkIn({ children, veil, delay = 150, rule }: { children: ReactNode; veil: string; delay?: number; rule?: string }) {
  const still = useReducedMotion();
  const [ref, seen] = useInView();
  const run = (from: object, to: object, ms: number, wait: number) =>
    seen
      ? { animationName: { from, to }, animationDuration: `${ms}ms`, animationDelay: `${wait}ms`, animationTimingFunction: ease, animationFillMode: "both" as const }
      : from;
  return (
    <View ref={ref} style={{ alignItems: "center" }}>
      <View style={{ overflow: "hidden" }}>
        {children}
        {still ? null : (
          <Animated.View
            pointerEvents="none"
            style={[{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0, backgroundColor: veil, transformOrigin: "left" } as object, run({ transform: [{ scaleX: 1 }] }, { transform: [{ scaleX: 0 }] }, 2200, delay)]}
          />
        )}
      </View>
      {rule ? (
        <Animated.View style={[{ height: 1, width: 140, marginTop: 8, backgroundColor: rule, transformOrigin: "right" } as object, still ? null : run({ transform: [{ scaleX: 0 }] }, { transform: [{ scaleX: 1 }] }, 1400, delay + 1300)]} />
      ) : null}
    </View>
  );
}
