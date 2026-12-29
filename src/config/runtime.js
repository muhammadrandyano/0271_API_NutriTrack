require("dotenv").config();

const isProduction = process.env.NODE_ENV?.toLowerCase() === "production";
const devBypassEnabled = process.env.USE_DEV_BYPASS === "true";

if (isProduction && devBypassEnabled) {
  throw new Error("USE_DEV_BYPASS tidak boleh aktif di production");
}

function getCorsOrigins() {
  return (process.env.CORS_ORIGIN || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

module.exports = {
  isProduction,
  isDevBypassEnabled: () => devBypassEnabled && !isProduction,
  getCorsOrigins,
};
