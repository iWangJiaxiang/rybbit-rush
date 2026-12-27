import { OIDC_PROVIDER_ID } from "@rybbit/shared";
import { and, asc, eq, notExists, sql } from "drizzle-orm";
import { IS_CLOUD } from "../../lib/const.js";
import { db } from "./postgres.js";
import { account, user } from "./schema.js";
import { logger } from "../../lib/logger/logger.js";

export const initPostgres = async () => {
  try {
    const [oldestUser] = await db
      .select({ id: user.id, role: user.role })
      .from(user)
      .orderBy(asc(user.createdAt))
      .limit(1);
    if (oldestUser && oldestUser.role !== "admin") {
      // A linked identity must not gain system privileges by becoming the
      // oldest account after the original administrator is removed.
      const oidcLink = db
        .select({ id: account.id })
        .from(account)
        .where(and(eq(account.userId, oldestUser.id), eq(account.providerId, OIDC_PROVIDER_ID)));
      await db
        .update(user)
        .set({ role: "admin" })
        .where(and(eq(user.id, oldestUser.id), notExists(oidcLink)));
    }

    // Initialize AppSumo tables in cloud environments only
    if (IS_CLOUD) {
      await initializeAppSumoTables();
    }
  } catch (error) {
    console.error("Error initializing postgres:", error);
  }
};

/**
 * Creates AppSumo-specific tables if they don't exist
 * This runs only in cloud environments (IS_CLOUD === true)
 */
async function initializeAppSumoTables() {
  logger.info("Initializing AppSumo tables...");
  try {
    // Create 'appsumo' schema for AppSumo tables
    await db.execute(sql`CREATE SCHEMA IF NOT EXISTS appsumo`);

    // Create appsumo.licenses table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS appsumo.licenses (
        id SERIAL PRIMARY KEY NOT NULL,
        organization_id TEXT REFERENCES organization(id),
        license_key TEXT NOT NULL UNIQUE,
        tier TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'active',
        parent_license_key TEXT,
        activated_at TIMESTAMP,
        deactivated_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // Create appsumo.webhook_events table for audit trail
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS appsumo.webhook_events (
        id SERIAL PRIMARY KEY NOT NULL,
        license_key TEXT NOT NULL,
        event TEXT NOT NULL,
        payload TEXT NOT NULL,
        processed_at TIMESTAMP DEFAULT NOW(),
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    logger.info("AppSumo schema and tables initialized successfully");
  } catch (error) {
    logger.error(error, "Error initializing AppSumo tables:");
  }
}
