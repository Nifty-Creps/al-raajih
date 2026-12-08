import { Image } from "expo-image";
import { router } from "expo-router";
import { View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { getGetPortalAccessQueryKey, useGetPortalAccess } from "@workspace/api-client-react";
import { BrandBar } from "@/components/brand";
import { Button, ErrorState, Gap, Headline, Loading, Screen, Txt } from "@/components/ui";
import { AdminHome } from "@/features/admin-home";
import { StudentHome } from "@/features/student-home";
import { TeacherHome } from "@/features/teacher-home";
import { errorMessage } from "@/lib/api";
import { images } from "@/lib/content";
import { useAuth } from "@/providers/auth";
import { palette, space } from "@/theme";

function SignedOut() {
  return (
    <Screen tone="night" header={<BrandBar />} contentStyle={{ paddingBottom: 140 }}>
      <View style={{ alignItems: "center", paddingTop: space.xxl + space.lg, paddingBottom: space.lg }}>
        <View style={{ position: "absolute", top: space.md, width: 190, height: 190, borderRadius: 95, borderWidth: 1, borderColor: "rgba(200,181,143,0.18)" }} />
        <Image source={images.emblem} style={{ width: 120, height: 135 }} contentFit="contain" />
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
      <View style={{ gap: space.sm, padding: space.lg, borderRadius: 20, borderWidth: 1, borderColor: "rgba(255,255,255,0.08)" }}>
        <Txt variant="kicker" color={palette.brass}>New to Al-Raajih?</Txt>
        <Txt variant="small" muted>Course access is assigned after enrolment is confirmed. Start with a course and its bank-transfer enrolment.</Txt>
        <Button label="Browse courses" kind="ghost" iconRight="arrow-right" compact onPress={() => router.navigate("/courses")} />
      </View>
    </Screen>
  );
}

export default function PortalScreen() {
  const { user } = useAuth();
  const portal = useGetPortalAccess({ query: { queryKey: getGetPortalAccessQueryKey(), enabled: !!user, retry: false } });
  if (!user) return <SignedOut />;
  if (portal.isLoading) return <Screen tone="paper"><Loading label="Opening your portal…" /></Screen>;
  if (portal.error || !portal.data) {
    return (
      <Screen tone="paper">
        <Gap size={space.xxl} />
        <ErrorState message={errorMessage(portal.error, "Your portal is not available right now.")} onRetry={() => void portal.refetch()} />
      </Screen>
    );
  }
  if (portal.data.destination === "/admin") return <AdminHome />;
  if (portal.data.destination === "/teacher") return <TeacherHome />;
  return <StudentHome />;
}
