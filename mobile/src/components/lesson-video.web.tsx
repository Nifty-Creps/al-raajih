import { createElement, useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { Poster, type LessonVideoProps } from "./lesson-video.shared";

export { formatClock } from "./lesson-video.shared";

/** Web version: a plain iframe with the YouTube JS API events read through postMessage. */
export function LessonVideo({ id, title, autoplay = false, start = 0, onProgress, onEnded }: LessonVideoProps) {
  const [playing, setPlaying] = useState(autoplay);
  const frame = useRef<HTMLIFrameElement | null>(null);
  const cb = useRef({ onProgress, onEnded });
  cb.current = { onProgress, onEnded };
  useEffect(() => {
    if (!playing) return;
    let last = 0;
    const onMessage = (e: MessageEvent) => {
      if (typeof e.data !== "string" || !/youtube/.test(e.origin)) return;
      try {
        const m = JSON.parse(e.data) as { event?: string; info?: { currentTime?: number; duration?: number; playerState?: number } };
        if (m.event !== "infoDelivery" || !m.info) return;
        if (m.info.playerState === 0) cb.current.onEnded?.();
        if (m.info.currentTime != null && Date.now() - last > 4000) {
          last = Date.now();
          cb.current.onProgress?.(m.info.currentTime, m.info.duration ?? 0);
        }
      } catch {
        /* ignore */
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [playing]);
  return (
    <View style={{ aspectRatio: 16 / 9, width: "100%", backgroundColor: "#000" }}>
      {playing
        ? createElement("iframe", {
            ref: frame,
            src: `https://www.youtube-nocookie.com/embed/${id}?playsinline=1&rel=0&enablejsapi=1&autoplay=1&start=${Math.floor(start)}&origin=${encodeURIComponent(window.location.origin)}`,
            title,
            allow: "autoplay; encrypted-media; picture-in-picture; fullscreen",
            allowFullScreen: true,
            onLoad: () => frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), "*"),
            style: { width: "100%", height: "100%", border: 0 },
          })
        : <Poster id={id} title={title} start={start} onPlay={() => setPlaying(true)} />}
    </View>
  );
}
