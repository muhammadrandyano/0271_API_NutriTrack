# NutriTrack Backend API

REST API NutriTrack menggunakan Node.js, Express.js, Firebase Authentication,
dan Cloud Firestore. Data makanan, riwayat konsumsi, dan profil disimpan di
Firestore pada dokumen milik Firebase UID masing-masing pengguna.

## Teknologi

- Node.js 20 atau lebih baru
- Express 5
- Firebase Admin SDK (Authentication dan Firestore)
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
```

## Persyaratan dan menjalankan lokal

1. Gunakan Node.js 20+ dan jalankan `npm install`.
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
`NODE_ENV=production`. Endpoint data saat bypass aktif tetap memakai Firestore.

`CORS_ORIGIN` adalah daftar origin yang dipisahkan koma. Jika tidak diatur,
middleware CORS menggunakan default package (mengizinkan request browser dari
semua origin); atur allowlist khusus untuk deployment.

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
  serta endpoint tidak dikenal; tidak memerlukan credential Firebase.
- `npm run test:firebase`: koneksi baca-saja ke Firestore; perlu credential
  lokal/deployment dan tidak mencetak nilai credential.

CRUD Firestore dan verifikasi token sungguhan memerlukan Firebase project serta
token uji dari project tersebut; tes otomatis lokal tidak mengklaim
menjalankan operasi itu.

## Progress

- Server Express, konfigurasi Firebase Admin, dan middleware keamanan tersedia.
- Token Firebase diverifikasi sebelum mengakses endpoint privat.
- CRUD makanan, sinkronisasi profil, serta pencatatan/penghapusan riwayat
  menggunakan scope Firebase UID.
- Validasi request dan dokumentasi endpoint tersedia; tes HTTP dan validasi
  dijalankan melalui `npm test`.
