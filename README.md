# Bucket Storage — UAS Cloud Computing (UNPAM)

Aplikasi simulasi **Bucket Storage** berbasis web untuk pengelolaan dokumen akademik institusi pendidikan (Frontend + Backend Express + siap deploy ke Vercel / Cloud Server).

## Fitur Utama (Sesuai Ketentuan UAS)
1. **5 Bucket Default**:
   - `bucket-akademik` (Penyimpanan data mahasiswa)
   - `bucket-dosen` (Penyimpanan data dosen)
   - `bucket-materi` (Penyimpanan materi perkuliahan)
   - `bucket-administrasi` (Dokumen administrasi)
   - `bucket-arsip` (Penyimpanan arsip akademik)
2. **Struktur Folder**:
   - Sudah terisi folder sesuai ketentuan pada tiap bucket (`Data Mahasiswa`, `Data Nilai`, `Kartu_Rencana_Studi`, `Transkrip_Nilai`, `Data Dosen`, `RPS`, `Materi_Pengajaran`, dll).
   - Mendukung pembuatan folder baru di setiap bucket.
3. **Upload File (Drag & Drop / Tombol Unggah)**:
   - Sudah terisi minimal 3 file contoh pada setiap bucket (total 15 file: PDF, DOCX, XLSX, JPG).
   - Mendukung unggah file baru secara langsung.
4. **Fitur Pencarian Real-time**:
   - Cari file atau folder berdasarkan nama dan kata kunci.
5. **Manajemen Bucket**:
   - Buat bucket baru, hapus bucket, serta ringkasan total ukuran terpakai.

## Cara Menjalankan di Lokal
```bash
npm install
npm start
```
Buka browser di `http://localhost:3000`.

## Cara Deploy ke GitHub & Vercel
1. Ekstrak folder ini dan push ke repository GitHub baru:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Bucket Storage UAS Cloud Computing"
   git branch -M main
   git remote add origin <URL_REPO_GITHUB_ANDA>
   git push -u origin main
   ```
2. Login ke [Vercel](https://vercel.com), klik **Add New Project**, lalu pilih repository GitHub Anda.
3. Klik **Deploy** (konfigurasi `vercel.json` sudah disertakan).
