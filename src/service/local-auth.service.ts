import * as Crypto from "expo-crypto";
import { pbkdf2Async } from "@noble/hashes/pbkdf2.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex, hexToBytes } from "@noble/hashes/utils.js";
import { and, eq, ne } from "drizzle-orm";

import { db } from "@/database/client";
import { authSessions, localProfiles } from "@/database/schema";

const SESSION_ID = 1;
const PASSWORD_ITERATIONS = 600_000;

export type LocalProfile = Pick<
  typeof localProfiles.$inferSelect,
  "id" | "name" | "email" | "createdAt"
>;

export type LocalAuthState = {
  profile: LocalProfile | null;
  hasAccount: boolean;
};

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function validateEmail(email: string) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Enter a valid email address.");
  }
}

async function hashPassword(password: string, salt: string) {
  const hash = await pbkdf2Async(sha256, password, hexToBytes(salt), {
    c: PASSWORD_ITERATIONS,
    dkLen: 32,
    asyncTick: 10,
  });
  return bytesToHex(hash);
}

function hashesMatch(first: string, second: string) {
  if (first.length !== second.length) {
    return false;
  }

  let difference = 0;
  for (let index = 0; index < first.length; index += 1) {
    difference |= first.charCodeAt(index) ^ second.charCodeAt(index);
  }
  return difference === 0;
}

export async function getLocalAuthState(): Promise<LocalAuthState> {
  const [session] = await db
    .select({
      id: localProfiles.id,
      name: localProfiles.name,
      email: localProfiles.email,
      createdAt: localProfiles.createdAt,
    })
    .from(authSessions)
    .innerJoin(localProfiles, eq(authSessions.userId, localProfiles.id))
    .where(eq(authSessions.id, SESSION_ID))
    .limit(1);

  if (session) {
    return { profile: session, hasAccount: true };
  }

  const [account] = await db
    .select({ id: localProfiles.id })
    .from(localProfiles)
    .limit(1);

  return { profile: null, hasAccount: Boolean(account) };
}

export async function createLocalAccount(input: {
  name: string;
  email: string;
  password: string;
}) {
  const name = input.name.trim();
  const email = normalizeEmail(input.email);
  if (!name) {
    throw new Error("Enter your name.");
  }
  validateEmail(email);
  if (input.password.length < 8) {
    throw new Error("Use a password with at least 8 characters.");
  }

  const id = Crypto.randomUUID();
  const salt = bytesToHex(await Crypto.getRandomBytesAsync(16));
  const passwordHash = await hashPassword(input.password, salt);
  const now = Date.now();

  await db.transaction(async (tx) => {
    const [existingAccount] = await tx
      .select({ id: localProfiles.id })
      .from(localProfiles)
      .limit(1);

    if (existingAccount) {
      throw new Error("A local account already exists. Sign in instead.");
    }

    await tx.insert(localProfiles).values({
      id,
      name,
      email,
      passwordSalt: salt,
      passwordHash,
      createdAt: now,
      updatedAt: now,
    });
    await tx.insert(authSessions).values({
      id: SESSION_ID,
      userId: id,
      createdAt: now,
    });
  });
}

export async function signInLocalAccount(emailInput: string, password: string) {
  const email = normalizeEmail(emailInput);
  const [account] = await db
    .select()
    .from(localProfiles)
    .where(eq(localProfiles.email, email))
    .limit(1);

  if (!account) {
    throw new Error("Email or password is incorrect.");
  }

  const candidateHash = await hashPassword(password, account.passwordSalt);
  if (!hashesMatch(candidateHash, account.passwordHash)) {
    throw new Error("Email or password is incorrect.");
  }

  await db
    .insert(authSessions)
    .values({
      id: SESSION_ID,
      userId: account.id,
      createdAt: Date.now(),
    })
    .onConflictDoUpdate({
      target: authSessions.id,
      set: { userId: account.id, createdAt: Date.now() },
    });
}

export async function updateLocalProfile(input: {
  id: string;
  name: string;
  email: string;
}) {
  const name = input.name.trim();
  const email = normalizeEmail(input.email);
  if (!name) {
    throw new Error("Enter your name.");
  }
  validateEmail(email);

  const [duplicateEmail] = await db
    .select({ id: localProfiles.id })
    .from(localProfiles)
    .where(and(eq(localProfiles.email, email), ne(localProfiles.id, input.id)))
    .limit(1);
  if (duplicateEmail) {
    throw new Error("That email address is already in use.");
  }

  const result = await db
    .update(localProfiles)
    .set({ name, email, updatedAt: Date.now() })
    .where(eq(localProfiles.id, input.id))
    .run();

  if (result.changes === 0) {
    throw new Error("Local profile was not found.");
  }
}

export async function signOutLocalAccount() {
  await db.delete(authSessions).where(eq(authSessions.id, SESSION_ID));
}
