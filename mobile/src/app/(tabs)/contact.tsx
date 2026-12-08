import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import { Linking, Platform, Pressable, StyleSheet, View } from "react-native";
import Animated, { FadeInDown, FadeInRight } from "react-native-reanimated";
import { BrandBar } from "@/components/brand";
import { Footer } from "@/components/public";
import { useColors } from "@/components/theme";
import { Button, Field, Gap, Headline, Kicker, Notice, OptionList, Screen, Sheet, Txt, tap } from "@/components/ui";
import { INSTITUTE, studyAreas, whatsappUrl } from "@/lib/content";
import { radius, space } from "@/theme";

const steps = [
  { label: "Your details", title: "What should we call you?", copy: "Leave your details so we can reply personally." },
  { label: "Your study", title: "What would you like to explore?", copy: "Choose the area that feels closest. You can add context next." },
  { label: "Your question", title: "What’s on your mind?", copy: "Share as much or as little as you like." },
  { label: "Review", title: "Ready to reach out?", copy: "Take a moment to make sure everything looks right." },
];

function ContactRow({ icon, label, value, onPress }: { icon: React.ComponentProps<typeof Feather>["name"]; label: string; value: string; onPress?: () => void }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole={onPress ? "link" : "text"}
      disabled={!onPress}
      onPress={() => {
        tap();
        onPress?.();
      }}
      style={({ pressed }) => [{ flexDirection: "row", gap: space.lg, alignItems: "center", paddingVertical: space.lg, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line }, pressed && { opacity: 0.7 }]}
    >
      <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.surface, alignItems: "center", justifyContent: "center" }}>
        <Feather name={icon} size={18} color={c.accent} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Txt variant="kicker" faint>{label}</Txt>
        <Txt variant="bodyStrong">{value}</Txt>
      </View>
      {onPress ? <Feather name="arrow-up-right" size={17} color={c.muted} /> : null}
    </Pressable>
  );
}

export default function ContactScreen() {
  const c = useColors();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [enquiry, setEnquiry] = useState({ name: "", email: "", course: "", message: "" });
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const update = (field: keyof typeof enquiry, value: string) => {
    setEnquiry((current) => ({ ...current, [field]: value }));
    setError("");
    setSent(false);
  };

  const next = async () => {
    if (step === 0) {
      if (!enquiry.name.trim()) return setError("Please enter your name.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enquiry.email.trim())) return setError("Please enter a valid email address.");
    }
    if (step === 1 && !enquiry.course) return setError("Choose an area of study.");
    if (step === 2 && !enquiry.message.trim()) return setError("Please add a short message.");
    if (step < steps.length - 1) {
      setStep(step + 1);
      return;
    }
    const text = `Assalamu alaikum, I would like to enquire with Al-Raajih Institute.\n\nName: ${enquiry.name.trim()}\nEmail: ${enquiry.email.trim()}\nArea of study: ${enquiry.course}\nMessage: ${enquiry.message.trim()}`;
    await Linking.openURL(whatsappUrl(text));
    setSent(true);
  };

  const mapsUrl = Platform.select({
    ios: `http://maps.apple.com/?q=${encodeURIComponent(INSTITUTE.addressLines.join(", "))}`,
    default: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(INSTITUTE.addressLines.join(", "))}`,
  });

  return (
    <Screen tone="night" header={<BrandBar />} contentStyle={{ paddingBottom: 140 }}>
      <Animated.View entering={FadeInDown.duration(500)} style={{ paddingTop: space.xl, gap: space.md }}>
        <Kicker>Al-Raajih Institute / Contact</Kicker>
        <Headline lead={"Let’s begin\n"} em="with a question." variant="hero" />
        <Txt muted>Ask us about Qur’an or Arabic study. We’ll help you find the right next step.</Txt>
      </Animated.View>

      <View style={{ marginTop: space.xxl, padding: space.xl, borderRadius: radius.xl, backgroundColor: c.surface, gap: space.md, borderWidth: StyleSheet.hairlineWidth, borderColor: c.line }}>
        <Kicker index="01">Your enquiry</Kicker>
        <Txt variant="title">Tell us what brings you here.</Txt>
        <Txt muted variant="small">A few short steps help us understand what you’re looking for and reply with care.</Txt>
        <Button
          label="Start a conversation"
          iconRight="arrow-up-right"
          onPress={() => {
            setStep(0);
            setSent(false);
            setOpen(true);
          }}
          style={{ marginTop: space.sm }}
        />
        <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          <Feather name="message-circle" size={14} color={c.faint} />
          <Txt variant="small" faint style={{ flex: 1 }}>Your message opens in WhatsApp for you to review and send.</Txt>
        </View>
      </View>

      <Gap size={space.xxl} />
      <Kicker index="02">Direct contact</Kicker>
      <Gap size={space.sm} />
      <Headline lead="Speak with" em="the institute." variant="display" />
      <Gap size={space.lg} />
      <ContactRow icon="phone" label="WhatsApp" value={INSTITUTE.whatsappDisplay} onPress={() => Linking.openURL(whatsappUrl())} />
      <ContactRow icon="mail" label="Email" value={INSTITUTE.email} onPress={() => Linking.openURL(`mailto:${INSTITUTE.email}`)} />
      <ContactRow icon="map-pin" label="Visit" value={INSTITUTE.addressLines.join(", ")} onPress={() => mapsUrl && Linking.openURL(mapsUrl)} />
      <Txt variant="small" faint style={{ marginTop: space.md }}>For course questions, mention the course name in your message.</Txt>
      <Footer />

      <Sheet
        visible={open}
        onClose={() => setOpen(false)}
        kicker={`A note to Al-Raajih · ${String(step + 1).padStart(2, "0")} / 04`}
        title={steps[step].title}
        footer={
          <View style={{ flexDirection: "row", gap: space.md }}>
            {step > 0 ? <Button label="Back" kind="secondary" icon="arrow-left" onPress={() => setStep(step - 1)} /> : null}
            <Button label={step === steps.length - 1 ? "Open WhatsApp to send" : "Continue"} iconRight="arrow-right" onPress={() => void next()} style={{ flex: 1 }} />
          </View>
        }
      >
        <View style={{ flexDirection: "row", gap: 6 }}>
          {steps.map((s, i) => (
            <View key={s.label} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: i <= step ? c.accent : c.line }} />
          ))}
        </View>
        <Txt muted>{steps[step].copy}</Txt>
        <Animated.View key={step} entering={FadeInRight.duration(250)} style={{ gap: space.lg }}>
          {step === 0 ? (
            <>
              <Field label="Your name" value={enquiry.name} onChangeText={(v) => update("name", v)} autoComplete="name" textContentType="name" returnKeyType="next" />
              <Field label="Email address" value={enquiry.email} onChangeText={(v) => update("email", v)} autoComplete="email" keyboardType="email-address" autoCapitalize="none" textContentType="emailAddress" />
            </>
          ) : step === 1 ? (
            <OptionList options={studyAreas.map((a) => ({ value: a, label: a }))} value={enquiry.course || null} onChange={(v) => update("course", v)} />
          ) : step === 2 ? (
            <Field label="Your message" value={enquiry.message} onChangeText={(v) => update("message", v)} multiline placeholder="Tell us what you’d like help with…" />
          ) : (
            <View style={{ gap: space.md }}>
              {[
                ["Your name", enquiry.name],
                ["Email", enquiry.email],
                ["Study area", enquiry.course],
                ["Your message", enquiry.message],
              ].map(([label, value]) => (
                <View key={label} style={{ gap: 4, paddingBottom: space.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.line }}>
                  <Txt variant="kicker" faint>{label}</Txt>
                  <Txt>{value}</Txt>
                </View>
              ))}
              <Button label="Edit your details" kind="ghost" iconRight="edit-2" onPress={() => setStep(0)} />
            </View>
          )}
        </Animated.View>
        {error ? <Notice tone="danger">{error}</Notice> : null}
        {sent ? <Notice tone="success">Your message is ready in WhatsApp. Review and send it there; this form does not send it.</Notice> : null}
        {step === 0 ? <Txt variant="small" faint>Nothing is sent until you review it in WhatsApp.</Txt> : null}
      </Sheet>
    </Screen>
  );
}
