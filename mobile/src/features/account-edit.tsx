/**
 * Editing names and passwords: your own from Profile, and anyone's from the admin
 * account page (an admin can set a new password directly; no email is involved).
 */
import { useChangePassword, useUpdateAdminUserProfile, useUpdateCurrentUser, type AdminUser } from "@workspace/api-client-react";
import { useState } from "react";
import { View } from "react-native";
import { Button, Field, Notice, Sheet, Txt } from "@/components/ui";
import { errorMessage } from "@/lib/api";
import { useAuth } from "@/providers/auth";
import { space } from "@/theme";

export type AccountEdit = "name" | "password" | null;

/** Sheet for changing your own name or password. */
export function AccountSheet({ edit, onClose }: { edit: AccountEdit; onClose: () => void }) {
  const { user, refresh } = useAuth();
  const updateMe = useUpdateCurrentUser();
  const changePassword = useChangePassword();
  const [name, setName] = useState(user?.fullName ?? "");
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const busy = updateMe.isPending || changePassword.isPending;

  const close = () => {
    setError("");
    setDone("");
    setCurrent("");
    setNext("");
    setConfirm("");
    onClose();
  };

  const save = async () => {
    setError("");
    setDone("");
    try {
      if (edit === "name") {
        if (!name.trim()) return setError("Enter your name.");
        await updateMe.mutateAsync({ data: { fullName: name.trim() } });
        await refresh();
        setDone("Your name has been updated.");
      } else {
        if (!current) return setError("Enter your current password.");
        if (next.length < 8) return setError("Your new password needs at least 8 characters.");
        if (next !== confirm) return setError("The two new passwords don’t match.");
        await changePassword.mutateAsync({ data: { currentPassword: current, newPassword: next } });
        setCurrent("");
        setNext("");
        setConfirm("");
        setDone("Your password has been changed.");
      }
    } catch (e) {
      setError(errorMessage(e, "That change couldn’t be saved. Please try again."));
    }
  };

  return (
    <Sheet
      visible={edit !== null}
      onClose={close}
      kicker="Your account"
      title={edit === "password" ? "Change your password" : "Change your name"}
      footer={<Button label={edit === "password" ? "Change password" : "Save name"} loading={busy} onPress={() => void save()} />}
    >
      {edit === "name" ? (
        <Field label="Your name" value={name} onChangeText={setName} autoComplete="name" textContentType="name" />
      ) : (
        <View style={{ gap: space.lg }}>
          <Field label="Current password" value={current} onChangeText={setCurrent} secure autoComplete="current-password" textContentType="password" />
          <Field label="New password" value={next} onChangeText={setNext} secure autoComplete="new-password" textContentType="newPassword" hint="At least 8 characters." />
          <Field label="New password again" value={confirm} onChangeText={setConfirm} secure autoComplete="new-password" textContentType="newPassword" />
        </View>
      )}
      {error ? <Notice tone="danger">{error}</Notice> : null}
      {done ? <Notice tone="success">{done}</Notice> : null}
    </Sheet>
  );
}

/** Admin: rename someone, or give them a new password. */
export function AdminProfileEditor({ user, onSaved }: { user: AdminUser; onSaved: (message: string) => Promise<void> | void }) {
  const update = useUpdateAdminUserProfile();
  const [name, setName] = useState(user.fullName);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<"name" | "password" | null>(null);

  const run = async (kind: "name" | "password") => {
    setError("");
    if (kind === "name" && !name.trim()) return setError("Enter a name.");
    if (kind === "password" && password.length < 6) return setError("Use at least 6 characters for the new password.");
    setBusy(kind);
    try {
      await update.mutateAsync({ id: user.id, data: kind === "name" ? { fullName: name.trim() } : { password } });
      if (kind === "password") setPassword("");
      await onSaved(kind === "name" ? "Name updated." : "New password set. Share it with them; they can change it from their Profile.");
    } catch (e) {
      setError(errorMessage(e, "That change couldn’t be saved. Please try again."));
    } finally {
      setBusy(null);
    }
  };

  return (
    <View style={{ gap: space.md }}>
      <Field label="Name" value={name} onChangeText={setName} />
      <Button label="Save name" kind="secondary" compact loading={busy === "name"} disabled={name.trim() === user.fullName} onPress={() => void run("name")} />
      <Field label="New password" value={password} onChangeText={setPassword} secure autoComplete="off" hint="Sets their password straight away. No email is sent." />
      <Button label="Set new password" kind="secondary" compact loading={busy === "password"} disabled={!password} onPress={() => void run("password")} />
      {error ? <Notice tone="danger">{error}</Notice> : null}
      <Txt variant="caption" faint>They sign in with {user.email}.</Txt>
    </View>
  );
}
