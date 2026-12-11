import { Image } from "expo-image";
import { createElement, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "react-native-reanimated";
import { View } from "react-native";

type Props = { id: string; width: number; height: number; onPlaying?: (playing: boolean) => void; sound?: boolean; zoom?: number; paused?: boolean };

/**
 * Silent looping YouTube video used as a backdrop. It is cropped to cover its box
 * (like CSS object-fit: cover) and cannot be clicked. The player stays hidden behind the
 * video's own thumbnail until YouTube reports that it is really playing, so a phone that
 * refuses autoplay never shows YouTube's play button or a paused frame.
 */
/** YouTube switches captions on for muted autoplay (and sometimes on unmute); keep them off. */
function captionsOff(win: Window | null | undefined) {
  if (!win) return;
  const send = (func: string, args: unknown[]) => win.postMessage(JSON.stringify({ event: "command", func, args }), "*");
  send("setOption", ["captions", "track", {}]);
  send("unloadModule", ["captions"]);
  send("unloadModule", ["cc"]);
}

export function HeroVideo({ id, width, height, onPlaying, sound = false, zoom = 1.18, paused = false }: Props) {
  const still = useReducedMotion();
  const [playing, setPlaying] = useState(false);
  const frame = useRef<HTMLIFrameElement | null>(null);
  const everPlayed = useRef(false);
  if (playing) everPlayed.current = true;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const lastTime = useRef(0);
  const report = useRef(onPlaying);
  report.current = onPlaying;

  useEffect(() => {
    if (still) return;
    const listen = () => {
      const win = frame.current?.contentWindow;
      if (!win) return;
      win.postMessage(JSON.stringify({ event: "listening", id: "hero" }), "*");
      captionsOff(win);
    };
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || typeof e.data !== "string") return;
      let msg: { event?: string; info?: { playerState?: number; currentTime?: number } | null } | null = null;
      try {
        msg = JSON.parse(e.data);
      } catch {
        return;
      }
      const info = msg?.info;
      if (!info) return;
      const win = frame.current?.contentWindow;
      const state = info.playerState;
      if (typeof state === "number") captionsOff(win);
      // The film should always be running: if the browser pauses it or it has not started,
      // ask the muted player to play (allowed for muted video).
      // (A browser that refuses sound pauses the film; it then carries on silently until the
      // visitor's next tap or click, which turns the sound back on.)
      if (win && !pausedRef.current && (state === 2 || state === -1 || state === 5)) {
        win.postMessage(JSON.stringify({ event: "command", func: "mute", args: [] }), "*");
        win.postMessage(JSON.stringify({ event: "command", func: "playVideo", args: [] }), "*");
      }
      // Playing = YouTube says so, or the clock is moving.
      const t = (info as { currentTime?: number }).currentTime;
      let on = playingRef.current;
      if (typeof state === "number") on = state === 1 || (state === 3 && playingRef.current);
      if (typeof t === "number") {
        if (t > lastTime.current + 0.05) on = true;
        lastTime.current = t;
      }
      if (on !== playingRef.current) {
        playingRef.current = on;
        setPlaying(on);
        report.current?.(on);
      }
    };
    const playingRef = { current: false };
    window.addEventListener("message", onMessage);
    const timers = [300, 700, 1200, 2000, 3000, 4500, 6000, 8000, 10000, 13000, 16000, 20000, 25000, 30000].map((ms) => setTimeout(listen, ms));
    return () => {
      window.removeEventListener("message", onMessage);
      timers.forEach(clearTimeout);
      report.current?.(false);
    };
  }, [still]);

  // Sound: on when asked for, off when not. Browsers only allow it once the visitor has
  // tapped, clicked or pressed a key, so try again on each of those while sound is wanted.
  const wantSound = useRef(sound);
  const started = useRef(false);
  wantSound.current = sound;
  useEffect(() => {
    if (still) return;
    const send = (func: string, args: unknown[] = []) => frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), "*");
    const apply = () => {
      captionsOff(frame.current?.contentWindow);
      if (wantSound.current && !started.current) {
        // The first time the film is on screen, start it from the beginning.
        started.current = true;
        send("seekTo", [0, true]);
      }
      if (wantSound.current) {
        send("unMute");
        send("setVolume", [100]);
      } else send("mute");
    };
    apply();
    if (!sound) return;
    const gesture = () => apply();
    window.addEventListener("pointerdown", gesture, true);
    window.addEventListener("keydown", gesture, true);
    window.addEventListener("touchend", gesture, true);
    return () => {
      window.removeEventListener("pointerdown", gesture, true);
      window.removeEventListener("keydown", gesture, true);
      window.removeEventListener("touchend", gesture, true);
    };
  }, [sound, still]);

  // The visitor's own pause / play.
  useEffect(() => {
    if (still) return;
    frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func: paused ? "pauseVideo" : "playVideo", args: [] }), "*");
  }, [paused, still]);

  // Oversize the 16:9 player so it covers the box, plus a margin that hides YouTube's own chrome.
  const scale = zoom;
  const w = Math.max(width, (height * 16) / 9) * scale;
  const h = (w * 9) / 16;
  const origin = typeof window === "undefined" ? "" : `&origin=${encodeURIComponent(window.location.origin)}`;
  const src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&modestbranding=1&playsinline=1&rel=0&disablekb=1&iv_load_policy=3&fs=0&cc_load_policy=0&cc_lang_pref=zz&hl=en&enablejsapi=1${origin}`;
  return (
    <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, overflow: "hidden", backgroundColor: "#0B0E10" }}>
      <Image source={{ uri: `https://i.ytimg.com/vi/${id}/maxresdefault.jpg` }} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} contentFit="cover" transition={400} />
      {still ? null : (
        <View style={{ position: "absolute", left: (width - w) / 2, top: (height - h) / 2, width: w, height: h, opacity: playing || (paused && everPlayed.current) ? 1 : 0, transitionProperty: "opacity", transitionDuration: "1200ms" } as object}>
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
