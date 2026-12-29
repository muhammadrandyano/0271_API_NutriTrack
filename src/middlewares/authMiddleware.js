const { getAuth } = require("../config/firebase");
const { isDevBypassEnabled } = require("../config/runtime");
const ApiError = require("../utils/apiError");

const invalidTokenCodes = new Set([
  "auth/argument-error",
  "auth/id-token-expired",
  "auth/id-token-revoked",
  "auth/invalid-id-token",
]);

function createVerifyFirebaseToken({
  getFirebaseAuth = getAuth,
  devBypassEnabled = isDevBypassEnabled,
} = {}) {
  return async function verifyFirebaseToken(req, res, next) {
    if (devBypassEnabled()) {
      req.user = {
        uid: "dev-user-nutritrack-0271",
        email: "dev.nutritrack@example.com",
        name: "Dev NutriTrack",
      };
      return next();
    }

    const authHeader = req.get("authorization");
    const tokenMatch = authHeader?.match(/^Bearer\s+(\S+)$/i);

    if (!tokenMatch) {
      return next(new ApiError(401, "Unauthorized: Token tidak ditemukan"));
    }

    let decodedToken;
    try {
      decodedToken = await getFirebaseAuth().verifyIdToken(tokenMatch[1]);
    } catch (error) {
      if (invalidTokenCodes.has(error.code)) {
        return next(
          new ApiError(
            401,
            "Unauthorized: Token tidak valid atau sudah kedaluwarsa"
          )
        );
      }

      return next(
        new ApiError(
          503,
          "Layanan autentikasi sementara tidak tersedia",
          { cause: error }
        )
      );
    }

    if (!decodedToken?.uid) {
      return next(new ApiError(401, "Unauthorized: Token tidak valid"));
    }

    req.user = decodedToken;
    return next();
  };
}

const verifyFirebaseToken = createVerifyFirebaseToken();
verifyFirebaseToken.create = createVerifyFirebaseToken;

module.exports = verifyFirebaseToken;
