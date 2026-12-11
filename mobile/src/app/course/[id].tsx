import { Feather } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { Linking, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { useContentWidth } from "@/features/frame";
import Animated, { useAnimatedRef, useScrollOffset } from "react-native-reanimated";
import { CourseHero, Facts, InkAct, StudyRail } from "@/features/course-craft";
import { ScrollCraft } from "@/features/scroll-craft";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import type { CourseId } from "@workspace/api-client-react";
import { ToneProvider, useColors } from "@/components/theme";
import { Ambient, Button, CheckRow, Field, Gap, Headline, IconButton, Kicker, Notice, Txt } from "@/components/ui";
import { images, publicCourses, tuhfatul, whatsappUrl } from "@/lib/content";
import { courseAccents, fonts, palette, radius, space, tones } from "@/theme";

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

  const wide = useWindowDimensions().width >= 1000;
  const steps = (
      <View style={{ gap: space.sm }}>
        {["Transfer the fee using the bank details.", "Once it’s sent, notify the institute with the form."].map((step, i) => (
          <View key={step} style={{ flexDirection: "row", gap: space.md, alignItems: "center" }}>
            <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 1, borderColor: c.accent, alignItems: "center", justifyContent: "center" }}>
              <Txt variant="kicker" accent>{i + 1}</Txt>
            </View>
            <Txt variant="small" style={{ flex: 1 }}>{step}</Txt>
          </View>
        ))}
      </View>
  );
  const intro = (
    <View style={{ gap: space.lg }}>
      <Headline lead={"Enrol by\n"} em="bank transfer." variant="display" />
      <Txt muted>Use the account details below to pay. Once the transfer is sent, notify the institute on WhatsApp.</Txt>
      {wide ? steps : null}
    </View>
  );

  return (
    <View style={wide ? { flexDirection: "row", gap: 64, alignItems: "flex-start" } : { gap: space.lg }}>
      <View style={wide ? { flex: 0.85, paddingTop: space.sm } : undefined}>{intro}</View>
      <View style={wide ? { flex: 1.15, gap: space.lg } : { gap: space.lg }}>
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

      {wide ? null : steps}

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
    </View>
  );
}

function useCourseScroll() {
  const ref = useAnimatedRef<Animated.ScrollView>();
  const y = useScrollOffset(ref);
  return { ref, y };
}

function TuhfatulPage() {
  const c = useColors();
  const { ref, y } = useCourseScroll();
  const [enrolY, setEnrolY] = useState(0);
  const insets = useSafeAreaInsets();
  const { gutter } = useContentWidth();
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar style="light" />
      <Ambient />
      <ScrollCraft y={y}>
        <Animated.ScrollView ref={ref} scrollEventThrottle={16} style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + space.xxxl }} keyboardShouldPersistTaps="handled">
          <CourseHero title="Tuhfatul Atfaal" arabic="تُحْفَةُ الأَطْفَال" teacher="Ustadh Ibrahim" plate={images.manuscript} detail={images.covers["tuhfatul-atfaal"]} cta="Enrol for £45" onCta={() => ref.current?.scrollTo({ y: enrolY, animated: true })} />
          <InkAct arabic="تُحْفَةُ الأَطْفَال" lines={["Composed by Imām Sulaymān al-Jamzūrī.", "Sixty-one lines on the rules of tajwīd.", "Learnt line by line, in a guided sharḥ."]} />
          <StudyRail intro={tuhfatul.studyIntro} topics={tuhfatul.topics.map((t) => ({ label: t.label, title: t.title, copy: t.copy }))} />
          <Facts items={[{ label: "Lessons", value: tuhfatul.cadence }, { label: "Begins", value: tuhfatul.begins }, { label: "Course fee", value: tuhfatul.fee }]} teacher="Ustadh Ibrahim" />
          <View style={{ paddingHorizontal: space.xl + gutter, paddingTop: gutter ? 24 : 0 }} onLayout={(e) => setEnrolY(e.nativeEvent.layout.y - insets.top - space.lg)}>
            <Enrolment />
          </View>
        </Animated.ScrollView>
      </ScrollCraft>
    </View>
  );
}

function AnnouncementPage({ id }: { id: CourseId }) {
  const course = publicCourses.find((item) => item.id === id)!;
  const c = useColors();
  const { ref, y } = useCourseScroll();
  const [askY, setAskY] = useState(0);
  const insets = useSafeAreaInsets();
  const { gutter } = useContentWidth();
  const message = `Assalamu alaikum, I would like to enquire about the ${course.title} course with Al-Raajih Institute. Please share details when available.`;
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar style="light" />
      <Ambient />
      <ScrollCraft y={y}>
        <Animated.ScrollView ref={ref} scrollEventThrottle={16} style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + space.xxxl }}>
          <CourseHero title={course.title} arabic={course.arabic} teacher={course.teacher} plate={images.covers[id]} detail={id === "jazariyyah" ? images.covers["shatibiyya-durrah"] : images.covers.jazariyyah} cta="Ask about this course" onCta={() => ref.current?.scrollTo({ y: askY, animated: true })} />
          {course.arabic ? <InkAct arabic={course.arabic} lines={[`Taught by ${course.teacher}.`, "Dates and fees are being finalised.", "Ask us, and we’ll keep you posted."]} /> : null}
          <View style={{ padding: space.xl, gap: space.lg, paddingTop: 72, width: "100%", maxWidth: gutter ? 760 + 2 * space.xl : undefined, alignSelf: "center" }} onLayout={(e) => setAskY(e.nativeEvent.layout.y)}>
            <Headline lead={"Ask us about\n"} em={`${course.title}.`} variant="display" />
            <Txt muted>Send a message to the institute for the latest confirmed course information. We’ll be glad to help you take it from there.</Txt>
            <Button label="Enquire on WhatsApp" icon="message-circle" onPress={() => void Linking.openURL(whatsappUrl(message))} />
            <Txt variant="small" faint center>A message will be ready for you to review and send.</Txt>
          </View>
        </Animated.ScrollView>
      </ScrollCraft>
    </View>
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
