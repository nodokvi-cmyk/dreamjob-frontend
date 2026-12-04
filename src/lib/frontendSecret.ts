export function frontendSecretHeaders(): Record<string, string> {
  if (typeof window !== "undefined") return {};
  const secret = process.env.FRONTEND_SHARED_SECRET ?? "";
  return secret === "" ? {} : { "X-Frontend-Secret": secret };
}
