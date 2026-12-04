export function databaseIsConfigured() {
  const url = process.env.DATABASE_URL_POOLED || process.env.DATABASE_URL;
  return Boolean(url && !url.includes("postgres:password@localhost:5432/digital_services"));
}
