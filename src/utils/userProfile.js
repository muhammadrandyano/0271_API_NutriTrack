function buildUserData(
  { firebase_uid, nama, email },
  existingUser,
  timestamp
) {
  if (
    typeof firebase_uid !== "string" ||
    firebase_uid.trim().length === 0 ||
    firebase_uid.length > 128
  ) {
    throw new TypeError("Firebase UID tidak valid");
  }

  const data = {
    firebase_uid,
    updated_at: timestamp,
  };

  const validName = typeof nama === "string" ? nama.trim() : "";
  const validEmail = typeof email === "string" ? email.trim() : "";

  if (validName) {
    data.nama_lengkap = validName;
  } else if (existingUser?.nama_lengkap) {
    data.nama_lengkap = existingUser.nama_lengkap;
  } else if (validEmail) {
    data.nama_lengkap = validEmail.split("@")[0];
  } else {
    data.nama_lengkap = "Pengguna NutriTrack";
  }

  if (validEmail) {
    data.email = validEmail;
  }

  if (!existingUser) {
    data.created_at = timestamp;
  }

  return data;
}

module.exports = buildUserData;
