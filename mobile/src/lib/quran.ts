/**
 * Qur'an structure for the hifz tracker (Ḥafṣ ʿan ʿĀṣim numbering): 114 sūrahs with their
 * āyah counts, and where each of the 30 ajzāʾ begins. Names should be checked by a teacher.
 */
const NAMES: [string, string][] = [
  ["Al-Fātiḥah", "الفاتحة"], ["Al-Baqarah", "البقرة"], ["Āl ʿImrān", "آل عمران"], ["An-Nisāʾ", "النساء"], ["Al-Māʾidah", "المائدة"],
  ["Al-Anʿām", "الأنعام"], ["Al-Aʿrāf", "الأعراف"], ["Al-Anfāl", "الأنفال"], ["At-Tawbah", "التوبة"], ["Yūnus", "يونس"],
  ["Hūd", "هود"], ["Yūsuf", "يوسف"], ["Ar-Raʿd", "الرعد"], ["Ibrāhīm", "إبراهيم"], ["Al-Ḥijr", "الحجر"],
  ["An-Naḥl", "النحل"], ["Al-Isrāʾ", "الإسراء"], ["Al-Kahf", "الكهف"], ["Maryam", "مريم"], ["Ṭā Hā", "طه"],
  ["Al-Anbiyāʾ", "الأنبياء"], ["Al-Ḥajj", "الحج"], ["Al-Muʾminūn", "المؤمنون"], ["An-Nūr", "النور"], ["Al-Furqān", "الفرقان"],
  ["Ash-Shuʿarāʾ", "الشعراء"], ["An-Naml", "النمل"], ["Al-Qaṣaṣ", "القصص"], ["Al-ʿAnkabūt", "العنكبوت"], ["Ar-Rūm", "الروم"],
  ["Luqmān", "لقمان"], ["As-Sajdah", "السجدة"], ["Al-Aḥzāb", "الأحزاب"], ["Sabaʾ", "سبأ"], ["Fāṭir", "فاطر"],
  ["Yā Sīn", "يس"], ["Aṣ-Ṣāffāt", "الصافات"], ["Ṣād", "ص"], ["Az-Zumar", "الزمر"], ["Ghāfir", "غافر"],
  ["Fuṣṣilat", "فصلت"], ["Ash-Shūrā", "الشورى"], ["Az-Zukhruf", "الزخرف"], ["Ad-Dukhān", "الدخان"], ["Al-Jāthiyah", "الجاثية"],
  ["Al-Aḥqāf", "الأحقاف"], ["Muḥammad", "محمد"], ["Al-Fatḥ", "الفتح"], ["Al-Ḥujurāt", "الحجرات"], ["Qāf", "ق"],
  ["Adh-Dhāriyāt", "الذاريات"], ["Aṭ-Ṭūr", "الطور"], ["An-Najm", "النجم"], ["Al-Qamar", "القمر"], ["Ar-Raḥmān", "الرحمن"],
  ["Al-Wāqiʿah", "الواقعة"], ["Al-Ḥadīd", "الحديد"], ["Al-Mujādilah", "المجادلة"], ["Al-Ḥashr", "الحشر"], ["Al-Mumtaḥanah", "الممتحنة"],
  ["Aṣ-Ṣaff", "الصف"], ["Al-Jumuʿah", "الجمعة"], ["Al-Munāfiqūn", "المنافقون"], ["At-Taghābun", "التغابن"], ["Aṭ-Ṭalāq", "الطلاق"],
  ["At-Taḥrīm", "التحريم"], ["Al-Mulk", "الملك"], ["Al-Qalam", "القلم"], ["Al-Ḥāqqah", "الحاقة"], ["Al-Maʿārij", "المعارج"],
  ["Nūḥ", "نوح"], ["Al-Jinn", "الجن"], ["Al-Muzzammil", "المزمل"], ["Al-Muddaththir", "المدثر"], ["Al-Qiyāmah", "القيامة"],
  ["Al-Insān", "الإنسان"], ["Al-Mursalāt", "المرسلات"], ["An-Nabaʾ", "النبأ"], ["An-Nāziʿāt", "النازعات"], ["ʿAbasa", "عبس"],
  ["At-Takwīr", "التكوير"], ["Al-Infiṭār", "الانفطار"], ["Al-Muṭaffifīn", "المطففين"], ["Al-Inshiqāq", "الانشقاق"], ["Al-Burūj", "البروج"],
  ["Aṭ-Ṭāriq", "الطارق"], ["Al-Aʿlā", "الأعلى"], ["Al-Ghāshiyah", "الغاشية"], ["Al-Fajr", "الفجر"], ["Al-Balad", "البلد"],
  ["Ash-Shams", "الشمس"], ["Al-Layl", "الليل"], ["Aḍ-Ḍuḥā", "الضحى"], ["Ash-Sharḥ", "الشرح"], ["At-Tīn", "التين"],
  ["Al-ʿAlaq", "العلق"], ["Al-Qadr", "القدر"], ["Al-Bayyinah", "البينة"], ["Az-Zalzalah", "الزلزلة"], ["Al-ʿĀdiyāt", "العاديات"],
  ["Al-Qāriʿah", "القارعة"], ["At-Takāthur", "التكاثر"], ["Al-ʿAṣr", "العصر"], ["Al-Humazah", "الهمزة"], ["Al-Fīl", "الفيل"],
  ["Quraysh", "قريش"], ["Al-Māʿūn", "الماعون"], ["Al-Kawthar", "الكوثر"], ["Al-Kāfirūn", "الكافرون"], ["An-Naṣr", "النصر"],
  ["Al-Masad", "المسد"], ["Al-Ikhlāṣ", "الإخلاص"], ["Al-Falaq", "الفلق"], ["An-Nās", "الناس"],
];

const AYAHS = [
  7, 286, 200, 176, 120, 165, 206, 75, 129, 109, 123, 111, 43, 52, 99, 128, 111, 110, 98, 135, 112, 78, 118, 64, 77, 227, 93, 88, 69, 60,
  34, 30, 73, 54, 45, 83, 182, 88, 75, 85, 54, 53, 89, 59, 37, 35, 38, 29, 18, 45, 60, 49, 62, 55, 78, 96, 29, 22, 24, 13, 14, 11, 11, 18,
  12, 12, 30, 52, 52, 44, 28, 28, 20, 56, 40, 31, 50, 40, 46, 42, 29, 19, 36, 25, 22, 17, 19, 26, 30, 20, 15, 21, 11, 8, 8, 19, 5, 8, 8,
  11, 11, 8, 3, 9, 5, 4, 7, 3, 6, 3, 5, 4, 5, 6,
];

/** [surah, ayah] where each juz begins. */
const JUZ_STARTS: [number, number][] = [
  [1, 1], [2, 142], [2, 253], [3, 93], [4, 24], [4, 148], [5, 82], [6, 111], [7, 88], [8, 41],
  [9, 93], [11, 6], [12, 53], [15, 1], [17, 1], [18, 75], [21, 1], [23, 1], [25, 21], [27, 56],
  [29, 46], [33, 31], [36, 28], [39, 32], [41, 47], [46, 1], [51, 31], [58, 1], [67, 1], [78, 1],
];

export type Surah = { number: number; name: string; arabic: string; ayahs: number };
export const SURAHS: Surah[] = NAMES.map(([name, arabic], i) => ({ number: i + 1, name, arabic, ayahs: AYAHS[i] }));
export const TOTAL_AYAHS = AYAHS.reduce((a, b) => a + b, 0); // 6236

/** Global index (0-based) of an āyah across the whole muṣḥaf. */
const OFFSETS = AYAHS.reduce<number[]>((acc, n, i) => (acc.push(i === 0 ? 0 : acc[i - 1] + AYAHS[i - 1]), acc), []);
const globalIndex = (surah: number, ayah: number) => OFFSETS[surah - 1] + ayah - 1;

export type JuzSpan = { juz: number; start: number; end: number; surahs: number[] };
export const JUZ: JuzSpan[] = JUZ_STARTS.map(([s, a], i) => {
  const start = globalIndex(s, a);
  const end = i < 29 ? globalIndex(...JUZ_STARTS[i + 1]) : TOTAL_AYAHS;
  const surahs: number[] = [];
  for (let n = 1; n <= 114; n++) {
    const sStart = OFFSETS[n - 1];
    const sEnd = sStart + AYAHS[n - 1];
    if (sStart < end && sEnd > start) surahs.push(n);
  }
  return { juz: i + 1, start, end, surahs };
});

/**
 * Memorised āyāt in a juz, given memorised counts per sūrah. Each sūrah's count is taken as its
 * first N āyāt, and only the part that falls inside the juz is counted.
 */
export function juzMemorised(juz: JuzSpan, memorised: Record<number, number>) {
  let total = 0;
  for (const n of juz.surahs) {
    const count = memorised[n] ?? 0;
    if (!count) continue;
    const from = OFFSETS[n - 1];
    const to = from + count;
    total += Math.max(0, Math.min(to, juz.end) - Math.max(from, juz.start));
  }
  return total;
}
