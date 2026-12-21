import { useEffect, useState } from "react";
import { View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { Glass, Khatam, Ornament, Txt } from "@/components/ui";
import { radius, space } from "@/theme";
import { useLang } from "@/lib/i18n";

/**
 * Short verses and narrations on learning and reciting the Qur'an, one per day.
 * Texts should be checked by the institute's teachers before release.
 */
export const VERSES = [
  { arabic: "وَقُل رَّبِّ زِدْنِي عِلْمًا", english: "And say: “My Lord, increase me in knowledge.”", ref: "Ṭā Hā · 20:114", kind: "Qur’an" },
  { arabic: "وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا", english: "And recite the Qur’an with measured, beautiful recitation.", ref: "Al-Muzzammil · 73:4", kind: "Qur’an" },
  { arabic: "وَلَقَدْ يَسَّرْنَا الْقُرْآنَ لِلذِّكْرِ فَهَلْ مِن مُّدَّكِرٍ", english: "We have made the Qur’an easy to remember. So is there anyone who will be mindful?", ref: "Al-Qamar · 54:17", kind: "Qur’an" },
  { arabic: "اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ", english: "Read in the name of your Lord who created.", ref: "Al-ʿAlaq · 96:1", kind: "Qur’an" },
  { arabic: "إِنَّا أَنزَلْنَاهُ قُرْآنًا عَرَبِيًّا لَّعَلَّكُمْ تَعْقِلُونَ", english: "We have sent it down as an Arabic Qur’an so that you may understand.", ref: "Yūsuf · 12:2", kind: "Qur’an" },
  { arabic: "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ", english: "The best of you are those who learn the Qur’an and teach it.", ref: "Ṣaḥīḥ al-Bukhārī · 5027", kind: "Hadith" },
] as const;

export function verseOfTheDay(date = new Date()) {
  const start = Date.UTC(date.getFullYear(), 0, 0);
  const day = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - start) / 86400000);
  return VERSES[day % VERSES.length];
}

/** Verse card that gently cycles through the verses, starting with today's. */
export function VerseCard({ compact, interval = 9000 }: { compact?: boolean; interval?: number }) {
  const start = VERSES.indexOf(verseOfTheDay());
  const [index, setIndex] = useState(start);
  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % VERSES.length), interval);
    return () => clearInterval(id);
  }, [interval]);
  const v = VERSES[index];
  const { lang } = useLang();
  return (
    <Glass rim="rgba(173,191,202,0.32)" fill="rgba(173,191,202,0.06)" style={{ borderRadius: radius.xl, paddingVertical: compact ? space.lg : space.xl, paddingHorizontal: space.xl }}>
      <Animated.View key={index} entering={FadeIn.duration(900)} exiting={FadeOut.duration(400)} style={{ gap: space.md }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Khatam size={13} />
            <Txt variant="kicker" accent>{v.kind === "Hadith" ? "Hadith" : "Verse"}</Txt>
          </View>
          <Txt variant="caption" faint>{v.ref}</Txt>
        </View>
        <Txt variant="quran" accent style={compact ? { fontSize: 24, lineHeight: 48 } : undefined}>{v.arabic}</Txt>
        {lang === "ar" ? null : (
          <>
            <Ornament />
            <Txt variant="small" muted center italic>{v.english}</Txt>
          </>
        )}
      </Animated.View>
      <View style={{ flexDirection: "row", justifyContent: "center", gap: 6, marginTop: space.md }}>
        {VERSES.map((_, i) => (
          <View key={i} style={{ width: i === index ? 14 : 5, height: 5, borderRadius: 3, backgroundColor: i === index ? "rgba(173,191,202,0.8)" : "rgba(173,191,202,0.25)" }} />
        ))}
      </View>
    </Glass>
  );
}
