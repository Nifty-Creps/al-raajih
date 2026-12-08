import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  getGetAccountInvitationQueryKey,
  useGetAccountInvitation,
  useSignUp,
} from "@workspace/api-client-react";
import { AuthShell } from "@/components/auth-shell";
import { Button, Field, Notice, Txt } from "@/components/ui";
import { errorMessage } from "@/lib/api";
import { COURSE_TITLES } from "@/lib/content";

export default function SignUpScreen() {
  const { invitation } = useLocalSearchParams<{ invitation?: string }>();
  const invitationToken = typeof invitation === "string" && invitation ? invitation : undefined;
  const invitationQuery = useGetAccountInvitation(
    { token: invitationToken ?? "" },
    { query: { queryKey: getGetAccountInvitationQueryKey({ token: invitationToken ?? "" }), enabled: !!invitationToken, retry: false } },
  );
  const signUp = useSignUp();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const invitedEmail = invitationQuery.data?.email;

  const submit = async () => {
    setError("");
    const finalEmail = invitedEmail ?? email.trim();
    if (!fullName.trim() || !finalEmail) return setError("Enter your name and email address.");
    if (password.length < 10) return setError("Choose a password of at least 10 characters.");
    try {
      const result = await signUp.mutateAsync({ data: { fullName: fullName.trim(), email: finalEmail, password, invitationToken } });
      setNotice(result.message);
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  if (notice) {
    return (
      <AuthShell kicker="Check your inbox" title="Almost" em="there." intro={notice}>
        <Txt muted>Open the link in the email to verify your account. If it opens in your browser, you can sign in here afterwards.</Txt>
        <Button label="I’ve verified — sign in" onPress={() => router.replace("/auth/sign-in")} />
        <Button label="Enter a verification code" kind="secondary" onPress={() => router.push("/auth/verify-email")} />
      </AuthShell>
    );
  }

  return (
    <AuthShell kicker={invitationToken ? "Your invitation" : "New learner"} title="Create your" em="account." intro="Course access is assigned by the institute after your place is confirmed.">
      {invitationQuery.data ? (
        <Notice>
          You’re invited as a {invitationQuery.data.role}
          {invitationQuery.data.courseIds.length ? ` for ${invitationQuery.data.courseIds.map((id) => COURSE_TITLES[id]).join(", ")}` : ""}.
        </Notice>
      ) : invitationQuery.error ? (
        <Notice tone="danger">{errorMessage(invitationQuery.error, "This invitation link is no longer valid.")}</Notice>
      ) : null}
      <Field label="Full name" value={fullName} onChangeText={setFullName} autoComplete="name" textContentType="name" />
      <Field label="Email address" value={invitedEmail ?? email} editable={!invitedEmail} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
      <Field label="Password" value={password} onChangeText={setPassword} secure autoComplete="new-password" textContentType="newPassword" hint="At least 10 characters." />
      {error ? <Notice tone="danger">{error}</Notice> : null}
      <Button label="Create account" iconRight="arrow-right" loading={signUp.isPending} onPress={() => void submit()} />
      <Button label="Already have an account? Sign in" kind="ghost" compact onPress={() => router.replace("/auth/sign-in")} />
    </AuthShell>
  );
}
