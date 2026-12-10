import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { useResetPassword } from "@workspace/api-client-react";
import { AuthAlert as Notice, AuthButton as Button, AuthField as Field, AuthShell } from "@/components/auth-shell";
import { errorMessage } from "@/lib/api";
import { extractToken } from "@/lib/format";

export default function ResetPasswordScreen() {
  const params = useLocalSearchParams<{ token?: string }>();
  const reset = useResetPassword();
  const [token, setToken] = useState(typeof params.token === "string" ? params.token : "");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  const submit = async () => {
    setError("");
    if (!token.trim()) return setError("Paste the link or code from your reset email.");
    if (password.length < 10) return setError("Choose a password of at least 10 characters.");
    if (password !== confirm) return setError("The passwords don’t match.");
    try {
      const result = await reset.mutateAsync({ data: { token: extractToken(token), password } });
      setDone(result.message);
    } catch (e) {
      setError(errorMessage(e, "This reset link is invalid or has expired."));
    }
  };

  if (done) {
    return (
      <AuthShell title="Password updated." intro={done} showHadith={false}>
        <Button label="Sign in" onPress={() => router.replace("/auth/sign-in")} />
      </AuthShell>
    );
  }

  return (
    <AuthShell title="A fresh beginning." cardIntro="Choose a new password for your Al-Raajih study account.">
      {!params.token ? <Field label="Reset link or code" value={token} onChangeText={setToken} autoCapitalize="none" autoCorrect={false} hint="Paste the link from your email." /> : null}
      <Field label="New password" value={password} onChangeText={setPassword} secure autoComplete="new-password" textContentType="newPassword" hint="At least 10 characters." />
      <Field label="Confirm password" value={confirm} onChangeText={setConfirm} secure autoComplete="new-password" />
      {error ? <Notice tone="error">{error}</Notice> : null}
      <Button label="Update password" loading={reset.isPending} onPress={() => void submit()} />
    </AuthShell>
  );
}
