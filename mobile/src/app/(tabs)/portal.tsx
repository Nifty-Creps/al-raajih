import { Redirect, router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useColors, useScheme } from "@/components/theme";
import { Avatar, Button, Chip, Gap, ListGroup, ListRow, Screen, Section, Segmented, Txt } from "@/components/ui";
import { AccountSheet, type AccountEdit } from "@/features/account-edit";
import { useHasCourses } from "@/features/inbox";
import { confirmSignOut } from "@/features/space-header";
import { INSTITUTE } from "@/lib/content";
import { useLang } from "@/lib/i18n";
import { IS_WEB, SITE_URL } from "@/lib/surface";
import * as WebBrowser from "expo-web-browser";
import { useAuth } from "@/providers/auth";
import { space } from "@/theme";

/** The institute's public pages live on the website; the app opens them there. */
function openSite(path: string) {
  if (IS_WEB) router.push(path as never);
  else void WebBrowser.openBrowserAsync(`${SITE_URL}${path}`);
}

function SignedOut() {
  // The portal sign-in is the original-style account page.
  return <Redirect href="/auth/sign-in" />;
}

function Profile() {
  const c = useColors();
  const { user, signOut } = useAuth();
  const { mode, setMode } = useScheme();
  const { chosen: lang, setLang } = useLang();
  const [edit, setEdit] = useState<AccountEdit>(null);
  const hasCourses = useHasCourses();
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
        {hasCourses || user.role === "teacher" ? (
        <Section title="Your space">
          <ListGroup>
            {hasCourses ? <ListRow first icon={user.role === "teacher" ? "edit-3" : "book-open"} title={user.role === "teacher" ? "Your classes" : user.role === "admin" ? "Course catalogue" : "My courses"} onPress={() => router.navigate("/courses")} /> : null}
            {user.role === "teacher" ? <ListRow first={!hasCourses} icon="user-check" iconColor={c.info} title="Private lessons" onPress={() => router.push("/teacher/private")} /> : null}
          </ListGroup>
        </Section>
        ) : null}
        <Section title="Account">
          <ListGroup>
            <ListRow first icon="user" title="Your name" subtitle={user.fullName} onPress={() => setEdit("name")} />
            <ListRow icon="lock" title="Password" subtitle="Change your password" onPress={() => setEdit("password")} />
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
        <Section title="Language">
          <Segmented
            scroll={false}
            value={lang}
            onChange={setLang}
            options={[
              { value: "en", label: "English", icon: "type" },
              { value: "ar", label: "العربية", icon: "globe" },
            ]}
          />
        </Section>
        <Section title="The institute">
          <ListGroup>
            <ListRow first icon="map" iconColor={c.info} title="Study roadmap" onPress={() => openSite("/roadmap")} />
            <ListRow icon="info" iconColor={c.info} title="About Al-Raajih" onPress={() => openSite("/about")} />
            <ListRow icon="credit-card" iconColor={c.info} title="Plans & fees" onPress={() => openSite("/plans")} />
            <ListRow icon="phone" iconColor={c.success} title="Contact the institute" subtitle={INSTITUTE.whatsappDisplay} onPress={() => openSite("/contact")} />
          </ListGroup>
        </Section>
        <Button label="Sign out" kind="danger" icon="log-out" onPress={() => confirmSignOut(signOut)} />
        <Txt variant="caption" faint center>Al-Raajih Institute · London</Txt>
      </View>
      <AccountSheet key={edit ?? "closed"} edit={edit} onClose={() => setEdit(null)} />
    </Screen>
  );
}

export default function PortalScreen() {
  const { user } = useAuth();
  if (!user) return <SignedOut />;
  return <Profile />;
}
