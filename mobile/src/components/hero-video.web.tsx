import { Image } from "expo-image";
import { createElement, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "react-native-reanimated";
import { View } from "react-native";

/**
 * Silent looping YouTube video used as a backdrop. It is cropped to cover its box
 * (like CSS object-fit: cover), cannot be clicked, and fades in over the video's own
 * thumbnail once it has had time to start, so the YouTube start-up screen never shows.
 */
export function HeroVideo({ id, width, height }: { id: string; width: number; height: number }) {
  const still = useReducedMotion();
  const [shown, setShown] = useState(false);
  const frame = useRef<HTMLIFrameElement | null>(null);
  useEffect(() => {
    if (still) return;
    const t = setTimeout(() => setShown(true), 2600);
    // YouTube switches captions on for muted autoplay; keep switching them off as the player wakes up.
    const off = () => {
      const win = frame.current?.contentWindow;
      if (!win) return;
      for (const func of ["unloadModule"]) {
        win.postMessage(JSON.stringify({ event: "command", func, args: ["captions"] }), "*");
        win.postMessage(JSON.stringify({ event: "command", func, args: ["cc"] }), "*");
      }
    };
    const timers = [800, 1600, 2400, 3500, 5000, 8000, 12000].map((ms) => setTimeout(off, ms));
    return () => {
      clearTimeout(t);
      timers.forEach(clearTimeout);
    };
  }, [still]);
  // Oversize the 16:9 player so it covers the box, plus a margin that hides YouTube's own chrome.
  const scale = 1.18;
  const w = Math.max(width, (height * 16) / 9) * scale;
  const h = (w * 9) / 16;
  const src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&modestbranding=1&playsinline=1&rel=0&disablekb=1&iv_load_policy=3&fs=0&cc_load_policy=0&enablejsapi=1${typeof window === "undefined" ? "" : `&origin=${encodeURIComponent(window.location.origin)}`}`;
  return (
    <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, overflow: "hidden", backgroundColor: "#0B0E10" }}>
      <Image source={{ uri: `https://i.ytimg.com/vi/${id}/maxresdefault.jpg` }} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} contentFit="cover" transition={400} />
      {still ? null : (
        <View style={{ position: "absolute", left: (width - w) / 2, top: (height - h) / 2, width: w, height: h, opacity: shown ? 1 : 0, transitionProperty: "opacity", transitionDuration: "1200ms" } as object}>
          {createElement("iframe", {
            src,
            ref: frame,
            title: "",
            "aria-hidden": true,
            tabIndex: -1,
            allow: "autoplay; encrypted-media",
            style: { width: "100%", height: "100%", border: 0, pointerEvents: "none" },
          })}
        </View>
      )}
    </View>
  );
}
