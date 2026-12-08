import { Image } from "expo-image";
import { router } from "expo-router";
import { View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { BrandBar } from "@/components/brand";
import { useColors, useScheme } from "@/components/theme";
import { Avatar, Button, Chip, Gap, Headline, ListGroup, ListRow, Screen, Section, Segmented, Txt } from "@/components/ui";
import { confirmSignOut } from "@/features/space-header";
import { images, INSTITUTE } from "@/lib/content";
import { useAuth } from "@/providers/auth";
import { forest, palette, space } from "@/theme";

function SignedOut() {
  const c = useColors();
  return (
    <Screen tabs glow header={<BrandBar />}>
      <View style={{ alignItems: "center", paddingTop: space.xxl + space.lg, paddingBottom: space.lg }}>
        <View style={{ position: "absolute", top: space.md, width: 190, height: 190, borderRadius: 95, borderWidth: 1, borderColor: "rgba(227,194,125,0.22)" }} />
        <Image source={images.emblem} tintColor={c.scheme === "light" ? forest : undefined} style={{ width: 120, height: 135 }} contentFit="contain" />
      </View>
      <Animated.View entering={FadeInDown.duration(500)} style={{ gap: space.md, marginTop: space.xl }}>
        <Txt variant="kicker" accent center>Learner portal</Txt>
        <Headline lead={"Your lessons,\nin one"} em="place." variant="hero" center />
        <Txt muted center>Lessons and recordings, live classes with your teacher, course resources and discussions. Sign in with the account the institute set up for you.</Txt>
      </Animated.View>
      <Gap size={space.xl} />
      <View style={{ gap: space.md }}>
        <Button label="Sign in" icon="log-in" onPress={() => router.push("/auth/sign-in")} />
        <Button label="Create a learner account" kind="secondary" onPress={() => router.push("/auth/sign-up")} />
      </View>
      <Gap size={space.xl} />
      <View style={{ gap: space.sm, padding: space.lg, borderRadius: 22, borderWidth: 1, borderColor: "rgba(255,255,255,0.07)", backgroundColor: palette.ink2 }}>
        <Txt variant="kicker" color={palette.brass}>New to Al-Raajih?</Txt>
        <Txt variant="small" muted>Course access is assigned after enrolment is confirmed. Start with a course and its bank-transfer enrolment.</Txt>
        <Button label="Browse courses" kind="ghost" iconRight="arrow-right" compact onPress={() => router.navigate("/courses")} />
      </View>
    </Screen>
  );
}

function Profile() {
  const c = useColors();
  const { user, signOut } = useAuth();
  const { mode, setMode } = useScheme();
  if (!user) return null;
  const roleLabel = user.role === "teacher" ? "Teacher" : user.role === "admin" ? "Administrator" : "Learner";
  return (
    <Screen tabs glow>
      <Animated.View entering={FadeInDown.duration(400)} style={{ alignItems: "center", paddingTop: space.xxl, gap: space.sm }}>
        <Avatar name={user.fullName} size={92} ring />
        <Gap size={space.sm} />
        <Txt variant="display" center>{user.fullName}</Txt>
        <Txt muted center>{user.email}</Txt>
        <Chip center label={roleLabel} tone="accent" icon={user.role === "teacher" ? "award" : user.role === "admin" ? "shield" : "book"} />
      </Animated.View>
      <Gap size={space.xxl} />
      <View style={{ gap: space.xl }}>
        <Section title="Your space">
          <ListGroup>
            {user.role !== "admin" ? <ListRow first icon="message-circle" title="Inbox" subtitle="Conversations with your teachers and learners" onPress={() => router.navigate("/inbox")} /> : null}
            <ListRow first={user.role === "admin"} icon={user.role === "teacher" ? "edit-3" : "book-open"} title={user.role === "teacher" ? "Your classes" : user.role === "admin" ? "Course catalogue" : "My courses"} onPress={() => router.navigate("/courses")} />
            {user.role === "teacher" ? <ListRow icon="user-check" iconColor={c.info} title="Private lessons" onPress={() => router.push("/teacher/private")} /> : null}
          </ListGroup>
        </Section>
        <Section title="Appearance">
          <Segmented
            scroll={false}
            value={mode}
            onChange={setMode}
            options={[
              { value: "system", label: "Automatic", icon: "smartphone" },
              { value: "light", label: "Light", icon: "sun" },
              { value: "dark", label: "Dark", icon: "moon" },
            ]}
          />
        </Section>
        <Section title="The institute">
          <ListGroup>
            <ListRow first icon="map" iconColor={c.info} title="Study roadmap" onPress={() => router.push("/roadmap")} />
            <ListRow icon="info" iconColor={c.info} title="About Al-Raajih" onPress={() => router.push("/about")} />
            <ListRow icon="credit-card" iconColor={c.info} title="Plans & fees" onPress={() => router.push("/plans")} />
            <ListRow icon="phone" iconColor={c.success} title="Contact the institute" subtitle={INSTITUTE.whatsappDisplay} onPress={() => router.push("/contact")} />
          </ListGroup>
        </Section>
        <Button label="Sign out" kind="danger" icon="log-out" onPress={() => confirmSignOut(signOut)} />
        <Txt variant="caption" faint center>Al-Raajih Institute · London</Txt>
      </View>
    </Screen>
  );
}

export default function PortalScreen() {
  const { user } = useAuth();
  if (!user) return <SignedOut />;
  return <Profile />;
}
