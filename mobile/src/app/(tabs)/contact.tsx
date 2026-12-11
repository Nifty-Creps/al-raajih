import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import Animated, { useAnimatedRef, useScrollOffset } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BrandBar } from "@/components/brand";
import { Footer } from "@/components/public";
import { DirectWays, EnquiryForm } from "@/features/contact-craft";
import { PageHero } from "@/features/roadmap-craft";
import { ScrollCraft } from "@/features/scroll-craft";
import { SiteBackdrop, useSite } from "@/features/visitor";
import { TAB_BAR_SPACE } from "@/theme";

export default function ContactScreen() {
  const p = useSite();
  const insets = useSafeAreaInsets();
  const ref = useAnimatedRef<Animated.ScrollView>();
  const y = useScrollOffset(ref);
  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <SiteBackdrop />
      <StatusBar style={p.light ? "dark" : "light"} />
      <View style={{ paddingTop: insets.top }}>
        <BrandBar />
      </View>
      <ScrollCraft y={y}>
        <Animated.ScrollView ref={ref} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE + insets.bottom * 0.5 + 8 }}>
          <PageHero eyebrow="CONTACT" lead="Let’s begin" em="with a question." lede="Ask us about Qur’an or Arabic study, and we’ll help you find the right next step." />
          <EnquiryForm />
          <DirectWays />
          <View style={{ paddingHorizontal: 24, width: "100%", maxWidth: 968, alignSelf: "center" }}>
            <Footer />
          </View>
        </Animated.ScrollView>
      </ScrollCraft>
    </View>
  );
}
