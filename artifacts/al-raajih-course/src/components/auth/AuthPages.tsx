import { useEffect, useState, type FormEvent, type InputHTMLAttributes } from "react";
import { Link } from "wouter";
import {
  getGetAccountInvitationQueryKey,
  useGetAccountInvitation,
  useRequestPasswordReset,
  useResendVerification,
  useResetPassword,
  useSignIn,
  useSignUp,
  useVerifyEmail,
  type CourseUser,
} from "@workspace/api-client-react";
import { AuthFrame } from "@/components/auth-frame";
import "./auth-pages.css";

type AuthPageProps = { onAuthenticated?: (user: CourseUser) => void | Promise<void> };

const COURSE_TITLES: Record<string, string> = {
  "tuhfatul-atfaal": "Tuhfatul Atfaal",
  jazariyyah: "Jazariyyah",
  "shatibiyya-durrah": "Shatibiyya + Durrah",
};

function requestedCourseTitle() {
  const returnTo = new URLSearchParams(window.location.search).get("returnTo") ?? "";
  const courseId = returnTo.match(/^\/learn\/([^/?#]+)\/?$/)?.[1];
  return courseId ? COURSE_TITLES[courseId] : undefined;
}

function queryToken(...keys: string[]) {
  const query = new URLSearchParams(window.location.search);
  for (const key of keys) {
    const value = query.get(key);
    if (value) return value;
  }
  return "";
}

function errorMessage(error: unknown, fallback: string) {
  if (error && typeof error === "object") {
    const value = error as { data?: { error?: unknown }; message?: unknown };
    if (typeof value.data?.error === "string" && value.data.error.trim()) return value.data.error;
    if (typeof value.message === "string" && value.message.trim()) return value.message;
  }
  return fallback;
}

function Field({
  id,
  label,
  error,
  ...inputProps
}: {
  id: string;
  label: string;
  error?: string;
} & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      <input
        {...inputProps}
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        data-testid={`input-${id}`}
      />
      {error && <p className="auth-field-error" id={`${id}-error`} role="alert" data-testid={`error-${id}`}>{error}</p>}
    </div>
  );
}

function FormAlert({ children, tone = "error" }: { children: string; tone?: "error" | "success" | "info" }) {
  return <div className={`auth-message auth-message-${tone}`} role={tone === "error" ? "alert" : "status"} data-testid={`status-${tone}`}>{children}</div>;
}

function SubmitButton({ children, pending, disabled = false, testId }: { children: string; pending: boolean; disabled?: boolean; testId: string }) {
  return (
    <button className="auth-submit" type="submit" disabled={pending || disabled} data-testid={testId}>
      {pending ? <><span className="auth-button-mark" aria-hidden="true" />Please wait…</> : children}
    </button>
  );
}

export function SignInPage({ onAuthenticated }: AuthPageProps) {
  const courseTitle = requestedCourseTitle();
  const signIn = useSignIn();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [submitError, setSubmitError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors = {
      ...(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? { email: "Enter a valid email address." } : {}),
      ...(!password ? { password: "Enter your password." } : {}),
    };
    setFieldErrors(errors);
    setSubmitError("");
    if (Object.keys(errors).length) return;
    signIn.mutate({ data: { email: email.trim(), password } }, {
      onSuccess: async (user) => {
        try {
          await onAuthenticated?.(user);
        } catch (error) {
          setSubmitError(errorMessage(error, "We could not confirm your signed-in session. Please try again."));
        }
      },
      onError: (error) => setSubmitError(errorMessage(error, "We could not sign you in. Check your details and try again.")),
    });
  }

  return (
    <AuthFrame title="Welcome back." courseTitle={courseTitle} palette="institute">
      <div className="auth-card">
        <p className="auth-card-intro">Sign in to pick up where your recitation study left off.</p>
        <form className="auth-form" onSubmit={submit} noValidate>
          {submitError && <FormAlert>{submitError}</FormAlert>}
          <Field id="signin-email" label="Email address" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} error={fieldErrors.email} />
          <Field id="signin-password" label="Password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} error={fieldErrors.password} />
          <div className="auth-inline-link"><Link href="/forgot-password" data-testid="link-forgot-password">Forgot your password?</Link></div>
          <SubmitButton pending={signIn.isPending} testId="button-signin-submit">Sign in to your study</SubmitButton>
        </form>
      </div>
    </AuthFrame>
  );
}

export function SignUpPage() {
  const invitationToken = queryToken("token", "invitationToken");
  const invitation = useGetAccountInvitation(
    { token: invitationToken },
    { query: { enabled: !!invitationToken, queryKey: getGetAccountInvitationQueryKey({ token: invitationToken }) } },
  );
  const signUp = useSignUp();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ fullName?: string; email?: string; password?: string }>({});
  const [notice, setNotice] = useState("");
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    if (invitation.data?.email) setEmail(invitation.data.email);
  }, [invitation.data?.email]);

  const invitationUnavailable = !!invitationToken && (invitation.isError || (!invitation.isLoading && !invitation.data));
  const invitationRole = invitation.data?.role;
  const invitationRoleLabel = invitationRole === "teacher" ? "teacher" : "student";
  const invitationCourses = invitation.data?.courseIds
    .map((courseId) => COURSE_TITLES[courseId])
    .filter(Boolean)
    .join(", ");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors = {
      ...(!fullName.trim() || fullName.trim().length < 2 ? { fullName: "Enter your name (at least 2 characters)." } : {}),
      ...(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? { email: "Enter a valid email address." } : {}),
      ...(password.length < 10 ? { password: "Use at least 10 characters for your password." } : {}),
    };
    setFieldErrors(errors);
    setSubmitError("");
    if (Object.keys(errors).length || invitationUnavailable || (invitationToken && !invitation.data)) return;
    signUp.mutate({
      data: {
        email: email.trim(),
        fullName: fullName.trim(),
        password,
        ...(invitationToken ? { invitationToken } : {}),
      },
    }, {
      onSuccess: (result) => setNotice(result.message || "Your account request is ready. Please check your email for the next step."),
      onError: (error) => setSubmitError(errorMessage(error, "We could not create your account. Please try again.")),
    });
  }

  return (
    <AuthFrame title={invitationToken ? invitationRole === "teacher" ? "Join the teaching circle." : "Join your course." : "Begin your study."}>
      <div className="auth-card">
        {notice ? (
          <div className="auth-success-panel">
            <span className="auth-success-rule" aria-hidden="true" />
            <p className="auth-panel-kicker">ACCOUNT REQUEST RECEIVED</p>
            <h2>One thoughtful step at a time.</h2>
            <p data-testid="notice-signup">{notice}</p>
            <Link className="auth-submit auth-submit-link" href="/sign-in" data-testid="link-signup-success-signin">Continue to sign in</Link>
          </div>
        ) : (
          <>
            <p className="auth-card-intro">{invitationToken ? `Your ${invitationRoleLabel} invitation is ready. Complete your details to accept it.` : "Make a quiet place for your lessons, notes, and steady progress."}</p>
            {invitationToken && (
              <div className="auth-invitation-state" data-testid="status-invitation">
                {invitation.isLoading ? <><span className="auth-skeleton" />Checking your invitation…</> :
                  invitation.data ? <>Invitation for a <strong data-testid="text-invited-role">{invitationRoleLabel}</strong> addressed to <strong data-testid="text-invited-email">{invitation.data.email}</strong>{invitationCourses ? <> · Courses: {invitationCourses}</> : null}</> :
                    <span role="alert">{errorMessage(invitation.error, "This invitation link is no longer available. Ask an administrator for a new one.")}</span>}
              </div>
            )}
            <form className="auth-form" onSubmit={submit} noValidate>
              {submitError && <FormAlert>{submitError}</FormAlert>}
              <Field id="signup-name" label="Full name" type="text" autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} error={fieldErrors.fullName} />
              <Field id="signup-email" label="Email address" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} readOnly={!!invitationToken} disabled={!!invitationToken && (invitation.isLoading || !invitation.data)} error={fieldErrors.email} />
              <Field id="signup-password" label="Create a password" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} error={fieldErrors.password} />
              <p className="auth-field-hint">Use at least 10 characters.</p>
              <SubmitButton pending={signUp.isPending} disabled={invitationUnavailable || (!!invitationToken && !invitation.data)} testId="button-signup-submit">{invitationToken ? "Accept invitation" : "Create student account"}</SubmitButton>
            </form>
            <p className="auth-small-note">{invitationToken ? "Your course access is assigned after you accept the invitation. You’ll choose your own password." : "Teachers join by invitation. Student accounts are open to all learners."}</p>
            <p className="auth-small-note">Need another verification email? <Link href="/verify-email" data-testid="link-signup-verification">Request a new link</Link></p>
            <p className="auth-switch">Already have an account? <Link href="/sign-in" data-testid="link-signup-signin">Sign in</Link></p>
          </>
        )}
      </div>
    </AuthFrame>
  );
}

export function VerifyEmailPage({ onAuthenticated }: AuthPageProps) {
  const token = queryToken("token");
  const verify = useVerifyEmail();
  const resend = useResendVerification();
  const [email, setEmail] = useState(() => queryToken("email"));
  const [emailError, setEmailError] = useState("");
  const [verifyError, setVerifyError] = useState("");
  const [verifyNotice, setVerifyNotice] = useState("");
  const [resendNotice, setResendNotice] = useState("");
  const [resendError, setResendError] = useState("");

  function submitVerification(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setVerifyError("");
    if (!token) {
      setVerifyError("This verification link is missing its token. Request a fresh email below.");
      return;
    }
    verify.mutate({ data: { token } }, {
      onSuccess: async (user) => {
        try {
          await onAuthenticated?.(user);
          setVerifyNotice("Your email is verified. Your study space is ready.");
        } catch (error) {
          setVerifyError(errorMessage(error, "Your email is verified, but we could not confirm your signed-in session. Please sign in."));
        }
      },
      onError: (error) => setVerifyError(errorMessage(error, "This verification link could not be used. Request a new one below.")),
    });
  }

  function submitResend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setEmailError("Enter the email address used for your account.");
      return;
    }
    setEmailError("");
    setResendError("");
    resend.mutate({ data: { email: normalizedEmail } }, {
      onSuccess: (result) => setResendNotice(result.message || "If an account needs verification, a fresh link is on its way."),
      onError: (error) => setResendError(errorMessage(error, "We could not send a new link. Please try again.")),
    });
  }

  return (
    <AuthFrame title="A note before you begin.">
      <div className="auth-card">
        <p className="auth-card-intro">Confirm your email address to keep your course account secure.</p>
        {verifyNotice ? <FormAlert tone="success">{verifyNotice}</FormAlert> : (
          <form className="auth-form auth-verify-form" onSubmit={submitVerification}>
            {verifyError && <FormAlert>{verifyError}</FormAlert>}
            <SubmitButton pending={verify.isPending} testId="button-verify-email">Verify my email</SubmitButton>
          </form>
        )}
        {verifyNotice && <Link className="auth-submit auth-submit-link auth-success-action" href="/sign-in" data-testid="link-verified-signin">Continue to sign in</Link>}
        <div className="auth-separator"><span>Need another link?</span></div>
        <form className="auth-form" onSubmit={submitResend} noValidate>
          <p className="auth-card-secondary">Enter the address you used to register and we’ll send a fresh confirmation.</p>
          {resendError && <FormAlert>{resendError}</FormAlert>}
          {resendNotice && <FormAlert tone="success">{resendNotice}</FormAlert>}
          <Field id="verify-email-address" label="Email address" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} error={emailError} />
          <button className="auth-secondary-button" type="submit" disabled={resend.isPending} data-testid="button-resend-verification">{resend.isPending ? "Sending…" : "Send a new verification link"}</button>
        </form>
        <p className="auth-switch">Return to <Link href="/sign-in" data-testid="link-verify-signin">sign in</Link></p>
      </div>
    </AuthFrame>
  );
}

export function ForgotPasswordPage() {
  const requestReset = useRequestPasswordReset();
  const [email, setEmail] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitError, setSubmitError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFieldError("Enter a valid email address.");
      return;
    }
    setFieldError("");
    setSubmitError("");
    requestReset.mutate({ data: { email: email.trim() } }, {
      onSuccess: (result) => setNotice(result.message || "If an account matches that address, a password reset link will arrive shortly."),
      onError: (error) => setSubmitError(errorMessage(error, "We could not send a reset link. Please try again.")),
    });
  }

  return (
    <AuthFrame
      title="Reset your password"
      description="Enter your email and we’ll send a secure reset link."
      palette="institute"
      showHadith={false}
      pageClassName="auth-page--password-reset"
    >
      <div className="auth-card auth-password-reset-card">
        <form className="auth-form" onSubmit={submit} noValidate>
          {submitError && <FormAlert>{submitError}</FormAlert>}
          {notice && <FormAlert tone="success">{notice}</FormAlert>}
          <Field id="reset-request-email" label="Email address" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} error={fieldError} />
          <SubmitButton pending={requestReset.isPending} testId="button-request-reset">Send reset link</SubmitButton>
        </form>
        <p className="auth-switch"><Link href="/sign-in" data-testid="link-forgot-signin">Return to sign in</Link></p>
      </div>
    </AuthFrame>
  );
}

export function ResetPasswordPage() {
  const token = queryToken("token");
  const resetPassword = useResetPassword();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ password?: string; confirmPassword?: string }>({});
  const [notice, setNotice] = useState("");
  const [submitError, setSubmitError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors = {
      ...(!token ? { password: "This reset link is missing its token. Request a fresh link." } : {}),
      ...(password.length < 10 ? { password: "Use at least 10 characters for your new password." } : {}),
      ...(confirmPassword !== password ? { confirmPassword: "The passwords do not match." } : {}),
    };
    setFieldErrors(errors);
    setSubmitError("");
    if (Object.keys(errors).length) return;
    resetPassword.mutate({ data: { token, password } }, {
      onSuccess: (result) => setNotice(result.message || "Your password has been updated. You can sign in with it now."),
      onError: (error) => setSubmitError(errorMessage(error, "We could not update your password. Request a fresh reset link and try again.")),
    });
  }

  return (
    <AuthFrame title="A fresh beginning.">
      <div className="auth-card">
        {notice ? (
          <div className="auth-success-panel">
            <span className="auth-success-rule" aria-hidden="true" />
            <p className="auth-panel-kicker">PASSWORD UPDATED</p>
            <h2>Back to your lessons.</h2>
            <p data-testid="notice-password-reset">{notice}</p>
            <Link className="auth-submit auth-submit-link" href="/sign-in" data-testid="link-reset-signin">Sign in with your new password</Link>
          </div>
        ) : (
          <>
            <p className="auth-card-intro">Choose a new password for your Al-Raajih study account.</p>
            {!token && <FormAlert>Reset link not found. Request a fresh link before continuing.</FormAlert>}
            <form className="auth-form" onSubmit={submit} noValidate>
              {submitError && <FormAlert>{submitError}</FormAlert>}
              <Field id="new-password" label="New password" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} error={fieldErrors.password} />
              <Field id="confirm-password" label="Confirm new password" type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} error={fieldErrors.confirmPassword} />
              <p className="auth-field-hint">Use at least 10 characters.</p>
              <SubmitButton pending={resetPassword.isPending} testId="button-reset-password">Update password</SubmitButton>
            </form>
            <p className="auth-switch"><Link href="/sign-in" data-testid="link-reset-cancel">Return to sign in</Link></p>
          </>
        )}
      </div>
    </AuthFrame>
  );
}