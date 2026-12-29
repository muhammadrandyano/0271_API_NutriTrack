# NutriTrack Backend API

REST API NutriTrack menggunakan Node.js, Express.js, Firebase Authentication,
dan Cloud Firestore. Data makanan, riwayat konsumsi, dan profil disimpan di
Firestore pada dokumen milik Firebase UID masing-masing pengguna.

## Teknologi

- Node.js 22 atau lebih baru (syarat Firebase Admin SDK 14)
- Express 5
- Firebase Admin SDK 14.7+ (Authentication dan Firestore)
- Helmet, CORS, dan express-rate-limit
- Node.js built-in test runner

## Struktur

```text
app.js
src/
  config/          Firebase, runtime environment, dan pemeriksaan koneksi
  controllers/     Handler endpoint auth, makanan, dan riwayat
  middlewares/     Verifikasi Firebase ID token
  models/          Operasi Firestore dengan scope Firebase UID
  routes/          Routing API
  validations/     Validasi payload dan parameter
test/              Tes validasi dan endpoint HTTP
testHelpers/       Helper dispatch untuk tes controller
```

## Persyaratan dan menjalankan lokal

1. Gunakan Node.js 22+ dan jalankan `npm install`.
2. Salin `.env.example` menjadi `.env`, lalu isi konfigurasi yang diperlukan.
3. Siapkan kredensial Firebase Admin melalui salah satu cara di bawah ini.
4. Jalankan `npm test`, lalu mulai server dengan `npm run dev` atau
   `npm start`. Server mendengarkan pada `0.0.0.0` dan port dari `PORT`
   (default `3000`).

File `.env`, service account JSON, dan file private key tidak boleh masuk Git.
`.gitignore` melindungi file tersebut; `.env.example` hanya berisi placeholder.

### Firebase Admin dan Firestore

Pilih salah satu:

- Set `FIREBASE_SERVICE_ACCOUNT_PATH` ke path file service account lokal; atau
- Set `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, dan
  `FIREBASE_PRIVATE_KEY` (newline private key ditulis sebagai `\n`); atau
- Gunakan Application Default Credentials pada lingkungan Google Cloud.

Pada development lokal saja, jika konfigurasi di atas tidak diatur, server
otomatis memakai `serviceAccountKey.json` atau nama file legacy
`serviceAccountKey.json.json` jika tersedia. Kedua nama dilindungi `.gitignore`.
Di production tidak ada pencarian otomatis file lokal.

`npm run test:firebase` melakukan pemeriksaan baca-saja dengan meminta daftar
koleksi Firestore. Perintah ini membutuhkan Firebase Admin credentials yang
valid dan akses jaringan; tidak berjalan sebagai bagian dari `npm test`.

`USE_DEV_BYPASS` default-nya `false`. Aktifkan hanya untuk pengembangan lokal
yang terisolasi. Server akan menolak startup bila bypass diaktifkan dengan
`NODE_ENV=production`. `DEV_BYPASS_UID` hanya mengubah UID lokal saat bypass
aktif; nilai default tetap `dev-user-nutritrack-0271`. Endpoint data saat
bypass aktif tetap memakai Firestore.

`CORS_ORIGIN` adalah daftar origin HTTP(S) tanpa path yang dipisahkan koma.
Production wajib memiliki allowlist valid. Di development, bila tidak diatur,
middleware CORS memakai default package yang mengizinkan request browser dari
semua origin; atur allowlist khusus bila dibutuhkan.

Jika server berjalan di belakang reverse proxy, `TRUST_PROXY_HOPS` dapat
diatur ke jumlah hop tepercaya (bilangan bulat, misalnya `1`). Jangan gunakan
nilai boolean `true`; jumlah hop harus sesuai topologi proxy deployment.

## Autentikasi

Kecuali endpoint health, endpoint API membutuhkan Firebase ID token:

```http
Authorization: Bearer <firebase-id-token>
```

Data dipisahkan per UID dari token terverifikasi di Firestore:

- `users/{uid}`
- `users/{uid}/custom_foods/{foodId}`
- `users/{uid}/riwayat/{historyId}`

Klien tidak dapat memilih UID pemilik lewat request body atau parameter.

## Endpoint

Semua endpoint mengembalikan JSON dengan `status` dan `success`. Respons data
berhasil menggunakan properti `data`; error menyertakan `message`.

| Method | Path | Keterangan |
| --- | --- | --- |
| `GET` | `/` | Health check tanpa autentikasi |
| `GET` | `/api/profile` | Profil dari Firebase ID token |
| `POST` | `/api/auth/sync` | Sinkronkan nama/email Firebase ke Firestore; body opsional `{ "nama_lengkap": "Nama" }` |
| `GET` | `/api/makanan` | Daftar makanan milik pengguna |
| `GET` | `/api/makanan/:id` | Detail makanan milik pengguna |
| `POST` | `/api/makanan` | Buat makanan kustom |
| `PUT` | `/api/makanan/:id` | Ganti data makanan kustom |
| `DELETE` | `/api/makanan/:id` | Hapus makanan kustom |
| `GET` | `/api/riwayat?tanggal=YYYY-MM-DD` | Riwayat dan ringkasan nutrisi per tanggal (default: tanggal UTC hari ini) |
| `POST` | `/api/riwayat` | Catat konsumsi makanan milik pengguna |
| `DELETE` | `/api/riwayat/:id` | Hapus riwayat milik pengguna |

Contoh body makanan (kalori wajib; nilai nutrisi lain default `0`):

```json
{
  "nama_makanan": "Nasi putih",
  "kalori": 200,
  "protein": 4,
  "karbohidrat": 45,
  "lemak": 1,
  "porsi": "1 mangkuk"
}
```

Contoh body riwayat:

```json
{
  "makanan_id": "food-document-id",
  "jumlah_porsi": 1.5,
  "tanggal": "2026-12-29"
}
```

Nama makanan dibatasi 120 karakter, porsi 80 karakter, angka nutrisi harus
finite dan tidak negatif, jumlah porsi harus lebih besar dari nol, dan tanggal
mengikuti tanggal kalender `YYYY-MM-DD` yang valid. Body JSON dibatasi 1 MB;
API dibatasi 300 request per 15 menit per alamat IP.

## Pengujian

- `npm test`: tes unit validasi dan tes HTTP health, autentikasi tanpa token,
  handler error, controller, model dengan Firestore fake, serta konfigurasi
  security. Tidak memerlukan credential Firebase; tes integrasi Firestore
  dilewati.
- `npm run test:firebase`: koneksi baca-saja ke Firestore; perlu credential
  lokal/deployment dan tidak mencetak nilai credential.
- `npm run test:integration`: CRUD makanan dan riwayat melalui HTTP dan
  Firestore nyata. Opt-in dengan `RUN_FIREBASE_INTEGRATION_TESTS=true` serta
  credential Firebase. Tes menggunakan UID bypass acak dan membersihkan hanya
  dokumen yang dibuatnya; jangan jalankan pada project yang tidak boleh menerima
  penulisan data.

Middleware Firebase diuji dengan verifier terinjeksi untuk token valid,
invalid, dan outage. Tes integrasi menggunakan development bypass dan tidak
menguji token ID yang diterbitkan Firebase; untuk menguji token sungguhan,
gunakan token uji dari Firebase project Anda.

## Progress

- Server Express, konfigurasi Firebase Admin, dan middleware keamanan tersedia.
- Token Firebase diverifikasi sebelum mengakses endpoint privat.
- CRUD makanan, sinkronisasi profil, serta pencatatan/penghapusan riwayat
  menggunakan scope Firebase UID.
- Penulisan makanan dan riwayat berjalan dalam transaksi Firestore; CRUD
  endpoint dan cleanup data uji dapat diperiksa lewat tes integrasi opt-in.
- Validasi request, error JSON terpusat, dokumentasi endpoint, serta tes
  unit/HTTP tersedia.
