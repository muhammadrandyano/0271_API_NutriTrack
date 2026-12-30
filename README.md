# NutriTrack Backend API

REST API untuk aplikasi **NutriTrack**, aplikasi pemantauan asupan nutrisi harian yang dibangun menggunakan Node.js, Express.js, Firebase Authentication, dan Cloud Firestore.

Backend bertanggung jawab menangani autentikasi pengguna, pengelolaan data makanan, pencatatan konsumsi, serta penyajian ringkasan nutrisi. Setiap data pengguna disimpan secara terpisah berdasarkan Firebase UID yang telah diverifikasi.

## Teknologi yang Digunakan

- **Node.js 22+** – Runtime JavaScript.
- **Express 5** – Framework REST API.
- **Firebase Admin SDK 14.7+** – Integrasi Firebase Authentication dan Cloud Firestore.
- **Cloud Firestore** – Database NoSQL.
- **Helmet** – Pengamanan HTTP headers.
- **CORS** – Pengaturan akses lintas origin.
- **express-rate-limit** – Pembatasan request API.
- **Node.js Built-in Test Runner** – Pengujian otomatis backend.

## Arsitektur Sistem

Alur komunikasi aplikasi:

```text
Android Application
        |
        | HTTP Request + Firebase ID Token
        v
   Express REST API
        |
        v
 Firebase Authentication
 (Token Verification)
        |
        v
   API Controllers
        |
        v
    Data Models
        |
        v
    Cloud Firestore
```

Setiap request ke endpoint privat harus membawa Firebase ID Token yang valid. Backend memverifikasi token sebelum memberikan akses terhadap data pengguna.

## Struktur Folder

```text
0271_API_NutriTrack/
│
├── app.js
├── package.json
├── package-lock.json
├── .env.example
├── .gitignore
├── README.md
│
├── src/
│   ├── config/
│   │   ├── firebase.js
│   │   ├── runtime.js
│   │   └── testConnection.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── makananController.js
│   │   └── riwayatController.js
│   │
│   ├── middlewares/
│   │   ├── authMiddleware.js
│   │   └── errorHandler.js
│   │
│   ├── models/
│   │   ├── makananModel.js
│   │   ├── riwayatModel.js
│   │   └── userModel.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── makananRoutes.js
│   │   └── riwayatRoutes.js
│   │
│   ├── services/
│   ├── utils/
│   └── validations/
│
├── test/
├── testHelpers/
└── database/
```

*Struktur di atas menggambarkan komponen utama project; sesuaikan nama file dengan kondisi repository terbaru.*

## Persyaratan Sistem

Sebelum menjalankan backend, pastikan perangkat sudah memiliki:

- Node.js versi 22 atau lebih baru.
- npm.
- Git.
- Akun dan project Firebase.
- Firebase Authentication yang telah diaktifkan.
- Cloud Firestore yang telah dibuat.

## Instalasi dan Menjalankan Backend

### 1. Clone repository

```bash
git clone https://github.com/muhammadrandyano/0271_API_NutriTrack.git
```

### 2. Masuk ke folder project

```bash
cd 0271_API_NutriTrack
```

### 3. Install dependencies

```bash
npm install
```

### 4. Konfigurasi environment

Salin file `.env.example` menjadi `.env`.

```bash
copy .env.example .env
```

Sesuaikan konfigurasi environment berdasarkan kebutuhan pengembangan.

### 5. Konfigurasi Firebase Admin SDK

Backend mendukung beberapa metode penyediaan kredensial Firebase Admin:

1. Menggunakan `FIREBASE_SERVICE_ACCOUNT_PATH` untuk menunjuk file service account lokal.
2. Menggunakan `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, dan `FIREBASE_PRIVATE_KEY`.
3. Menggunakan Application Default Credentials pada lingkungan Google Cloud.

Untuk pengembangan lokal, backend juga mendukung pencarian otomatis file `serviceAccountKey.json` atau nama file legacy `serviceAccountKey.json.json` apabila konfigurasi kredensial lainnya tidak tersedia.

Pencarian otomatis file lokal tidak digunakan pada production.

**Penting:** File `.env`, service account JSON, dan private key tidak boleh diunggah ke repository GitHub.

### 6. Jalankan pengujian

```bash
npm test
```

### 7. Jalankan server

Mode development:

```bash
npm run dev
```

Mode normal:

```bash
npm start
```

Server menggunakan port berdasarkan konfigurasi `PORT`, dengan nilai default `3000`, dan mendengarkan pada `0.0.0.0`.

Jika berhasil, server dapat diakses melalui:

```text
http://localhost:3000
```

## Konfigurasi Keamanan

### Firebase Authentication

Endpoint privat memerlukan Firebase ID Token yang valid.

```http
Authorization: Bearer <firebase-id-token>
```

Firebase UID diperoleh dari token yang sudah diverifikasi. Pengguna tidak dapat menentukan UID pemilik data melalui request body atau parameter URL.

### Development Authentication Bypass

Konfigurasi `USE_DEV_BYPASS` secara default bernilai `false`.

Bypass hanya diperbolehkan untuk pengembangan lokal yang terisolasi. Server menolak startup apabila bypass diaktifkan pada lingkungan production.

### CORS

`CORS_ORIGIN` digunakan untuk menentukan daftar origin yang diperbolehkan. Nilainya berupa daftar origin HTTP/HTTPS tanpa path dan dipisahkan dengan koma.

Production wajib menggunakan allowlist origin yang valid.

### Rate Limiting

API memiliki pembatasan maksimal 300 request per 15 menit per alamat IP.

### Proxy Configuration

`TRUST_PROXY_HOPS` dapat digunakan untuk mengatur jumlah proxy tepercaya ketika backend berjalan di belakang reverse proxy. Gunakan bilangan bulat non-negatif sesuai topologi deployment.

## Struktur Database Firestore

Data pengguna disimpan menggunakan struktur berikut:

```text
users/
  {uid}/
    custom_foods/
      {foodId}
    riwayat/
      {historyId}
```

Keterangan:

- `users/{uid}` menyimpan profil pengguna.
- `custom_foods` menyimpan koleksi makanan milik pengguna.
- `riwayat` menyimpan catatan konsumsi makanan pengguna.

Pemisahan berdasarkan Firebase UID memastikan setiap pengguna hanya dapat mengakses data miliknya sendiri melalui backend.

## Dokumentasi Endpoint API

Seluruh endpoint mengembalikan respons JSON dengan properti `status` dan `success`.

### Health Check

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/` | Memeriksa status server API |

### Autentikasi dan Profil

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/profile` | Mendapatkan profil pengguna berdasarkan Firebase ID Token |
| POST | `/api/auth/sync` | Menyinkronkan profil pengguna ke Firestore |

Contoh request sinkronisasi:

```json
{
  "nama_lengkap": "Nama Pengguna"
}
```

Field nama bersifat opsional. Identitas pengguna tetap berasal dari Firebase ID Token yang telah diverifikasi.

### Makanan

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/makanan` | Mendapatkan seluruh makanan pengguna |
| GET | `/api/makanan/:id` | Mendapatkan detail makanan |
| POST | `/api/makanan` | Menambahkan makanan |
| PUT | `/api/makanan/:id` | Memperbarui makanan |
| DELETE | `/api/makanan/:id` | Menghapus makanan |

Contoh request menambahkan makanan:

```json
{
  "nama_makanan": "Nasi Putih",
  "kalori": 200,
  "protein": 4,
  "karbohidrat": 45,
  "lemak": 1,
  "porsi": "1 mangkuk"
}
```

### Riwayat Konsumsi

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/riwayat?tanggal=YYYY-MM-DD` | Mendapatkan riwayat dan ringkasan nutrisi |
| POST | `/api/riwayat` | Mencatat konsumsi makanan |
| DELETE | `/api/riwayat/:id` | Menghapus riwayat konsumsi |

Contoh request mencatat konsumsi:

```json
{
  "makanan_id": "food-document-id",
  "jumlah_porsi": 1.5,
  "tanggal": "2026-12-29"
}
```

Parameter tanggal bersifat opsional. Jika tidak diberikan, backend menggunakan tanggal UTC hari ini.

## Validasi dan Penanganan Error

Backend menerapkan validasi pada request untuk menjaga konsistensi data.

Ketentuan validasi meliputi:

- Nama makanan maksimal 120 karakter.
- Keterangan porsi maksimal 80 karakter.
- Angka nutrisi harus berupa angka finite dan tidak negatif.
- Jumlah porsi harus lebih besar dari nol.
- Tanggal harus menggunakan format `YYYY-MM-DD` dan merupakan tanggal kalender yang valid.
- ID dokumen Firestore harus valid.
- Ukuran request JSON maksimal 1 MB.

Backend juga menyediakan error handler terpusat untuk menghasilkan respons error JSON yang konsisten.

## Pengujian Backend

Pengujian dilakukan menggunakan Node.js Built-in Test Runner.

### 1. Unit Test dan HTTP Test

```bash
npm test
```

Pengujian mencakup:

- Health check.
- Autentikasi dan validasi Firebase token.
- Validasi request.
- CRUD makanan.
- CRUD riwayat konsumsi.
- Error handling.
- Konfigurasi keamanan.
- Pembatasan akses data berdasarkan Firebase UID.

Pengujian reguler tidak membutuhkan kredensial Firebase asli. Tes integrasi Firestore dilewati pada proses ini.

### 2. Firebase Connection Test

```bash
npm run test:firebase
```

Pengujian ini melakukan pemeriksaan baca-saja terhadap Firestore dan membutuhkan Firebase Admin credentials yang valid serta koneksi internet.

### 3. Firestore Integration Test

```bash
npm run test:integration
```

Tes integrasi dijalankan secara opt-in menggunakan konfigurasi:

```text
RUN_FIREBASE_INTEGRATION_TESTS=true
```

Pengujian mencakup proses CRUD makanan dan riwayat melalui HTTP dengan Firestore nyata.

Tes menggunakan UID bypass acak pada lingkungan non-production dan membersihkan dokumen yang dibuat selama pengujian. Jalankan hanya pada Firebase project yang memang disiapkan untuk pengujian.

Pengujian middleware juga mencakup token valid, token tidak valid, dan gangguan verifikasi Firebase melalui verifier yang diinjeksi.

## Progress Pengembangan

- [x] Implementasi REST API menggunakan Node.js dan Express.
- [x] Integrasi Firebase Admin SDK.
- [x] Integrasi Firebase Authentication.
- [x] Integrasi Cloud Firestore.
- [x] Middleware verifikasi Firebase ID Token.
- [x] Sinkronisasi profil pengguna.
- [x] CRUD makanan kustom.
- [x] Pencatatan konsumsi makanan.
- [x] Pengambilan riwayat konsumsi.
- [x] Penghapusan riwayat konsumsi.
- [x] Pemisahan data berdasarkan Firebase UID.
- [x] Validasi request dan parameter.
- [x] Centralized error handling.
- [x] Konfigurasi keamanan API.
- [x] Unit test dan HTTP test.
- [x] Firebase integration test opt-in.

## Repository

**GitHub Backend:**

https://github.com/muhammadrandyano/0271_API_NutriTrack.git

## Pengembang

**Muhammad Randyano**

- NIM: 20240140271
- Kelas: D
- Universitas Muhammadiyah Yogyakarta
- Tahun: 2026

---

*NutriTrack Backend API — Backend service untuk mendukung pengelolaan dan pemantauan asupan nutrisi harian.*
