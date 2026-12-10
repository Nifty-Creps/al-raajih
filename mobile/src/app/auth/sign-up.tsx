import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  getGetAccountInvitationQueryKey,
  useGetAccountInvitation,
  useSignUp,
} from "@workspace/api-client-react";
import { AuthAlert as Notice, AuthButton as Button, AuthField as Field, AuthShell, AuthSwitch } from "@/components/auth-shell";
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
      <AuthShell title="Almost there." intro={notice} showHadith={false}>
        <Notice tone="info">Open the link in the email to verify your account. If it opens in your browser, you can sign in here afterwards.</Notice>
        <Button label="I’ve verified — sign in" onPress={() => router.replace("/auth/sign-in")} />
        <Button label="Enter a verification code" kind="secondary" onPress={() => router.push("/auth/verify-email")} />
      </AuthShell>
    );
  }

  return (
    <AuthShell title={invitationToken ? (invitationQuery.data?.role === "teacher" ? "Join the teaching circle." : "Join your course.") : "Begin your study."} intro="A quiet place for your learning at Al-Raajih Institute." cardIntro={invitationToken ? "Your invitation is ready. Complete your details to accept it." : "Make a quiet place for your lessons, notes, and steady progress."}>
      {invitationQuery.data ? (
        <Notice tone="info">
          You’re invited as a {invitationQuery.data.role}
          {invitationQuery.data.courseIds.length ? ` for ${invitationQuery.data.courseIds.map((id) => COURSE_TITLES[id]).join(", ")}` : ""}.
        </Notice>
      ) : invitationQuery.error ? (
        <Notice tone="error">{errorMessage(invitationQuery.error, "This invitation link is no longer valid.")}</Notice>
      ) : null}
      <Field label="Full name" value={fullName} onChangeText={setFullName} autoComplete="name" textContentType="name" />
      <Field label="Email address" value={invitedEmail ?? email} editable={!invitedEmail} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
      <Field label="Create a password" value={password} onChangeText={setPassword} secure autoComplete="new-password" textContentType="newPassword" hint="At least 10 characters." />
      {error ? <Notice tone="error">{error}</Notice> : null}
      <Button label={invitationToken ? "Accept invitation" : "Create student account"} loading={signUp.isPending} onPress={() => void submit()} />
      <AuthSwitch lead="Already have an account?" link="Sign in" onPress={() => router.replace("/auth/sign-in")} />
    </AuthShell>
  );
}
