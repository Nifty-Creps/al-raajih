import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { and, asc, eq, inArray } from "drizzle-orm";
import {
  authSessionsTable,
  authTokensTable,
  authUsersTable,
  db,
  pool,
} from "@workspace/db";
import { hashPassword } from "../lib/auth";

type StaffAccount = {
  id: string;
  email: string;
  fullName: string;
  role: "admin" | "teacher";
};

type PendingPasswordReset = {
  account: StaffAccount;
  passwordHash: string;
};

async function ask(question: string): Promise<string> {
  const prompt = createInterface({ input: stdin, output: stdout });
  try {
    return (await prompt.question(question)).trim();
  } finally {
    prompt.close();
  }
}

function askForSecret(label: string): Promise<string> {
  if (!stdin.isTTY || typeof stdin.setRawMode !== "function") {
    return Promise.reject(new Error("Run this command in an interactive Replit Shell."));
  }

  return new Promise((resolve, reject) => {
    let value = "";
    const previousRawMode = stdin.isRaw;

    const finish = (error?: Error) => {
      stdin.removeListener("data", onData);
      stdin.setRawMode(previousRawMode ?? false);
      stdin.pause();
      stdout.write("\n");
      if (error) reject(error);
      else resolve(value);
    };

    const onData = (input: Buffer | string) => {
      for (const character of input.toString()) {
        if (character === "\u0003" || character === "\u0004") {
          finish(new Error("Password reset cancelled."));
          return;
        }
        if (character === "\r" || character === "\n") {
          finish();
          return;
        }
        if (character === "\u007f" || character === "\b") {
          value = Array.from(value).slice(0, -1).join("");
          continue;
        }
        if (character >= " ") value += character;
      }
    };

    stdout.write(label);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.on("data", onData);
  });
}

function parseSelection(answer: string, accountCount: number): number[] {
  const parts = answer.split(",").map((part) => part.trim());
  if (!parts.length || parts.some((part) => !/^\d+$/.test(part))) {
    throw new Error("Enter one or more account numbers separated by commas.");
  }

  const selection = parts.map(Number);
  if (
    selection.some((number) => number < 1 || number > accountCount) ||
    new Set(selection).size !== selection.length
  ) {
    throw new Error("Choose each listed account number once.");
  }
  return selection;
}

async function collectPasswordReset(account: StaffAccount): Promise<PendingPasswordReset> {
  const password = await askForSecret(`New password for ${account.email} (hidden): `);
  if (Array.from(password).length < 10) {
    throw new Error("Use at least 10 characters. No password was changed; run the command again.");
  }

  const confirmation = await askForSecret("Confirm new password (hidden): ");
  if (confirmation !== password) {
    throw new Error("The passwords did not match. No password was changed; run the command again.");
  }

  return { account, passwordHash: await hashPassword(password) };
}

async function main(): Promise<void> {
  if (process.env.NODE_ENV !== "development" || process.env.REPLIT_DEPLOYMENT) {
    throw new Error("This recovery prompt is available only from the development workspace.");
  }
  if (!stdin.isTTY || !stdout.isTTY) {
    throw new Error("Run this command in an interactive Replit Shell.");
  }

  stdout.write(
    "Development-only recovery for existing admin and teacher accounts.\n" +
    "This changes passwords in the current development database and signs those accounts out.\n\n",
  );

  const accounts = await db
    .select({
      id: authUsersTable.id,
      email: authUsersTable.email,
      fullName: authUsersTable.fullName,
      role: authUsersTable.role,
    })
    .from(authUsersTable)
    .where(inArray(authUsersTable.role, ["admin", "teacher"]))
    .orderBy(asc(authUsersTable.role), asc(authUsersTable.email)) as StaffAccount[];

  if (accounts.length === 0) {
    stdout.write("No admin or teacher accounts were found in the development database.\n");
    return;
  }

  accounts.forEach((account, index) => {
    stdout.write(`${index + 1}. ${account.role} — ${account.fullName} (${account.email})\n`);
  });

  const selection = parseSelection(
    await ask("\nEnter the account number(s) to reset (for example, 1,2): "),
    accounts.length,
  );
  const selectedAccounts = selection.map((number) => accounts[number - 1]);

  stdout.write("\nSelected accounts:\n");
  selectedAccounts.forEach((account) => stdout.write(`- ${account.role}: ${account.email}\n`));
  if ((await ask('Type RESET to continue: ')) !== "RESET") {
    stdout.write("No passwords were changed.\n");
    return;
  }

  const pendingResets: PendingPasswordReset[] = [];
  for (const account of selectedAccounts) {
    pendingResets.push(await collectPasswordReset(account));
  }

  await db.transaction(async (transaction) => {
    for (const { account, passwordHash } of pendingResets) {
      const [updated] = await transaction
        .update(authUsersTable)
        .set({ passwordHash })
        .where(and(
          eq(authUsersTable.id, account.id),
          inArray(authUsersTable.role, ["admin", "teacher"]),
        ))
        .returning({ id: authUsersTable.id });

      if (!updated) throw new Error("A selected staff account is no longer available. No passwords were changed.");

      await transaction.delete(authSessionsTable).where(eq(authSessionsTable.userId, account.id));
      await transaction.delete(authTokensTable).where(and(
        eq(authTokensTable.userId, account.id),
        eq(authTokensTable.purpose, "reset_password"),
      ));
    }
  });

  pendingResets.forEach(({ account }) => {
    stdout.write(`Password reset for ${account.email}. The account is signed out everywhere.\n`);
  });
}

main()
  .catch((error: unknown) => {
    const message = error instanceof Error ? error.message : "The password reset could not be completed.";
    console.error(`\n${message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });