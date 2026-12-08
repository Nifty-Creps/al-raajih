import { Feather } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { useColors } from "@/components/theme";
import { Button, ErrorState, Glass, Loading, Sheet, Txt, tap } from "@/components/ui";
import { SURAHS } from "@/lib/quran";
import { fonts, palette, radius, space } from "@/theme";

/**
 * Reads āyāt and plays their recitation from the public Quran.com API (v4).
 * Text is the Uthmani script; audio is Mishary Rashid al-ʿAfāsy (recitation 7).
 */
const API = "https://api.quran.com/api/v4";
const AUDIO_BASE = "https://verses.quran.com/";
const RECITER = 7;

type Verse = { verse_number: number; verse_key: string; text_uthmani: string; audio?: { url: string } };

const arabicDigits = (n: number) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);

async function fetchRange(surah: number, from: number, to: number): Promise<Verse[]> {
  const first = Math.floor((from - 1) / 50) + 1;
  const last = Math.floor((to - 1) / 50) + 1;
  const pages = await Promise.all(
    Array.from({ length: last - first + 1 }, async (_, i) => {
      const res = await fetch(`${API}/verses/by_chapter/${surah}?fields=text_uthmani&audio=${RECITER}&per_page=50&page=${first + i}`);
      if (!res.ok) throw new Error("Couldn’t load the āyāt. Check your connection and try again.");
      return ((await res.json()) as { verses: Verse[] }).verses;
    }),
  );
  return pages.flat().filter((v) => v.verse_number >= from && v.verse_number <= to);
}

export function useVerses(surah: number, from: number, to: number, enabled = true) {
  return useQuery({ queryKey: ["quran.com", surah, from, to], queryFn: () => fetchRange(surah, from, to), enabled: enabled && to >= from, staleTime: Infinity, gcTime: 1000 * 60 * 60 });
}

/** The portion in Uthmani script with per-āyah play and continuous "play all". */
export function PortionReader({ surah, from, to }: { surah: number; from: number; to: number }) {
  const c = useColors();
  const verses = useVerses(surah, from, to);
  const player = useAudioPlayer();
  const status = useAudioPlayerStatus(player);
  const [playing, setPlaying] = useState<number | null>(null); // verse number
  const [continuous, setContinuous] = useState(false);
  const list = verses.data ?? [];

  const playVerse = (v: Verse, all = false) => {
    if (!v.audio?.url) return;
    setContinuous(all);
    setPlaying(v.verse_number);
    player.replace({ uri: AUDIO_BASE + v.audio.url });
    player.play();
  };

  useEffect(() => {
    if (!status.didJustFinish || playing == null) return;
    const i = list.findIndex((v) => v.verse_number === playing);
    const next = list[i + 1];
    if (continuous && next) playVerse(next, true);
    else setPlaying(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status.didJustFinish]);

  useEffect(() => () => player.pause(), [player]);

  if (verses.isLoading) return <Loading label="Opening the muṣḥaf…" />;
  if (verses.error) return <ErrorState message={(verses.error as Error).message} onRetry={() => void verses.refetch()} />;

  const isPlaying = status.playing && playing != null;
  return (
    <View style={{ gap: space.md }}>
      <Button
        label={isPlaying ? "Pause recitation" : "Listen to the portion"}
        icon={isPlaying ? "pause" : "headphones"}
        kind={isPlaying ? "secondary" : "primary"}
        onPress={() => {
          tap();
          if (isPlaying) {
            player.pause();
            setPlaying(null);
          } else if (list[0]) playVerse(list[0], true);
        }}
      />
      <Txt variant="caption" faint center>Recited by Mishary Rashid al-ʿAfāsy · Quran.com</Txt>
      {list.map((v) => {
        const active = playing === v.verse_number;
        return (
          <Pressable key={v.verse_key} accessibilityRole="button" accessibilityLabel={`Play āyah ${v.verse_number}`} onPress={() => { tap(); if (active && status.playing) { player.pause(); setPlaying(null); } else playVerse(v); }}>
            <Glass rim={active ? "rgba(173,191,202,0.6)" : undefined} fill={active ? "rgba(173,191,202,0.10)" : undefined} style={{ borderRadius: radius.lg, padding: space.lg, gap: space.sm }}>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <Feather name={active && status.playing ? "volume-2" : "play"} size={13} color={active ? c.accent : c.faint} />
                  <Txt variant="caption" color={active ? c.accent : c.faint} style={{ fontFamily: fonts.bodyBold }}>{v.verse_key}</Txt>
                </View>
              </View>
              <Txt variant="quran" color={active ? palette.ivory : c.text} style={{ textAlign: "right", fontSize: 26, lineHeight: 56 }}>
                {v.text_uthmani.trim()} <Txt variant="quran" accent style={{ fontSize: 22 }}>{`﴿${arabicDigits(v.verse_number)}﴾`}</Txt>
              </Txt>
            </Glass>
          </Pressable>
        );
      })}
    </View>
  );
}

export function PortionSheet({ surah, from, to, title, onClose }: { surah: number; from: number; to: number; title: string; onClose: () => void }) {
  const s = SURAHS[surah - 1];
  return (
    <Sheet visible onClose={onClose} kicker={title} title={`${s.name} ${from === to ? from : `${from}–${to}`}`}>
      <Txt variant="quran" accent>{`سورة ${s.arabic}`}</Txt>
      <PortionReader surah={surah} from={from} to={to} />
    </Sheet>
  );
}
