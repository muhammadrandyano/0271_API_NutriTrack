const fs = require("node:fs");
const path = require("node:path");
const {
  applicationDefault,
  cert,
  getApps,
  initializeApp,
} = require("firebase-admin/app");
const { getAuth: createAuth } = require("firebase-admin/auth");
const { getFirestore } = require("firebase-admin/firestore");

let firebaseApp;

function getFirebaseApp() {
  if (firebaseApp) {
    return firebaseApp;
  }

  firebaseApp =
    getApps()[0] ||
    initializeApp({
      credential: getCredential(),
      projectId: process.env.FIREBASE_PROJECT_ID,
    });

  return firebaseApp;
}

function getCredential() {
  const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;

  if (serviceAccountPath) {
    return loadServiceAccount(serviceAccountPath);
  }

  const { FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY } =
    process.env;

  if (FIREBASE_PROJECT_ID && FIREBASE_CLIENT_EMAIL && FIREBASE_PRIVATE_KEY) {
    return cert({
      projectId: FIREBASE_PROJECT_ID,
      clientEmail: FIREBASE_CLIENT_EMAIL,
      privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
    });
  }

  if (process.env.NODE_ENV?.toLowerCase() !== "production") {
    const localServiceAccount = [
      "serviceAccountKey.json",
      "serviceAccountKey.json.json",
    ].find((candidate) => fs.existsSync(path.resolve(candidate)));

    if (localServiceAccount) {
      return loadServiceAccount(localServiceAccount);
    }
  }

  return applicationDefault();
}

function loadServiceAccount(serviceAccountPath) {
  const absolutePath = path.resolve(serviceAccountPath);
  const serviceAccount = JSON.parse(fs.readFileSync(absolutePath, "utf8"));
  return cert(serviceAccount);
}

function getAuth() {
  return createAuth(getFirebaseApp());
}

module.exports = {
  getAuth,
  get db() {
    return getFirestore(getFirebaseApp());
  },
};