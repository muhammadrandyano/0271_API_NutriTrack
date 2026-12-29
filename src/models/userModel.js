
const { db } = require("../config/firebase");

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
    const safeNama =
      nama ||
      (email ? email.split("@")[0] : "Pengguna NutriTrack");

    const safeEmail = email || `${firebase_uid}@firebase.local`;

    const userRef = usersCollection.doc(firebase_uid);
    const existingUser = await userRef.get();

    const data = {
      firebase_uid,
      nama_lengkap: safeNama,
      email: safeEmail,
      updated_at: new Date().toISOString(),
    };

    if (!existingUser.exists) {
      data.created_at = new Date().toISOString();
    }

    await userRef.set(data, { merge: true });

    return {
      id: firebase_uid,
      ...data,
    };
  },
};

module.exports = UserModel;
