import { Platform } from "react-native";

/**
 * Two surfaces from one codebase: the website is the public landing page with an app download,
 * and accounts (sign-in, Home, Messages, Settings) live only in the app.
 * EXPO_PUBLIC_WEB_PORTAL=1 turns accounts back on for web previews and local testing.
 */
export const IS_WEB = Platform.OS === "web";
export const ACCOUNTS_HERE = !IS_WEB || process.env.EXPO_PUBLIC_WEB_PORTAL === "1";
export const SITE_URL = "https://al-raajih.vercel.app";

/** Latest Android build (Expo). Replace with the Google Play link once the app is listed there. */
export const ANDROID_APP_URL = process.env.EXPO_PUBLIC_ANDROID_APP_URL || "https://expo.dev/artifacts/eas/RYpNQNrhIx4x50va3RZY38i9s0HeL2XY02vZrHvrzBI.apk";
