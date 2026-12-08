import { router } from "expo-router";
import { useRef, useState } from "react";
import { TextInput, View } from "react-native";
import { AuthShell } from "@/components/auth-shell";
import { Button, Field, Notice, Txt } from "@/components/ui";
import { errorMessage, isApiConfigured } from "@/lib/api";
import { useAuth } from "@/providers/auth";
import { space } from "@/theme";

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
      router.dismissTo("/portal");
    } catch (e) {
      setError(errorMessage(e, "We couldn’t sign you in. Check your details and try again."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell kicker="Learner portal" title="Welcome" em="back." intro="Sign in to continue your lessons, live classes and course discussions." showHadith>
      {!isApiConfigured ? <Notice tone="danger">This build has no server address yet. Set EXPO_PUBLIC_API_URL to your Al-Raajih server and restart the app.</Notice> : null}
      <Field label="Email address" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="username" returnKeyType="next" onSubmitEditing={() => passwordRef.current?.focus()} />
      <Field ref={passwordRef} label="Password" value={password} onChangeText={setPassword} secure autoComplete="current-password" textContentType="password" returnKeyType="go" onSubmitEditing={() => void submit()} />
      {error ? <Notice tone="danger">{error}</Notice> : null}
      <Button label="Sign in" iconRight="arrow-right" loading={busy} onPress={() => void submit()} />
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: space.sm }}>
        <Button label="Forgot password?" kind="ghost" compact onPress={() => router.push("/auth/forgot-password")} />
        <Button label="Create account" kind="ghost" compact onPress={() => router.push("/auth/sign-up")} />
      </View>
      <Txt variant="small" faint>Teacher accounts are created by invitation from the institute.</Txt>
    </AuthShell>
  );
}
