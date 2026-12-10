import { router } from "expo-router";
import { useState } from "react";
import { useRequestPasswordReset } from "@workspace/api-client-react";
import { AuthAlert as Notice, AuthButton as Button, AuthField as Field, AuthShell } from "@/components/auth-shell";
import { errorMessage } from "@/lib/api";

export default function ForgotPasswordScreen() {
  const request = useRequestPasswordReset();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const submit = async () => {
    setError("");
    if (!email.trim()) return setError("Enter the email address on your account.");
    try {
      const result = await request.mutateAsync({ data: { email: email.trim() } });
      setMessage(result.message);
    } catch (e) {
      setError(errorMessage(e));
    }
  };
  return (
    <AuthShell title="Reset your password" intro="Enter your email and we’ll send a secure reset link." showHadith={false}>
      <Field label="Email address" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
      {error ? <Notice tone="error">{error}</Notice> : null}
      {message ? <Notice tone="success">{message}</Notice> : null}
      <Button label="Send reset link" loading={request.isPending} onPress={() => void submit()} />
      <Button label="I have a reset code" kind="ghost" onPress={() => router.push("/auth/reset-password")} />
    </AuthShell>
  );
}
