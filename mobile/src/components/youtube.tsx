import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { WebView } from "react-native-webview";
import { radius } from "@/theme";
import { Txt } from "./ui";

/** Tap-to-play YouTube player: a poster first, the embed only once the learner asks for it. */
export function YouTube({ id, title, autoplay = false, square }: { id: string; title: string; autoplay?: boolean; square?: boolean }) {
  const [playing, setPlaying] = useState(autoplay);
  const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;background:#000;height:100%}iframe{position:fixed;inset:0;width:100%;height:100%;border:0}</style></head><body><iframe src="https://www.youtube-nocookie.com/embed/${id}?playsinline=1&rel=0&modestbranding=1&autoplay=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="${title.replace(/"/g, "&quot;")}"></iframe></body></html>`;
  return (
    <View style={{ aspectRatio: 16 / 9, borderRadius: square ? 0 : radius.lg, overflow: "hidden", backgroundColor: "#000" }}>
      {playing ? (
        <WebView
          source={{ html, baseUrl: "https://www.al-raajih.com" }}
          allowsInlineMediaPlayback
          allowsFullscreenVideo
          mediaPlaybackRequiresUserAction={false}
          style={{ flex: 1, backgroundColor: "#000" }}
        />
      ) : (
        <Pressable accessibilityRole="button" accessibilityLabel={`Play ${title}`} onPress={() => setPlaying(true)} style={{ flex: 1 }}>
          <Image source={{ uri: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` }} style={{ flex: 1 }} contentFit="cover" transition={250} />
          <View style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.35)", alignItems: "center", justifyContent: "center", gap: 10 }}>
            <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: "rgba(242,240,235,0.95)", alignItems: "center", justifyContent: "center" }}>
              <Feather name="play" size={26} color="#0E0F11" style={{ marginLeft: 4 }} />
            </View>
            <Txt variant="kicker" color="#F2F0EB">Play video</Txt>
          </View>
        </Pressable>
      )}
    </View>
  );
}
