import { Feather } from "@/components/icon";
import * as Clipboard from "expo-clipboard";
import { useState } from "react";
import { Linking, StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import type { CourseId } from "@workspace/api-client-react";
import { useColors } from "@/components/theme";
import { Button, Field, Notice, Sheet, Txt, success, tap } from "@/components/ui";
import { publicCourses, tuhfatul, whatsappUrl } from "@/lib/content";
import { accentFor, fonts, radius, space } from "@/theme";

type Step = "summary" | "pay" | "confirm" | "done";

const STEPS: { step: Step; label: string }[] = [
  { step: "summary", label: "Course" },
  { step: "pay", label: "Payment" },
  { step: "confirm", label: "Confirm" },
];

function Stepper({ step, accent }: { step: Step; accent: string }) {
  const c = useColors();
  const at = step === "done" ? 3 : STEPS.findIndex((s) => s.step === step);
  return (
    <View style={{ flexDirection: "row", gap: space.sm }}>
      {STEPS.map((s, i) => (
        <View key={s.step} style={{ flex: 1, gap: 6 }}>
          <View style={{ height: 3, borderRadius: 2, backgroundColor: i <= at ? accent : c.line }} />
          <Txt variant="caption" color={i === at ? c.text : c.faint} style={{ fontFamily: fonts.monoMedium, fontSize: 9.5, letterSpacing: 1.2 }}>{`0${i + 1} ${s.label.toUpperCase()}`}</Txt>
        </View>
      ))}
    </View>
  );
}

/**
 * "Unlock full course" checkout. For now payment is a UK bank transfer: the details only appear
 * inside this sheet, then the learner confirms on WhatsApp and staff unlock the course.
 */
export function CheckoutSheet({ courseId, lessonCount, onClose }: { courseId: CourseId; lessonCount: number; onClose: () => void }) {
  const c = useColors();
  const course = publicCourses.find((p) => p.id === courseId)!;
  const accent = accentFor(courseId);
  const [step, setStep] = useState<Step>("summary");
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const reference = `${course.title.split(/\s+/)[0]}`.slice(0, 18);
  const bank = tuhfatul.bankDetails.map((row) => (row.label === "Payment reference" ? { ...row, value: reference } : row));

  const copy = async () => {
    await Clipboard.setStringAsync(bank.map(({ label, value }) => `${label}: ${value}`).join("\n"));
    tap();
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
  };

  const confirm = async () => {
    const next: typeof errors = {};
    if (name.trim().length < 2) next.name = "Enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = "Enter a valid email address.";
    setErrors(next);
    if (Object.keys(next).length) return;
    const message = [
      `Assalamu alaikum, I have sent the ${course.fee ?? ""} bank transfer for ${course.title}.`.replace("  ", " "),
      `Full name: ${name.trim()}`,
      `Email: ${email.trim()}`,
      `Payment reference: ${reference}`,
      "Please confirm and unlock the full course for me.",
    ].join("\n");
    await Linking.openURL(whatsappUrl(message));
    success();
    setStep("done");
  };

  const enquire = () =>
    void Linking.openURL(whatsappUrl(`Assalamu alaikum, I would like to unlock the full ${course.title} course. Could you share the fee and how to pay?`));

  const included = [
    { icon: "play-circle" as const, text: lessonCount ? `All ${lessonCount} lessons, unit by unit` : "Every lesson as it’s published" },
    { icon: "radio" as const, text: "Live classes with your teacher" },
    { icon: "message-circle" as const, text: "Message your teacher any time" },
    { icon: "folder" as const, text: "Course files and class discussion" },
  ];

  return (
    <Sheet visible onClose={onClose} kicker="Unlock full course" title={course.title}>
      <View style={{ gap: space.xl }}>
        <Stepper step={step} accent={accent.accent} />

        {step === "summary" ? (
          <Animated.View key="summary" entering={FadeInDown.duration(300)} style={{ gap: space.xl }}>
            <View style={{ borderRadius: radius.xl, borderWidth: 1, borderColor: c.line, backgroundColor: c.surface, overflow: "hidden" }}>
              <View style={{ padding: space.xl, flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: space.lg }}>
                <View style={{ flex: 1, gap: 4 }}>
                  {course.arabic ? <Txt style={{ fontFamily: fonts.arabic, fontSize: 24, lineHeight: 38, color: c.text, textAlign: "left" }}>{course.arabic}</Txt> : null}
                  <Txt variant="small" muted>{course.teacher}</Txt>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Txt variant="caption" faint style={{ fontFamily: fonts.monoMedium, fontSize: 9.5, letterSpacing: 1.2 }}>{course.fee ? "ONE-TIME FEE" : "FEE"}</Txt>
                  <Txt variant="display" style={{ fontSize: course.fee ? 36 : 20, lineHeight: course.fee ? 42 : 28 }}>{course.fee ?? "On request"}</Txt>
                </View>
              </View>
              {included.map((item) => (
                <View key={item.text} style={{ flexDirection: "row", alignItems: "center", gap: space.md, paddingHorizontal: space.xl, paddingVertical: 14, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line }}>
                  <Feather name={item.icon} size={16} color={accent.accent} />
                  <Txt variant="small" style={{ flex: 1 }}>{item.text}</Txt>
                </View>
              ))}
            </View>
            {course.fee ? (
              <Button label="Continue to payment" iconRight="arrow-right" onPress={() => { tap(); setStep("pay"); }} />
            ) : (
              <>
                <Button label="Ask for the fee on WhatsApp" icon="message-circle" onPress={enquire} />
                <Txt variant="small" faint center>The fee for this course is being finalised. We’ll reply with it and how to pay.</Txt>
              </>
            )}
          </Animated.View>
        ) : step === "pay" ? (
          <Animated.View key="pay" entering={FadeInDown.duration(300)} style={{ gap: space.lg }}>
            <Txt muted>Pay {course.fee} by bank transfer from your banking app, using the details below.</Txt>
            <View style={{ borderRadius: radius.xl, borderWidth: 1, borderColor: c.line, backgroundColor: c.surface, paddingHorizontal: space.xl }}>
              {bank.map(({ label, value }, i) => (
                <View key={label} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: space.lg, borderTopWidth: i ? StyleSheet.hairlineWidth : 0, borderTopColor: c.line }}>
                  <Txt variant="small" muted>{label}</Txt>
                  <Txt selectable style={{ fontFamily: fonts.monoMedium, fontSize: 14, color: c.text }}>{value}</Txt>
                </View>
              ))}
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: space.lg, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line }}>
                <Txt variant="small" muted>Amount</Txt>
                <Txt style={{ fontFamily: fonts.monoMedium, fontSize: 14, color: c.text }}>{course.fee}</Txt>
              </View>
            </View>
            <Button label={copied ? "Copied" : "Copy bank details"} icon={copied ? "check" : "copy"} kind="secondary" onPress={() => void copy()} />
            <Button label="I’ve sent the transfer" iconRight="arrow-right" onPress={() => { tap(); setStep("confirm"); }} />
            <Button label="Back" kind="ghost" compact onPress={() => setStep("summary")} />
          </Animated.View>
        ) : step === "confirm" ? (
          <Animated.View key="confirm" entering={FadeInDown.duration(300)} style={{ gap: space.lg }}>
            <Txt muted>Tell us who paid so staff can match the transfer and unlock the course.</Txt>
            <Field label="Full name" value={name} onChangeText={(v) => { setName(v); setErrors((e) => ({ ...e, name: undefined })); }} error={errors.name} autoComplete="name" textContentType="name" />
            <Field label="Email address" value={email} onChangeText={(v) => { setEmail(v); setErrors((e) => ({ ...e, email: undefined })); }} error={errors.email} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
            <Button label="Confirm on WhatsApp" icon="message-circle" onPress={() => void confirm()} />
            <Txt variant="small" faint center>A message opens with these details for you to review and send.</Txt>
            <Button label="Back" kind="ghost" compact onPress={() => setStep("pay")} />
          </Animated.View>
        ) : (
          <Animated.View key="done" entering={FadeIn.duration(300)} style={{ alignItems: "center", gap: space.md, paddingVertical: space.xl }}>
            <View style={{ width: 64, height: 64, borderRadius: 32, alignItems: "center", justifyContent: "center", backgroundColor: accent.soft }}>
              <Feather name="check" size={28} color={accent.accent} />
            </View>
            <Txt variant="title" center>JazākAllāhu khayran</Txt>
            <Txt muted center>Once staff confirm your transfer, the full course unlocks on your account. Sign in to the Al-Raajih app with the email you gave.</Txt>
            <Notice tone="success">Didn’t send the WhatsApp message? Go back and tap Confirm again.</Notice>
            <Button label="Done" onPress={onClose} />
          </Animated.View>
        )}
      </View>
    </Sheet>
  );
}
