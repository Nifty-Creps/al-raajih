import { router } from "expo-router";
import { useRef, useState } from "react";
import { TextInput } from "react-native";
import { AuthAlert, AuthButton, AuthField, AuthShell, AuthSwitch } from "@/components/auth-shell";
import { errorMessage, isApiConfigured } from "@/lib/api";
import { useAuth } from "@/providers/auth";
import { IS_WEB } from "@/lib/surface";

export default function SignInScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const passwordRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const submit = async () => {
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await signIn(email.trim(), password);
      router.dismissTo(IS_WEB ? "/portal" : "/");
    } catch (e) {
      setError(errorMessage(e, "We couldn’t sign you in. Check your details and try again."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Welcome back." intro="A quiet place for your learning at Al-Raajih Institute." cardIntro="Sign in to pick up where your recitation study left off.">
      {!isApiConfigured ? <AuthAlert>This build has no server address yet. Set EXPO_PUBLIC_API_URL to your Al-Raajih server and restart the app.</AuthAlert> : null}
      {error ? <AuthAlert>{error}</AuthAlert> : null}
      <AuthField label="Email address" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="username" returnKeyType="next" onSubmitEditing={() => passwordRef.current?.focus()} />
      <AuthField ref={passwordRef} label="Password" value={password} onChangeText={setPassword} secure autoComplete="current-password" textContentType="password" returnKeyType="go" onSubmitEditing={() => void submit()} />
      <AuthButton kind="ghost" align="right" label="Forgot your password?" onPress={() => router.push("/auth/forgot-password")} />
      <AuthButton label="Sign in to your study" loading={busy} onPress={() => void submit()} />
      <AuthSwitch lead="New to Al-Raajih?" link="Create a student account" onPress={() => router.push("/auth/sign-up")} />
    </AuthShell>
  );
}
