import "dotenv/config";

export const POSTGRES_CONNECTION_URL = requireEnv("POSTGRES_CONNECTION_URL");
export const SUPABASE_URL = requireEnv("SUPABASE_URL");
export const SUPABASE_SECRET_KEY = requireEnv("SUPABASE_SECRET_KEY");
export const ADMIN_EMAIL_LIST = requireEnv("ADMIN_EMAIL_LIST");
export const MCP_KEY = requireEnv("MCP_KEY");

export function getSmtpConfig() {
  const port = Number(requireEnv("SMTP_PORT"));
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("SMTP_PORT must be a valid TCP port");
  }

  return {
    host: requireEnv("SMTP_HOST"),
    port,
    user: requireEnv("SMTP_USER"),
    pass: requireEnv("SMTP_PASS"),
    from: requireEnv("SMTP_FROM")
  };
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (value === undefined || value === "") {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}
