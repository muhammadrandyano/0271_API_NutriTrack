
require("./runtime");
const { db } = require("./firebase");

async function testConnection() {
  await db.listCollections();
  console.log("Berhasil terhubung ke Firebase Firestore NutriTrack");
}

if (require.main === module) {
  testConnection().catch((error) => {
    console.error("Koneksi Firebase Firestore gagal:", error.code || "unknown");
    process.exitCode = 1;
  });
}

module.exports = testConnection;
