import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { WebView } from "react-native-webview";

/** Native version of the silent looping hero video (see hero-video.web.tsx). */
export function HeroVideo({ id, width, height }: { id: string; width: number; height: number }) {
  const still = useReducedMotion();
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (still) return;
    const t = setTimeout(() => setShown(true), 2600);
    return () => clearTimeout(t);
  }, [still]);
  const scale = 1.18;
  const w = Math.max(width, (height * 16) / 9) * scale;
  const h = (w * 9) / 16;
  const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;background:#0B0E10;height:100%;overflow:hidden}iframe{position:fixed;inset:0;width:100%;height:100%;border:0;pointer-events:none}</style></head><body><iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&modestbranding=1&playsinline=1&rel=0&disablekb=1&iv_load_policy=3&fs=0&cc_load_policy=0" allow="autoplay; encrypted-media"></iframe></body></html>`;
  return (
    <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, overflow: "hidden", backgroundColor: "#0B0E10" }}>
      <Image source={{ uri: `https://i.ytimg.com/vi/${id}/maxresdefault.jpg` }} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} contentFit="cover" transition={400} />
      {still ? null : (
        <View style={{ position: "absolute", left: (width - w) / 2, top: (height - h) / 2, width: w, height: h, opacity: shown ? 1 : 0 }}>
          <WebView
            source={{ html, baseUrl: "https://www.al-raajih.com" }}
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={false}
            scrollEnabled={false}
            style={{ flex: 1, backgroundColor: "transparent" }}
          />
        </View>
      )}
    </View>
  );
}
