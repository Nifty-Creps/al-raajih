/**
 * Contact in the landing page's language: one calm form on the page (no pop-up sheet),
 * read top to bottom — what about, who you are, your question — then WhatsApp opens with
 * the message ready to review. Below it, the three direct ways to reach the institute.
 */
import { readablePad } from "./frame";
import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import { Linking, Platform, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { tap } from "@/components/ui";
import { INSTITUTE, studyAreas, whatsappUrl } from "@/lib/content";
import { fonts } from "@/theme";
import { useCraft } from "./scroll-craft";
import { useSite } from "./visitor";

function useWide() {
  return useCraft().vw >= 700;
}

function StepHead({ n, title }: { n: string; title: string }) {
  const p = useSite();
  const wide = useWide();
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ fontFamily: fonts.mono, fontSize: 9.5, letterSpacing: 2, color: p.accent }}>{n}</Text>
      <Text style={{ fontFamily: fonts.display, fontSize: wide ? 30 : 24, lineHeight: wide ? 36 : 29, letterSpacing: wide ? -1 : -0.6, color: p.text }}>{title}</Text>
    </View>
  );
}

function Input({ label, ...rest }: TextInputProps & { label: string }) {
  const p = useSite();
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ fontFamily: fonts.mono, fontSize: 9, letterSpacing: 1.6, color: p.muted }}>{label.toUpperCase()}</Text>
      <TextInput
        {...rest}
        onFocus={(e) => {
          setFocus(true);
          rest.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocus(false);
          rest.onBlur?.(e);
        }}
        placeholderTextColor={p.muted}
        style={[
          { fontFamily: fonts.body, fontSize: 16, color: p.text, paddingVertical: 12, borderBottomWidth: focus ? 2 : 1, borderBottomColor: focus ? p.accent : p.line, minHeight: rest.multiline ? 120 : undefined, textAlignVertical: rest.multiline ? "top" : "auto" },
          Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : null,
        ]}
      />
    </View>
  );
}

export function EnquiryForm() {
  const p = useSite();
  const wide = useWide();
  const { ww } = useCraft();
  const [area, setArea] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const send = async () => {
    if (!area) return setError("Choose what your question is about.");
    if (!name.trim()) return setError("Please add your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("Please add a valid email address.");
    if (!message.trim()) return setError("Please add a short message.");
    setError("");
    const text = `Assalamu alaikum, I would like to enquire with Al-Raajih Institute.\n\nName: ${name.trim()}\nEmail: ${email.trim()}\nArea of study: ${area}\nMessage: ${message.trim()}`;
    await Linking.openURL(whatsappUrl(text));
    setSent(true);
  };

  const gap = wide ? 52 : 40;
  return (
    <View style={{ paddingHorizontal: readablePad(ww, 920, wide ? 40 : 24), paddingTop: wide ? 72 : 56, gap }}>
      <View style={{ gap: 18 }}>
        <StepHead n="01" title="What would you like to ask about?" />
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {studyAreas.map((a) => {
            const on = a === area;
            return (
              <Pressable
                key={a}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                onPress={() => {
                  tap();
                  setArea(a);
                  setError("");
                }}
                style={({ pressed }) => ({ paddingVertical: 10, paddingHorizontal: 14, borderWidth: 1, borderColor: on ? p.action : p.line, backgroundColor: on ? p.action : "transparent", opacity: pressed ? 0.8 : 1 })}
              >
                <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 14, color: on ? p.onAction : p.text }}>{a}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={{ gap: 22 }}>
        <StepHead n="02" title="Who should we reply to?" />
        <View style={{ flexDirection: wide ? "row" : "column", gap: 22 }}>
          <View style={{ flex: wide ? 1 : undefined }}>
            <Input label="Your name" value={name} onChangeText={(v) => (setName(v), setError(""))} autoComplete="name" textContentType="name" returnKeyType="next" />
          </View>
          <View style={{ flex: wide ? 1 : undefined }}>
            <Input label="Email address" value={email} onChangeText={(v) => (setEmail(v), setError(""))} autoComplete="email" keyboardType="email-address" autoCapitalize="none" textContentType="emailAddress" />
          </View>
        </View>
      </View>

      <View style={{ gap: 22 }}>
        <StepHead n="03" title="What’s on your mind?" />
        <Input label="Your message" value={message} onChangeText={(v) => (setMessage(v), setError(""))} multiline placeholder="Your level, your goals, a time that suits you…" />
      </View>

      <View style={{ gap: 14 }}>
        {error ? (
          <Animated.Text entering={FadeIn.duration(200)} style={{ fontFamily: fonts.body, fontSize: 14, color: p.light ? "#B9473A" : "#E3907F" }}>
            {error}
          </Animated.Text>
        ) : null}
        <Pressable
          accessibilityRole="button"
          onPress={() => void send()}
          style={(({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => ({ alignSelf: wide ? "flex-start" : "stretch", minHeight: 54, paddingHorizontal: 26, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 22, backgroundColor: p.action, opacity: pressed ? 0.85 : 1, transform: [{ translateY: hovered ? -2 : 0 }] })) as never}
        >
          <Text style={{ fontFamily: fonts.bodyBold, fontSize: 15.5, color: p.onAction }}>Continue in WhatsApp</Text>
          <Feather name="arrow-up-right" size={18} color={p.onAction} />
        </Pressable>
        <Text style={{ fontFamily: fonts.body, fontSize: 13, lineHeight: 20, color: p.muted }}>
          {sent ? "Your message is ready in WhatsApp. Review it and press send there." : "Nothing is sent from this page. WhatsApp opens with your message for you to review and send."}
        </Text>
      </View>
    </View>
  );
}

function Way({ label, value, icon, onPress }: { label: string; value: string; icon: React.ComponentProps<typeof Feather>["name"]; onPress: () => void }) {
  const p = useSite();
  const wide = useWide();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${label}: ${value}`}
      onPress={() => {
        tap();
        onPress();
      }}
      style={(({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => ({ flexDirection: "row", alignItems: "center", gap: 16, paddingVertical: wide ? 26 : 22, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: p.line, opacity: pressed ? 0.7 : 1, transform: [{ translateX: hovered ? 4 : 0 }] })) as never}
    >
      <View style={{ flex: 1, gap: 6 }}>
        <Text style={{ fontFamily: fonts.mono, fontSize: 9.5, letterSpacing: 1.8, color: p.accent }}>{label}</Text>
        <Text style={{ fontFamily: fonts.display, fontSize: wide ? 28 : 21, lineHeight: wide ? 34 : 27, letterSpacing: -0.5, color: p.text }}>{value}</Text>
      </View>
      <View style={{ width: 42, height: 42, borderRadius: 21, borderWidth: 1, borderColor: p.line, alignItems: "center", justifyContent: "center" }}>
        <Feather name={icon} size={16} color={p.text} />
      </View>
    </Pressable>
  );
}

export function DirectWays() {
  const p = useSite();
  const wide = useWide();
  const { ww } = useCraft();
  const address = INSTITUTE.addressLines.join(", ");
  const maps = Platform.select({ ios: `http://maps.apple.com/?q=${encodeURIComponent(address)}`, default: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}` });
  return (
    <View style={{ paddingHorizontal: readablePad(ww, 920, wide ? 40 : 24), paddingTop: wide ? 96 : 76, gap: wide ? 28 : 22 }}>
      <View style={{ gap: 10 }}>
        <Text style={{ fontFamily: fonts.mono, fontSize: 9.5, letterSpacing: 2, color: p.muted }}>
          <Text style={{ color: p.accent }}>04</Text>
          {"   "}OR REACH US DIRECTLY
        </Text>
        <Text style={{ fontFamily: fonts.display, fontSize: wide ? 48 : 31, lineHeight: wide ? 54 : 36, letterSpacing: wide ? -2.2 : -1.1, color: p.text }}>
          Speak with <Text style={{ color: p.accent }}>the institute.</Text>
        </Text>
      </View>
      <View style={{ borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: p.line }}>
        <Way label="WHATSAPP" value={INSTITUTE.whatsappDisplay} icon="message-circle" onPress={() => void Linking.openURL(whatsappUrl())} />
        <Way label="EMAIL" value={INSTITUTE.email} icon="mail" onPress={() => void Linking.openURL(`mailto:${INSTITUTE.email}`)} />
        <Way label="VISIT" value={address} icon="map-pin" onPress={() => maps && void Linking.openURL(maps)} />
      </View>
    </View>
  );
}
