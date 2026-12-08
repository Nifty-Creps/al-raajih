import { router } from "expo-router";
import { View } from "react-native";
import { ToneProvider } from "@/components/theme";
import { Button, Txt } from "@/components/ui";
import { palette, space } from "@/theme";

export default function NotFound() {
  return (
    <ToneProvider tone="night">
      <View style={{ flex: 1, backgroundColor: palette.ink, alignItems: "center", justifyContent: "center", padding: space.xl, gap: space.lg }}>
        <Txt variant="kicker" faint>404</Txt>
        <Txt variant="title" center>This page has moved on.</Txt>
        <Button label="Back to the institute" onPress={() => router.replace("/")} />
      </View>
    </ToneProvider>
  );
}
