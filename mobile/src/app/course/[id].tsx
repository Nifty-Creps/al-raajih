import { Feather } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { Linking, ScrollView, StyleSheet, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import type { CourseId } from "@workspace/api-client-react";
import { ToneProvider, useColors } from "@/components/theme";
import { Ambient, Button, CheckRow, Field, Gap, Headline, IconButton, Kicker, Notice, Txt } from "@/components/ui";
import { images, publicCourses, tuhfatul, whatsappUrl } from "@/lib/content";
import { courseAccents, fonts, palette, radius, space, tones } from "@/theme";

function Hero({ id }: { id: CourseId }) {
  const insets = useSafeAreaInsets();
  const course = publicCourses.find((item) => item.id === id)!;
  const image = id === "tuhfatul-atfaal" ? images.manuscript : images.covers[id];
  return (
    <View style={{ height: 430 + insets.top }}>
      <Image source={image} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
      <LinearGradient colors={["rgba(14,15,17,0.55)", "rgba(14,15,17,0.15)", "rgba(14,15,17,0.92)"]} locations={[0, 0.4, 1]} style={StyleSheet.absoluteFill} />
      <View style={{ position: "absolute", top: insets.top + space.sm, left: space.lg, right: space.lg, flexDirection: "row", justifyContent: "space-between" }}>
        <IconButton name="chevron-left" label="All courses" onPress={() => (router.canGoBack() ? router.back() : router.replace("/courses"))} />
        <View style={{ paddingHorizontal: 12, height: 32, borderRadius: 16, backgroundColor: "rgba(14,15,17,0.55)", justifyContent: "center", alignSelf: "center" }}>
          <Txt variant="kicker" color={palette.ivory}>Course {course.number} / 03</Txt>
        </View>
      </View>
      <Animated.View entering={FadeInDown.duration(500)} style={{ position: "absolute", left: space.xl, right: space.xl, bottom: space.xl, gap: space.sm }}>
        {course.arabic ? <Txt variant="arabic" color={palette.brass} style={{ fontSize: 30, lineHeight: 44, alignSelf: "flex-start" }}>{course.arabic}</Txt> : null}
        <Txt variant="hero" color={palette.ivory}>{course.title}</Txt>
        <Txt color={palette.mist}>A course with {course.teacher}.</Txt>
      </Animated.View>
    </View>
  );
}

function Enrolment() {
  const c = useColors();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [paid, setPaid] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; email?: string; payment?: string }>({});
  const [status, setStatus] = useState("");
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await Clipboard.setStringAsync(tuhfatul.bankDetails.map(({ label, value }) => `${label}: ${value}`).join("\n"));
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
  };

  const submit = async () => {
    const next: typeof errors = {};
    if (name.trim().length < 2 || name.trim().length > 120) next.name = "Enter your name (2 to 120 characters).";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = "Enter a valid email address.";
    if (!paid) next.payment = "Complete the transfer before contacting the institute.";
    setErrors(next);
    if (Object.keys(next).length) return;
    const message = [
      "Assalamu alaikum, I have sent the £45 bank transfer for Tuhfatul Atfaal.",
      `Full name: ${name.trim()}`,
      `Email: ${email.trim()}`,
      "Amount transferred: £45",
      "Payment reference used: Course",
      "Please verify receipt and confirm my enrolment.",
    ].join("\n");
    await Linking.openURL(whatsappUrl(message));
    setStatus("WhatsApp opened with your payment confirmation. Review the message and tap Send.");
  };

  return (
    <View style={{ gap: space.lg }}>
      <Kicker index="02">Enrolment</Kicker>
      <Headline lead={"Enrol by\n"} em="bank transfer." variant="display" />
      <Txt muted>Use the account details below to pay. Once the transfer is sent, notify the institute on WhatsApp.</Txt>

      <View style={{ borderRadius: radius.xl, backgroundColor: c.raised, borderWidth: StyleSheet.hairlineWidth, borderColor: c.line, overflow: "hidden" }}>
        <View style={{ padding: space.xl, flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", backgroundColor: palette.forest }}>
          <View style={{ gap: 4 }}>
            <Txt variant="kicker" color={palette.brass}>Course payment</Txt>
            <Txt variant="title" color={palette.paper}>Tuhfatul Atfaal</Txt>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Txt variant="kicker" color="rgba(245,241,232,0.6)">One-time fee</Txt>
            <Txt variant="display" color={palette.paper}>{tuhfatul.fee}</Txt>
          </View>
        </View>
        <View style={{ paddingHorizontal: space.xl }}>
          {tuhfatul.bankDetails.map(({ label, value }, index) => (
            <View key={label} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: space.lg, borderTopWidth: index ? StyleSheet.hairlineWidth : 0, borderTopColor: c.line }}>
              <Txt variant="small" muted>{label}</Txt>
              <Txt selectable style={{ fontFamily: fonts.monoMedium, fontSize: 14 }}>{value}</Txt>
            </View>
          ))}
        </View>
        <View style={{ padding: space.lg, paddingTop: 0 }}>
          <Button label={copied ? "Copied" : "Copy transfer details"} icon={copied ? "check" : "copy"} kind="secondary" onPress={() => void copy()} />
        </View>
      </View>

      <View style={{ gap: space.sm }}>
        {["Transfer using the bank details above.", "Once it’s sent, use the form below to notify the institute."].map((step, i) => (
          <View key={step} style={{ flexDirection: "row", gap: space.md, alignItems: "center" }}>
            <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 1, borderColor: c.accent, alignItems: "center", justifyContent: "center" }}>
              <Txt variant="kicker" accent>{i + 1}</Txt>
            </View>
            <Txt variant="small" style={{ flex: 1 }}>{step}</Txt>
          </View>
        ))}
      </View>

      <Field label="Full name" value={name} onChangeText={(v) => { setName(v); setErrors((e) => ({ ...e, name: undefined })); }} error={errors.name} autoComplete="name" textContentType="name" />
      <Field label="Email address" value={email} onChangeText={(v) => { setEmail(v); setErrors((e) => ({ ...e, email: undefined })); }} error={errors.email} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
      <View>
        <CheckRow checked={paid} onToggle={() => { setPaid((p) => !p); setErrors((e) => ({ ...e, payment: undefined })); setStatus(""); }} label="I have sent the bank transfer" description="and am ready to notify the institute." />
        {errors.payment ? <Txt variant="small" color={c.danger}>{errors.payment}</Txt> : null}
      </View>
      <Txt variant="small" faint>Your name and email appear only in the prefilled WhatsApp message. Review it and tap Send; staff will confirm your place after verifying receipt.</Txt>
      <Button label="Notify the institute on WhatsApp" icon="message-circle" onPress={() => void submit()} />
      {status ? <Notice tone="success">{status}</Notice> : null}
    </View>
  );
}

function TuhfatulPage() {
  const c = tones.paper;
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [enrolY, setEnrolY] = useState(0);
  const insets = useSafeAreaInsets();
  return (
    <ToneProvider tone="paper">
      <StatusBar style="light" />
      <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Ambient />
      <ScrollView ref={scrollRef} style={{ flex: 1, backgroundColor: "transparent" }} contentContainerStyle={{ paddingBottom: insets.bottom + space.xxxl }} keyboardShouldPersistTaps="handled">
        <Hero id="tuhfatul-atfaal" />
        <View style={{ padding: space.xl, gap: space.xl }}>
          <Txt variant="title">{tuhfatul.description}</Txt>
          <View style={{ flexDirection: "row", borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: c.line, backgroundColor: c.surface }}>
            {[
              ["Lessons", tuhfatul.cadence],
              ["Begins", tuhfatul.begins],
              ["Course fee", tuhfatul.fee],
            ].map(([label, value], index) => (
              <View key={label} style={{ flex: 1, padding: space.lg, gap: 4, borderLeftWidth: index ? StyleSheet.hairlineWidth : 0, borderLeftColor: c.line }}>
                <Txt variant="kicker" faint>{label}</Txt>
                <Txt variant="heading">{value}</Txt>
              </View>
            ))}
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space.md }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: palette.forest, alignItems: "center", justifyContent: "center" }}>
              <Txt variant="title" color={palette.brass}>I</Txt>
            </View>
            <View>
              <Txt variant="kicker" faint>Instructor</Txt>
              <Txt variant="heading">Ustadh Ibrahim</Txt>
            </View>
          </View>
          <Button label="Enrol by bank transfer" iconRight="arrow-down" onPress={() => scrollRef.current?.scrollTo({ y: enrolY, animated: true })} />

          <View style={{ gap: space.lg, marginTop: space.lg }}>
            <Kicker index="01">The course</Kicker>
            <Headline lead="What you’ll" em="study." variant="display" />
            <Txt muted>{tuhfatul.studyIntro}</Txt>
            {tuhfatul.topics.map((topic) => (
              <View key={topic.index} style={{ paddingVertical: space.lg, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line, gap: 6 }}>
                <View style={{ flexDirection: "row", gap: space.md }}>
                  <Txt variant="kicker" accent>{topic.index}</Txt>
                  <Txt variant="kicker" faint>{topic.label}</Txt>
                </View>
                <Txt variant="title">{topic.title}</Txt>
                <Txt muted>{topic.copy}</Txt>
              </View>
            ))}
          </View>
          <View onLayout={(e) => setEnrolY(e.nativeEvent.layout.y + 430 + insets.top)}>
            <Enrolment />
          </View>
        </View>
      </ScrollView>
      </View>
    </ToneProvider>
  );
}

function AnnouncementPage({ id }: { id: CourseId }) {
  const course = publicCourses.find((item) => item.id === id)!;
  const accent = courseAccents[id];
  const c = useColors();
  const insets = useSafeAreaInsets();
  const message = `Assalamu alaikum, I would like to enquire about the ${course.title} course with Al-Raajih Institute. Please share details when available.`;
  return (
    <ToneProvider tone="night">
      <StatusBar style={c.statusBar} />
      <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Ambient />
      <ScrollView style={{ flex: 1, backgroundColor: "transparent" }} contentContainerStyle={{ paddingBottom: insets.bottom + space.xxxl }}>
        <Hero id={id} />
        <View style={{ padding: space.xl, gap: space.xl }}>
          <View style={{ borderRadius: radius.xl, borderWidth: 1, borderColor: accent.deep, padding: space.xl, gap: space.lg, backgroundColor: c.surface }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Txt variant="kicker" color={accent.accent}>Course overview</Txt>
              <Feather name="book-open" size={20} color={accent.accent} />
            </View>
            <Txt variant="display">{course.title}</Txt>
            <View style={{ flexDirection: "row", gap: space.md, alignItems: "center" }}>
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: accent.deep, alignItems: "center", justifyContent: "center" }}>
                <Feather name="user" size={17} color={palette.ivory} />
              </View>
              <View>
                <Txt variant="kicker" faint>Teacher</Txt>
                <Txt variant="heading">{course.teacher}</Txt>
              </View>
            </View>
            <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: accent.accent }} />
              <Txt variant="small" muted>Further course details forthcoming</Txt>
            </View>
          </View>
          <View style={{ gap: space.md }}>
            <Kicker index="01" color={accent.accent}>Your next step</Kicker>
            <Headline lead={"Ask us about\n"} em={`${course.title}.`} variant="display" emColor={accent.accent} />
            <Txt muted>Send a message to the institute for the latest confirmed course information. We’ll be glad to help you take it from there.</Txt>
          </View>
          <Button label="Enquire on WhatsApp" icon="message-circle" color={accent.accent} onPress={() => void Linking.openURL(whatsappUrl(message))} />
          <Txt variant="small" faint center>A message will be ready for you to review and send.</Txt>
        </View>
      </ScrollView>
      </View>
    </ToneProvider>
  );
}

export default function CourseDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = useColors();
  if (id === "tuhfatul-atfaal") return <TuhfatulPage />;
  if (id === "jazariyyah" || id === "shatibiyya-durrah") return <AnnouncementPage id={id} />;
  return (
    <ToneProvider tone="night">
      <View style={{ flex: 1, backgroundColor: c.bg, alignItems: "center", justifyContent: "center", padding: space.xl, gap: space.lg }}>
        <Txt variant="title" center>We couldn’t find that course.</Txt>
        <Button label="See all courses" onPress={() => router.replace("/courses")} />
      </View>
    </ToneProvider>
  );
}
