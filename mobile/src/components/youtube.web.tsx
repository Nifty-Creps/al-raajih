import { createElement } from "react";
import { View } from "react-native";
import { radius } from "@/theme";

export function YouTube({ id, title, square }: { id: string; title: string; autoplay?: boolean; square?: boolean }) {
  return (
    <View style={{ aspectRatio: 16 / 9, borderRadius: square ? 0 : radius.lg, overflow: "hidden", backgroundColor: "#000" }}>
      {createElement("iframe", {
        src: `https://www.youtube-nocookie.com/embed/${id}?playsinline=1&rel=0`,
        title,
        allow: "accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen",
        allowFullScreen: true,
        style: { width: "100%", height: "100%", border: 0 },
      })}
    </View>
  );
}
