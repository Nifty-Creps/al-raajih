import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Pressable, View } from "react-native";
import { Txt } from "./ui";

export type LessonVideoProps = {
  id: string;
  title: string;
  autoplay?: boolean;
  start?: number;
  onProgress?: (seconds: number, duration: number) => void;
  onEnded?: () => void;
};

export const formatClock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function Poster({ id, title, start, onPlay }: { id: string; title: string; start: number; onPlay: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={start > 10 ? `Resume ${title}` : `Play ${title}`} onPress={onPlay} style={{ flex: 1 }}>
      <Image source={{ uri: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` }} style={{ flex: 1 }} contentFit="cover" transition={250} />
      <View style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.38)", alignItems: "center", justifyContent: "center", gap: 10 }}>
        <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: "rgba(242,240,235,0.95)", alignItems: "center", justifyContent: "center" }}>
          <Feather name="play" size={26} color="#0E0F11" style={{ marginLeft: 4 }} />
        </View>
        <Txt variant="kicker" color="#F2F0EB">{start > 10 ? `Resume at ${formatClock(start)}` : "Play lesson"}</Txt>
      </View>
    </Pressable>
  );
}
