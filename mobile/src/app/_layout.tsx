import "@/lib/api";
import {
  FamiljenGrotesk_400Regular,
  FamiljenGrotesk_500Medium,
  FamiljenGrotesk_600SemiBold,
} from "@expo-google-fonts/familjen-grotesk";
import { MartianMono_400Regular, MartianMono_500Medium } from "@expo-google-fonts/martian-mono";
import { DMSans_400Regular, DMSans_500Medium, DMSans_600SemiBold } from "@expo-google-fonts/dm-sans";
import {
  PlayfairDisplay_400Regular,
  PlayfairDisplay_400Regular_Italic,
  PlayfairDisplay_500Medium,
  PlayfairDisplay_600SemiBold,
} from "@expo-google-fonts/playfair-display";
import { Amiri_400Regular, Amiri_700Bold } from "@expo-google-fonts/amiri";
import { AmiriQuran_400Regular } from "@expo-google-fonts/amiri-quran";
import { IBMPlexSansArabic_400Regular, IBMPlexSansArabic_500Medium, IBMPlexSansArabic_600SemiBold } from "@expo-google-fonts/ibm-plex-sans-arabic";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { DarkTheme, DefaultTheme, router, Stack, ThemeProvider, usePathname, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider, useAuth } from "@/providers/auth";
import { SchemeProvider, useColors } from "@/components/theme";
import { Ambient } from "@/components/ui";
import { APP_MAX_WIDTH, computeFrame, FrameContext } from "@/features/frame";
import { WidgetSync } from "@/features/widget-sync";
import { LangProvider } from "@/lib/i18n";
import { IS_WEB } from "@/lib/surface";

SplashScreen.preventAutoHideAsync().catch(() => undefined);

function Gate({ fontsReady }: { fontsReady: boolean }) {
  const { isLoading, user } = useAuth();
  const ready = fontsReady && !isLoading;
  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => undefined);
  }, [ready]);
  const c = useColors();
  const base = c.scheme === "light" ? DefaultTheme : DarkTheme;
  const navigationTheme = { ...base, colors: { ...base.colors, background: c.bg, card: c.bg, text: c.text, border: c.line, primary: c.accent } };
  const { width } = useWindowDimensions();
  const pathname = usePathname();
  const segments = useSegments();
  const frame = computeFrame(width, pathname, !!user);
  const mustSignIn = ready && !IS_WEB && !user && segments[0] !== "auth";
  useEffect(() => {
    // The app has no public pages: signed out, everything leads to sign-in.
    if (mustSignIn) router.replace("/auth/sign-in");
  }, [mustSignIn]);
  if (!ready) return null;
  return (
    <FrameContext.Provider value={frame}>
    <WidgetSync />
    {frame.framed ? <Ambient /> : null}
    <View
      style={[
        { flex: 1, width: "100%", alignSelf: "center" },
        frame.framed
          ? { maxWidth: APP_MAX_WIDTH, overflow: "hidden", borderLeftWidth: StyleSheet.hairlineWidth, borderRightWidth: StyleSheet.hairlineWidth, borderColor: c.lineStrong, shadowColor: "#000", shadowOpacity: c.scheme === "light" ? 0.1 : 0.45, shadowRadius: 40 }
          : null,
      ]}
    >
    <ThemeProvider value={navigationTheme}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg }, animation: "slide_from_right" }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="auth" options={{ presentation: "modal", animation: "slide_from_bottom" }} />
      </Stack>
    </ThemeProvider>
    </View>
    </FrameContext.Provider>
  );
}

export default function RootLayout() {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 30_000 } } }),
  );
  const [fontsLoaded, fontError] = useFonts({
    PlayfairDisplay_400Regular,
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    PlayfairDisplay_500Medium,
    PlayfairDisplay_600SemiBold,
    PlayfairDisplay_400Regular_Italic,
    FamiljenGrotesk_400Regular,
    FamiljenGrotesk_500Medium,
    FamiljenGrotesk_600SemiBold,
    MartianMono_400Regular,
    MartianMono_500Medium,
    Amiri_400Regular,
    Amiri_700Bold,
    AmiriQuran_400Regular,
    IBMPlexSansArabic_400Regular,
    IBMPlexSansArabic_500Medium,
    IBMPlexSansArabic_600SemiBold,
  });

  return (
    <SchemeProvider>
      <Root>
        <SafeAreaProvider>
          <QueryClientProvider client={queryClient}>
            <AuthProvider>
              <LangProvider>
                <Gate fontsReady={fontsLoaded || !!fontError} />
              </LangProvider>
            </AuthProvider>
          </QueryClientProvider>
        </SafeAreaProvider>
      </Root>
    </SchemeProvider>
  );
}

function Root({ children }: { children: React.ReactNode }) {
  const c = useColors();
  // Account pages fill the window in the original site's #1B1B1B, like al-raajih.replit.app.
  const authPage = usePathname().startsWith("/auth");
  return <GestureHandlerRootView style={{ flex: 1, backgroundColor: authPage ? "#1B1B1B" : c.bg }}>{children}</GestureHandlerRootView>;
}
