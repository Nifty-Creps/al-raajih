import { Redirect, Stack, usePathname } from "expo-router";
import { ACCOUNTS_HERE } from "@/lib/surface";
import { palette } from "@/theme";

/** On the website only the pages reached from account emails remain; signing in happens in the app. */
const EMAIL_LINKS = ["/auth/reset-password", "/auth/verify-email", "/auth/forgot-password"];

export default function AuthLayout() {
  const pathname = usePathname();
  if (!ACCOUNTS_HERE && !EMAIL_LINKS.some((p) => pathname.startsWith(p))) return <Redirect href="/download" />;
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.ink } }} />;
}
