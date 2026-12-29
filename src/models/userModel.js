
const { db } = require("../config/firebase");
const buildUserData = require("../utils/userProfile");

const usersCollection = db.collection("users");

const UserModel = {
  // Cari pengguna berdasarkan Firebase UID
  findByFirebaseUid: async (firebaseUid) => {
    const doc = await usersCollection.doc(firebaseUid).get();

    if (!doc.exists) return null;

    return {
      id: doc.id,
      firebase_uid: doc.id,
      ...doc.data(),
    };
  },

  // Tambahkan atau perbarui data pengguna
  upsertFromFirebase: async ({ firebase_uid, nama, email }) => {
    const userRef = usersCollection.doc(firebase_uid);
    const timestamp = new Date().toISOString();

    return db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(userRef);
      const existingUser = snapshot.exists ? snapshot.data() : null;
      const data = buildUserData(
        { firebase_uid, nama, email },
        existingUser,
        timestamp
      );

      transaction.set(userRef, data, { merge: true });

      return {
        id: firebase_uid,
        ...existingUser,
        ...data,
      };
    });
  },
};

module.exports = UserModel;
