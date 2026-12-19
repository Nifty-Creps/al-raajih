import type { CourseId } from "@workspace/api-client-react";

/** Public institute content, kept in step with the web app's verified copy. */

export const INSTITUTE = {
  name: "Al-Raajih Institute",
  arabicName: "معهد الراجح لعلوم القراءات واللغة العربية",
  whatsappNumber: "447300031267",
  whatsappDisplay: "+44 7300 031267",
  email: "info@al-raajih.com",
  addressLines: ["519–521 Wembley High Road", "London HA0 2DH"],
  introVideoId: "YMDcV2ccw-U",
} as const;

export const images = {
  logo: require("../../assets/images/al-raajih-logo.png"),
  logoForest: require("../../assets/images/al-raajih-logo-forest.png"),
  emblem: require("../../assets/images/emblem.png"),
  manuscript: require("../../assets/images/atelier-ustadh-ibrahim-manuscript.png"),
  covers: {
    "tuhfatul-atfaal": require("../../assets/images/covers/tuhfatul-atfaal.webp"),
    jazariyyah: require("../../assets/images/covers/jazariyyah.webp"),
    "shatibiyya-durrah": require("../../assets/images/covers/shatibiyya-durrah.webp"),
    // No photo of its own yet: the manuscript plate until the institute supplies one.
    "bayna-yadayk": require("../../assets/images/atelier-ustadh-ibrahim-manuscript.png"),
  } as Record<CourseId, number>,
};

export type Scholar = {
  index: string;
  field: string;
  name: string;
  arabic: string;
  image: number;
  description: string;
};

export const scholars: Scholar[] = [
  {
    index: "01",
    field: "QUR’ANIC SCIENCES",
    name: "Sheikh Dr Mustafa al Asar",
    arabic: "الشيخ د. مصطفى الأعصر",
    image: require("../../assets/images/scholars/mustafa-al-asaar-corrected.png"),
    description:
      "Professor at Al-Azhar University in Tanta, specialising in Qur’anic and Islamic sciences and Arabic. He holds ijazah in the minor and major ways, supervises postgraduate research, and is an author.",
  },
  {
    index: "02",
    field: "QIRAA’AAT",
    name: "Sheikh Yunus Ghalbaan",
    arabic: "الشيخ محمد يونس غلبان الدسوقي",
    image: require("../../assets/images/scholars/muhammad-yunus-al-ghalban.png"),
    description:
      "Known for a short chain of transmission, ijazah in seven qira’at and a high isnad. A student of Sheikh Al-Fadili Abu Layla, he has granted ijazah to notable reciters.",
  },
  {
    index: "03",
    field: "ARABIC & BALAGHAH",
    name: "Dr Abdulrahmaan Fuudah",
    arabic: "الشيخ د. عبدالرحمن فودة",
    image: require("../../assets/images/scholars/abdulrahman-fooda.png"),
    description:
      "A scholar of Qur’anic and general balaghah, and professor of Arabic, Literary Criticism and Comparative Literature at Dar El Ulum, Cairo University. He authored Bustan El Huda and an index to Fath Al-Bari.",
  },
];

export const arabicTeachers = [
  { name: "Ustadh Ahmed Sameer", image: require("../../assets/images/teachers/ahmed-sameer.webp") },
  { name: "Ustadh Mohammad Ridwaan", image: require("../../assets/images/teachers/mohammad-ridwaan.webp") },
  { name: "Ustadh Muhammad Mahmoud", image: require("../../assets/images/teachers/muhammad-mahmoud.webp") },
  { name: "Sheikh Muhammad Lebeeb", image: require("../../assets/images/teachers/muhammad-lebeeb.webp") },
];

export const quranTeachers = [
  { name: "Shaykh Yusuf N", initials: "YN" },
  { name: "Abdul-Rahman H", initials: "AH" },
  { name: "Musa Q", initials: "MQ" },
  { name: "Ibrahim Q", initials: "IQ" },
];

export type PublicCourse = {
  id: CourseId;
  number: string;
  title: string;
  teacher: string;
  detail: string;
  action: string;
  arabic?: string;
  /** Full-course price shown at checkout; leave out until the institute sets one. */
  fee?: string;
  /** One line for the course page, under the title. */
  blurb?: string;
};

export const publicCourses: PublicCourse[] = [
  {
    id: "tuhfatul-atfaal",
    number: "01",
    title: "Tuhfatul Atfaal",
    teacher: "Ustadh Ibrahim",
    detail: "Weekly · Begins 17 October · £45",
    action: "View course and enrol",
    arabic: "تُحْفَةُ الأَطْفَال",
    fee: "£45",
    blurb: "The foundational poem of tajwīd, line by line.",
  },
  {
    id: "jazariyyah",
    number: "02",
    title: "Jazariyyah",
    teacher: "Ustadh Abdul-Rahman",
    detail: "Further course details forthcoming",
    action: "Ask about this course",
    arabic: "الجزرية",
    blurb: "Ibn al-Jazarī’s poem on the rules of recitation.",
  },
  {
    id: "shatibiyya-durrah",
    number: "03",
    title: "Shatibiyya + Durrah",
    teacher: "Shaykh Yusuf",
    detail: "Further course details forthcoming",
    action: "Ask about this course",
    arabic: "الشاطبية والدرة",
    blurb: "The poems of the seven and ten qirāʾāt.",
  },
  {
    id: "bayna-yadayk",
    number: "04",
    title: "Bayna Yadayk",
    teacher: "Al-Raajih Institute",
    detail: "Arabic language · Book 1",
    action: "View course",
    arabic: "العربية بين يديك",
    blurb: "Arabic from the first word, with the Bayna Yadayk series.",
  },
];

export const tuhfatul = {
  fee: "£45",
  begins: "17 October",
  cadence: "Weekly",
  description: "Study the poem’s core tajwīd rules in a guided sharḥ.",
  studyIntro: "A live, guided walkthrough of Tuhfatul Atfaal, made simple and practical.",
  topics: [
    { index: "01", label: "THE POEM", title: "Tuhfatul Atfaal", copy: "A clear, accessible explanation of the poem’s verses." },
    { index: "02", label: "THE RULES", title: "Learn the rules", copy: "The foundational rules of tajweed, understood clearly." },
    { index: "03", label: "IN PRACTICE", title: "Apply them with confidence", copy: "Practical guidance on applying tajweed when reading the Qur’an." },
  ],
  bankDetails: [
    { label: "Account name", value: "Ibrahim Q" },
    { label: "Sort code", value: "04-29-09" },
    { label: "Account number", value: "79427154" },
    { label: "Payment reference", value: "Course" },
  ],
};

export type Stage = { number: string; title: string; copy: string };

export const pathways: Record<"quran" | "arabic", { tag: string; label: string; arabic: string; description: string; stages: Stage[] }> = {
  quran: {
    tag: "PATHWAY 01",
    label: "Qur’an studies",
    arabic: "القرآن",
    description: "Seven stages from the essentials of reading through the recitation traditions.",
    stages: [
      { number: "01", title: "Qaaidah Essentials", copy: "Begin with the foundations of reading and pronunciation." },
      { number: "02", title: "Tajweed Foundations", copy: "Develop the foundational rules and their application in recitation." },
      { number: "03", title: "Memorisation / Hifdh", copy: "Build a guided practice in memorisation and revision." },
      { number: "04", title: "Advanced Tajweed", copy: "Study the mutoon: Tuhfatul Atfaal, Salsabil Al-Shafi and Al-Jazariyyah." },
      { number: "05", title: "Ijaza Program [Hafs]", copy: "A pathway in the Hafs recitation tradition." },
      { number: "06", title: "Qir’aat Ashr—Foundations", copy: "Begin study of the ten recitations." },
      { number: "07", title: "Complete Ijazah Program", copy: "Qiraa’aat Al-Ashr through the study of mutoon." },
    ],
  },
  arabic: {
    tag: "PATHWAY 02",
    label: "Arabic studies",
    arabic: "العربية",
    description: "Three stages, from foundational Arabic to advanced linguistics.",
    stages: [
      { number: "01", title: "Foundational & Essentials", copy: "Build a foundation in Arabic language study." },
      { number: "02", title: "Advanced Linguistics", copy: "Progress to advanced linguistic study." },
      { number: "03", title: "Advanced Plus Study", copy: "Continue into the advanced plus stage." },
    ],
  },
};

export const plans = [
  { title: "Essential", pace: "2 sessions / week", points: ["Grouped study and 1-1", "Progress tracking"] },
  { title: "Engaged", pace: "2–3 sessions / week", points: ["1-1 available", "Flexible scheduling"] },
  { title: "Committed", pace: "3–5 sessions / week", points: ["Personalised roadmap", "1-1 available", "Flexible scheduling"] },
];

export const studyAreas = [
  "Qur’an studies",
  "Arabic studies",
  "Private lessons",
  "Tuhfatul Atfaal",
  "Jazariyyah",
  "Shatibiyya + Durrah",
  "Study plans and fees",
  "Other enquiry",
];

export const hadiths = [
  {
    topic: "THE QUR’AN · LEARNING AND TEACHING",
    arabic: "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ",
    translation: "The best among you are those who learn the Qur’an and teach it.",
    citation: "Sahih al-Bukhari 5027",
  },
  {
    topic: "SEEKING KNOWLEDGE",
    arabic: "مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ",
    translation: "He who treads the path in search of knowledge, Allah would make that path easy, leading to Paradise for him.",
    citation: "Sahih Muslim 2699a",
  },
  {
    topic: "UNDERSTANDING THE RELIGION",
    arabic: "مَنْ يُرِدِ اللَّهُ بِهِ خَيْرًا يُفَقِّهْهُ فِي الدِّينِ",
    translation: "If Allah wants to do good to a person, He makes him comprehend the religion.",
    citation: "Sahih al-Bukhari 71",
  },
] as const;

export const COURSE_TITLES: Record<CourseId, string> = {
  "tuhfatul-atfaal": "Tuhfatul Atfaal",
  jazariyyah: "Jazariyyah",
  "shatibiyya-durrah": "Shatibiyya + Durrah",
  "bayna-yadayk": "Al-Arabiyyah Bayna Yadayk",
};

export function whatsappUrl(message?: string) {
  const base = `https://wa.me/${INSTITUTE.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
