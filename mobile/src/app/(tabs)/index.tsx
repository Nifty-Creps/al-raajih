import { StatusBar } from "expo-status-bar";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BrandBar } from "@/components/brand";
import { RoleHome } from "@/features/role-home";
import { Landing } from "@/features/landing";
import { SiteBackdrop, useSite } from "@/features/visitor";
import { useAuth } from "@/providers/auth";
import { TAB_BAR_SPACE } from "@/theme";

export default function HomeScreen() {
  const { user } = useAuth();
  if (user) return <RoleHome />;
  return <PublicHome />;
}

function PublicHome() {
  const p = useSite();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <SiteBackdrop />
      <StatusBar style={p.light ? "dark" : "light"} />
      <View style={{ paddingTop: insets.top }}>
        <BrandBar />
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 6, paddingBottom: TAB_BAR_SPACE + insets.bottom * 0.5 + 8 }}>
        <Landing />
      </ScrollView>
    </View>
  );
}
