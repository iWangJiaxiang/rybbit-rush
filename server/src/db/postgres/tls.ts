// Read after dotenv.config() in the app, Better Auth and Drizzle Kit.
export function getPostgresTls() {
  const enabled = process.env.POSTGRES_SSL?.trim().toLowerCase();
  if (!enabled || enabled === "false") return undefined;
  if (enabled !== "true") throw new Error("POSTGRES_SSL must be true or false");

  const ca = process.env.POSTGRES_SSL_CA?.trim().replace(/\\n/g, "\n");
  return { rejectUnauthorized: true, ca: ca || undefined };
}
