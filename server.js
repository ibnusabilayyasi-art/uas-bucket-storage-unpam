const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-memory / JSON file store (compatible with local & serverless demo)
const DATA_FILE = path.join(__dirname, 'data.json');
const UPLOAD_DIR = path.join(__dirname, 'uploads');

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Konfigurasi multer untuk upload file (PDF, DOCX, XLSX, JPG)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safeName}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowed = ['.pdf', '.docx', '.xlsx', '.jpg', '.jpeg', '.png'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext)) cb(null, true);
  else cb(new Error('Format file tidak didukung. Gunakan PDF, DOCX, XLSX, atau JPG.'));
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 10 * 1024 * 1024 } });

// Default seed data sesuai ketentuan UAS Cloud Computing UNPAM
const defaultData = {
  buckets: [
    {
      name: 'bucket-akademik',
      description: 'Penyimpanan data mahasiswa',
      createdAt: '2026-12-01T08:00:00Z',
      folders: ['Data Mahasiswa', 'Data Nilai', 'Kartu_Rencana_Studi', 'Transkrip_Nilai'],
      files: [
        { id: 'f1', name: 'Data_Mahasiswa_SI_Semester5.xlsx', folder: 'Data Mahasiswa', size: 245760, type: 'XLSX', uploadedAt: '2026-12-02T09:15:00Z' },
        { id: 'f2', name: 'KRS_Gasal_2026.pdf', folder: 'Kartu_Rencana_Studi', size: 184320, type: 'PDF', uploadedAt: '2026-12-03T10:30:00Z' },
        { id: 'f3', name: 'Transkrip_Nilai_Sementara.pdf', folder: 'Transkrip_Nilai', size: 312400, type: 'PDF', uploadedAt: '2026-12-04T14:20:00Z' }
      ]
    },
    {
      name: 'bucket-dosen',
      description: 'Penyimpanan data dosen',
      createdAt: '2026-12-01T08:05:00Z',
      folders: ['Data Dosen', 'RPS', 'Materi_Pengajaran'],
      files: [
        { id: 'f4', name: 'Profil_Dosen_FILKOM.docx', folder: 'Data Dosen', size: 156800, type: 'DOCX', uploadedAt: '2026-12-02T11:00:00Z' },
        { id: 'f5', name: 'RPS_Cloud_Computing_2026.pdf', folder: 'RPS', size: 428000, type: 'PDF', uploadedAt: '2026-12-03T13:10:00Z' },
        { id: 'f6', name: 'Foto_Struktur_Dosen.jpg', folder: 'Data Dosen', size: 512000, type: 'JPG', uploadedAt: '2026-12-05T08:45:00Z' }
      ]
    },
    {
      name: 'bucket-materi',
      description: 'Penyimpanan materi perkuliahan',
      createdAt: '2026-12-01T08:10:00Z',
      folders: ['Cloud_Computing', 'Pemrograman_Web', 'Basis_Data'],
      files: [
        { id: 'f7', name: 'Modul_Pertemuan_01_Pengantar_Cloud.pdf', folder: 'Cloud_Computing', size: 1245000, type: 'PDF', uploadedAt: '2026-12-02T15:00:00Z' },
        { id: 'f8', name: 'Latihan_Object_Storage.docx', folder: 'Cloud_Computing', size: 98400, type: 'DOCX', uploadedAt: '2026-12-04T16:20:00Z' },
        { id: 'f9', name: 'Skema_Relasi_Database.jpg', folder: 'Basis_Data', size: 389120, type: 'JPG', uploadedAt: '2026-12-06T09:10:00Z' }
      ]
    },
    {
      name: 'bucket-administrasi',
      description: 'Dokumen administrasi',
      createdAt: '2026-12-01T08:15:00Z',
      folders: ['Surat_Keterangan', 'Jadwal_Kuliah', 'Form_Administrasi'],
      files: [
        { id: 'f10', name: 'Jadwal_UAS_Gasal_2026.xlsx', folder: 'Jadwal_Kuliah', size: 142300, type: 'XLSX', uploadedAt: '2026-12-03T08:00:00Z' },
        { id: 'f11', name: 'Surat_Aktif_Kuliah_Template.docx', folder: 'Surat_Keterangan', size: 76500, type: 'DOCX', uploadedAt: '2026-12-04T11:30:00Z' },
        { id: 'f12', name: 'Form_Pengajuan_Cuti.pdf', folder: 'Form_Administrasi', size: 204800, type: 'PDF', uploadedAt: '2026-12-05T13:40:00Z' }
      ]
    },
    {
      name: 'bucket-arsip',
      description: 'Penyimpanan arsip akademik',
      createdAt: '2026-12-01T08:20:00Z',
      folders: ['Arsip_2025', 'Arsip_2026', 'Dokumen_Akreditasi'],
      files: [
        { id: 'f13', name: 'Laporan_Akreditasi_Prodi_SI.pdf', folder: 'Dokumen_Akreditasi', size: 2150400, type: 'PDF', uploadedAt: '2026-12-02T10:00:00Z' },
        { id: 'f14', name: 'Rekap_Kelulusan_2025.xlsx', folder: 'Arsip_2025', size: 327680, type: 'XLSX', uploadedAt: '2026-12-05T14:50:00Z' },
        { id: 'f15', name: 'Dokumentasi_Wisuda_2026.jpg', folder: 'Arsip_2026', size: 845000, type: 'JPG', uploadedAt: '2026-12-06T16:15:00Z' }
      ]
    }
  ]
};

function readData() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify(defaultData, null, 2));
      return JSON.parse(JSON.stringify(defaultData));
    }
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
  } catch (err) {
    return JSON.parse(JSON.stringify(defaultData));
  }
}

function writeData(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.warn('Read-only filesystem (serverless mode): perubahan disimpan di memori/client.');
  }
}

// API: List semua bucket
app.get('/api/buckets', (req, res) => {
  const data = readData();
  res.json(data.buckets);
});

// API: Buat bucket baru
app.post('/api/buckets', (req, res) => {
  const { name, description } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Nama bucket wajib diisi.' });
  }
  const cleanName = name.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '-');
  const data = readData();
  if (data.buckets.some(b => b.name === cleanName)) {
    return res.status(409).json({ error: 'Bucket dengan nama tersebut sudah ada.' });
  }
  const newBucket = {
    name: cleanName,
    description: description || 'Penyimpanan dokumen cloud',
    createdAt: new Date().toISOString(),
    folders: [],
    files: []
  };
  data.buckets.push(newBucket);
  writeData(data);
  res.status(201).json(newBucket);
});

// API: Hapus bucket
app.delete('/api/buckets/:name', (req, res) => {
  const data = readData();
  const idx = data.buckets.findIndex(b => b.name === req.params.name);
  if (idx === -1) return res.status(404).json({ error: 'Bucket tidak ditemukan.' });
  data.buckets.splice(idx, 1);
  writeData(data);
  res.json({ message: `Bucket ${req.params.name} berhasil dihapus.` });
});

// API: Buat folder baru di dalam bucket
app.post('/api/buckets/:name/folders', (req, res) => {
  const { folderName } = req.body;
  if (!folderName || !folderName.trim()) {
    return res.status(400).json({ error: 'Nama folder wajib diisi.' });
  }
  const data = readData();
  const bucket = data.buckets.find(b => b.name === req.params.name);
  if (!bucket) return res.status(404).json({ error: 'Bucket tidak ditemukan.' });
  if (bucket.folders.includes(folderName.trim())) {
    return res.status(409).json({ error: 'Folder sudah ada.' });
  }
  bucket.folders.push(folderName.trim());
  writeData(data);
  res.status(201).json(bucket);
});

// API: Upload file ke bucket/folder
app.post('/api/buckets/:name/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Tidak ada file yang diunggah.' });
  const data = readData();
  const bucket = data.buckets.find(b => b.name === req.params.name);
  if (!bucket) return res.status(404).json({ error: 'Bucket tidak ditemukan.' });

  const folder = req.body.folder || '';
  const ext = path.extname(req.file.originalname).replace('.', '').toUpperCase();
  const fileEntry = {
    id: 'f_' + Date.now(),
    name: req.file.originalname,
    folder,
    size: req.file.size,
    type: ext,
    storedAs: req.file.filename,
    uploadedAt: new Date().toISOString()
  };
  bucket.files.push(fileEntry);
  writeData(data);
  res.status(201).json(fileEntry);
});

// API: Hapus file
app.delete('/api/buckets/:name/files/:fileId', (req, res) => {
  const data = readData();
  const bucket = data.buckets.find(b => b.name === req.params.name);
  if (!bucket) return res.status(404).json({ error: 'Bucket tidak ditemukan.' });
  bucket.files = bucket.files.filter(f => f.id !== req.params.fileId);
  writeData(data);
  res.json({ message: 'File berhasil dihapus.' });
});

// API: Pencarian file lintas bucket atau di dalam bucket
app.get('/api/search', (req, res) => {
  const q = (req.query.q || '').toLowerCase().trim();
  const bucketName = req.query.bucket;
  const data = readData();
  const results = [];

  for (const b of data.buckets) {
    if (bucketName && b.name !== bucketName) continue;
    for (const f of b.files) {
      if (!q || f.name.toLowerCase().includes(q) || f.folder.toLowerCase().includes(q)) {
        results.push({ ...f, bucket: b.name });
      }
    }
  }
  res.json(results);
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Fallback ke index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server Bucket Storage berjalan di http://localhost:${PORT}`);
  });
}

module.exports = app;
