require("dotenv").config();

const isProduction = process.env.NODE_ENV?.toLowerCase() === "production";
const devBypassEnabled = process.env.USE_DEV_BYPASS === "true";
const configuredDevBypassUid = process.env.DEV_BYPASS_UID?.trim();
const devBypassUid =
  configuredDevBypassUid || "dev-user-nutritrack-0271";
const corsOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const rawTrustProxyHops = process.env.TRUST_PROXY_HOPS?.trim();
const trustProxyHops =
  rawTrustProxyHops === undefined || rawTrustProxyHops === ""
    ? undefined
    : Number(rawTrustProxyHops);

if (isProduction && devBypassEnabled) {
  throw new Error("USE_DEV_BYPASS tidak boleh aktif di production");
}

if (devBypassUid.length > 128 || devBypassUid.includes("/")) {
  throw new Error("DEV_BYPASS_UID tidak valid");
}

if (isProduction && corsOrigins.length === 0) {
  throw new Error("CORS_ORIGIN wajib diatur di production");
}

if (
  trustProxyHops !== undefined &&
  (!Number.isSafeInteger(trustProxyHops) || trustProxyHops < 0)
) {
  throw new Error("TRUST_PROXY_HOPS harus berupa bilangan bulat nol atau lebih");
}

for (const origin of corsOrigins) {
  let parsedOrigin;
  try {
    parsedOrigin = new URL(origin);
  } catch {
    throw new Error("CORS_ORIGIN harus berisi origin HTTP(S) yang valid");
  }

  if (
    !["http:", "https:"].includes(parsedOrigin.protocol) ||
    parsedOrigin.origin !== origin
  ) {
    throw new Error("CORS_ORIGIN harus berisi origin HTTP(S), tanpa path");
  }
}

function getCorsOrigins() {
  return [...new Set(corsOrigins)];
}

function getDevBypassUser() {
  return {
    uid: devBypassUid,
    email: "dev.nutritrack@example.com",
    name: "Dev NutriTrack",
  };
}

module.exports = {
  isProduction,
  isDevBypassEnabled: () => devBypassEnabled && !isProduction,
  getCorsOrigins,
  getTrustProxyHops: () => trustProxyHops,
  getDevBypassUser,
};
