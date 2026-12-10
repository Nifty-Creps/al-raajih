import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { useResendVerification } from "@workspace/api-client-react";
import { AuthAlert as Notice, AuthButton as Button, AuthField as Field, AuthShell } from "@/components/auth-shell";
import { Loading } from "@/components/ui";
import { errorMessage } from "@/lib/api";
import { useAuth } from "@/providers/auth";
import { extractToken } from "@/lib/format";

export default function VerifyEmailScreen() {
  const params = useLocalSearchParams<{ token?: string }>();
  const { verifyEmail } = useAuth();
  const resend = useResendVerification();
  const [token, setToken] = useState(typeof params.token === "string" ? params.token : "");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const attempted = useRef(false);

  const verify = async (value: string) => {
    setBusy(true);
    setError("");
    try {
      await verifyEmail(extractToken(value));
      router.dismissTo("/portal");
    } catch (e) {
      setError(errorMessage(e, "This verification link is invalid or has expired."));
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (params.token && !attempted.current) {
      attempted.current = true;
      void verify(params.token);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.token]);

  return (
    <AuthShell title="A note before you begin." cardIntro="Confirm your email address to keep your course account secure.">
      {busy && params.token ? <Loading label="Verifying your email…" /> : null}
      {!params.token ? <Field label="Verification link or code" value={token} onChangeText={setToken} autoCapitalize="none" autoCorrect={false} hint="Paste the link from your verification email." /> : null}
      {error ? <Notice tone="error">{error}</Notice> : null}
      {notice ? <Notice tone="success">{notice}</Notice> : null}
      {!params.token ? <Button label="Verify my email" loading={busy} onPress={() => void verify(token)} /> : null}
      <Field label="Need a new link? Your email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
      <Button
        label="Resend verification email"
        kind="secondary"
        loading={resend.isPending}
        onPress={async () => {
          setError("");
          try {
            const result = await resend.mutateAsync({ data: { email: email.trim() } });
            setNotice(result.message);
          } catch (e) {
            setError(errorMessage(e));
          }
        }}
      />
    </AuthShell>
  );
}
