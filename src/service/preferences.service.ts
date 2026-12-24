import { eq } from "drizzle-orm";

import { db } from "@/database/client";
import { appPreferences } from "@/database/schema";

const PREFERENCES_ID = "default";

export async function getAppPreferences() {
  const [savedPreferences] = await db
    .select()
    .from(appPreferences)
    .where(eq(appPreferences.id, PREFERENCES_ID))
    .limit(1);

  if (savedPreferences) {
    return savedPreferences;
  }

  const now = Date.now();
  await db
    .insert(appPreferences)
    .values({
      id: PREFERENCES_ID,
      hideBalances: false,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoNothing();

  const [createdPreferences] = await db
    .select()
    .from(appPreferences)
    .where(eq(appPreferences.id, PREFERENCES_ID))
    .limit(1);

  if (!createdPreferences) {
    throw new Error("Could not initialize app preferences.");
  }

  return createdPreferences;
}

export async function setBalancesHidden(hideBalances: boolean) {
  const preferences = await getAppPreferences();
  await db
    .update(appPreferences)
    .set({ hideBalances, updatedAt: Date.now() })
    .where(eq(appPreferences.id, preferences.id));
}
