const DEFAULT_BUCKETS = [
  {
    name: 'bucket-akademik',
    description: 'Penyimpanan data mahasiswa',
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
    folders: ['Arsip_2025', 'Arsip_2026', 'Dokumen_Akreditasi'],
    files: [
      { id: 'f13', name: 'Laporan_Akreditasi_Prodi_SI.pdf', folder: 'Dokumen_Akreditasi', size: 2150400, type: 'PDF', uploadedAt: '2026-12-02T10:00:00Z' },
      { id: 'f14', name: 'Rekap_Kelulusan_2025.xlsx', folder: 'Arsip_2025', size: 327680, type: 'XLSX', uploadedAt: '2026-12-05T14:50:00Z' },
      { id: 'f15', name: 'Dokumentasi_Wisuda_2026.jpg', folder: 'Arsip_2026', size: 845000, type: 'JPG', uploadedAt: '2026-12-06T16:15:00Z' }
    ]
  }
];

const STORAGE_KEY = 'uas_bucket_storage_v1';
let buckets = [];
let activeBucketName = '';
let activeFolder = '';
let searchQuery = '';

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${sizes[i]}`;
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 2600);
}

function saveLocal() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(buckets));
}

async function init() {
  try {
    const res = await fetch('/api/buckets');
    if (res.ok) {
      buckets = await res.json();
      saveLocal();
    } else {
      throw new Error('Fallback localStorage');
    }
  } catch {
    const saved = localStorage.getItem(STORAGE_KEY);
    buckets = saved ? JSON.parse(saved) : JSON.parse(JSON.stringify(DEFAULT_BUCKETS));
  }
  if (buckets.length > 0) activeBucketName = buckets[0].name;
  renderAll();
}

function getActiveBucket() {
  return buckets.find(b => b.name === activeBucketName) || null;
}

function renderSidebar() {
  const listEl = document.getElementById('bucket-list');
  listEl.innerHTML = '';
  let totalBytes = 0;

  buckets.forEach(b => {
    const count = (b.files || []).length;
    totalBytes += (b.files || []).reduce((sum, f) => sum + (f.size || 0), 0);

    const item = document.createElement('div');
    item.className = `bucket-item ${b.name === activeBucketName ? 'active' : ''}`;
    item.innerHTML = `<span>${b.name}</span><span class="bucket-count">${count}</span>`;
    item.onclick = () => {
      activeBucketName = b.name;
      activeFolder = '';
      renderAll();
    };
    listEl.appendChild(item);
  });

  document.getElementById('storage-summary').textContent =
    `Total terpakai: ${formatBytes(totalBytes)} di ${buckets.length} bucket`;
}

function renderMain() {
  const bucket = getActiveBucket();
  const titleEl = document.getElementById('active-bucket-title');
  const pathEl = document.getElementById('active-folder-path');
  const dropLabel = document.getElementById('drop-target-label');
  const folderNav = document.getElementById('folder-nav');
  const emptyEl = document.getElementById('empty-state');
  const itemsEl = document.getElementById('items-container');

  itemsEl.innerHTML = '';

  if (!bucket) {
    titleEl.textContent = 'Belum ada bucket';
    pathEl.textContent = '';
    dropLabel.textContent = '-';
    folderNav.classList.add('hidden');
    emptyEl.classList.remove('hidden');
    return;
  }

  titleEl.textContent = bucket.name;
  pathEl.textContent = activeFolder ? `/ ${activeFolder}` : '';
  dropLabel.textContent = activeFolder ? `${bucket.name}/${activeFolder}/` : `${bucket.name}/`;
  folderNav.classList.toggle('hidden', !activeFolder);

  const q = searchQuery.toLowerCase().trim();
  const visibleFolders = !activeFolder
    ? (bucket.folders || []).filter(fn => !q || fn.toLowerCase().includes(q))
    : [];

  const visibleFiles = (bucket.files || []).filter(f => {
    const matchFolder = q ? true : f.folder === activeFolder;
    const matchQuery = !q || f.name.toLowerCase().includes(q) || (f.folder || '').toLowerCase().includes(q);
    return matchFolder && matchQuery;
  });

  if (visibleFolders.length === 0 && visibleFiles.length === 0) {
    emptyEl.classList.remove('hidden');
    return;
  }
  emptyEl.classList.add('hidden');

  visibleFolders.forEach(folderName => {
    const count = (bucket.files || []).filter(f => f.folder === folderName).length;
    const row = document.createElement('div');
    row.className = 'item-row';
    row.innerHTML = `
      <div class="item-main">
        <span class="item-badge folder">FOLDER</span>
        <span class="item-name">${folderName}</span>
      </div>
      <div class="item-meta">
        <span>${count} file</span>
      </div>
    `;
    row.querySelector('.item-main').onclick = () => {
      activeFolder = folderName;
      renderMain();
    };
    itemsEl.appendChild(row);
  });

  visibleFiles.forEach(file => {
    const row = document.createElement('div');
    row.className = 'item-row';
    row.innerHTML = `
      <div class="item-main">
        <span class="item-badge">${file.type || 'FILE'}</span>
        <span class="item-name">${file.name}</span>
      </div>
      <div class="item-meta">
        <span>${file.folder ? file.folder + ' • ' : ''}${formatBytes(file.size)}</span>
        <button class="btn-delete-item" data-id="${file.id}">Hapus</button>
      </div>
    `;
    row.querySelector('.btn-delete-item').onclick = () => deleteFile(file.id);
    itemsEl.appendChild(row);
  });
}

function renderAll() {
  renderSidebar();
  renderMain();
}

async function createBucket() {
  const nameInput = document.getElementById('new-bucket-name');
  const descInput = document.getElementById('new-bucket-desc');
  const rawName = nameInput.value.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '-');
  if (!rawName) return showToast('Nama bucket wajib diisi.');
  if (buckets.some(b => b.name === rawName)) return showToast('Nama bucket sudah digunakan.');

  const newBucket = { name: rawName, description: descInput.value.trim(), folders: [], files: [] };
  try {
    await fetch('/api/buckets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newBucket)
    });
  } catch {}

  buckets.push(newBucket);
  activeBucketName = newBucket.name;
  activeFolder = '';
  saveLocal();
  renderAll();
  closeModal('modal-bucket');
  nameInput.value = '';
  descInput.value = '';
  showToast(`Bucket ${rawName} berhasil dibuat.`);
}

async function deleteBucket() {
  const bucket = getActiveBucket();
  if (!bucket) return;
  if (!confirm(`Hapus bucket "${bucket.name}" beserta seluruh isinya?`)) return;

  try {
    await fetch(`/api/buckets/${bucket.name}`, { method: 'DELETE' });
  } catch {}

  buckets = buckets.filter(b => b.name !== bucket.name);
  activeBucketName = buckets.length ? buckets[0].name : '';
  activeFolder = '';
  saveLocal();
  renderAll();
  showToast(`Bucket ${bucket.name} dihapus.`);
}

async function createFolder() {
  const bucket = getActiveBucket();
  if (!bucket) return;
  const input = document.getElementById('new-folder-name');
  const folderName = input.value.trim();
  if (!folderName) return showToast('Nama folder wajib diisi.');
  if (bucket.folders.includes(folderName)) return showToast('Folder sudah ada.');

  try {
    await fetch(`/api/buckets/${bucket.name}/folders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ folderName })
    });
  } catch {}

  bucket.folders.push(folderName);
  saveLocal();
  renderAll();
  closeModal('modal-folder');
  input.value = '';
  showToast(`Folder "${folderName}" dibuat.`);
}

async function handleFilesUpload(fileList) {
  const bucket = getActiveBucket();
  if (!bucket) return;
  const allowed = ['pdf', 'docx', 'xlsx', 'jpg', 'jpeg', 'png'];

  for (const file of Array.from(fileList)) {
    const ext = file.name.split('.').pop().toLowerCase();
    if (!allowed.includes(ext)) {
      showToast(`Format tidak didukung: ${file.name}`);
      continue;
    }

    const entry = {
      id: 'f_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      name: file.name,
      folder: activeFolder,
      size: file.size,
      type: ext.toUpperCase(),
      uploadedAt: new Date().toISOString()
    };

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', activeFolder);
      await fetch(`/api/buckets/${bucket.name}/upload`, { method: 'POST', body: formData });
    } catch {}

    bucket.files.push(entry);
  }

  saveLocal();
  renderAll();
  showToast('File berhasil diunggah.');
}

async function deleteFile(fileId) {
  const bucket = getActiveBucket();
  if (!bucket) return;
  try {
    await fetch(`/api/buckets/${bucket.name}/files/${fileId}`, { method: 'DELETE' });
  } catch {}
  bucket.files = bucket.files.filter(f => f.id !== fileId);
  saveLocal();
  renderAll();
  showToast('File dihapus.');
}

function openModal(id) {
  document.getElementById(id).classList.remove('hidden');
}

function closeModal(id) {
  document.getElementById(id).classList.add('hidden');
}

// Event Listeners
document.getElementById('btn-create-bucket').onclick = () => openModal('modal-bucket');
document.getElementById('btn-new-folder').onclick = () => openModal('modal-folder');
document.getElementById('btn-delete-bucket').onclick = deleteBucket;
document.getElementById('confirm-create-bucket').onclick = createBucket;
document.getElementById('confirm-create-folder').onclick = createFolder;
document.getElementById('btn-back-root').onclick = () => {
  activeFolder = '';
  renderMain();
};

document.querySelectorAll('[data-close]').forEach(btn => {
  btn.onclick = () => closeModal(btn.getAttribute('data-close'));
});

document.getElementById('search-input').oninput = (e) => {
  searchQuery = e.target.value;
  renderMain();
};

const fileInput = document.getElementById('hidden-file-input');
document.getElementById('btn-upload-file').onclick = () => fileInput.click();
fileInput.onchange = (e) => {
  if (e.target.files.length) handleFilesUpload(e.target.files);
  fileInput.value = '';
};

const dropZone = document.getElementById('drop-zone');
dropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropZone.classList.add('dragover');
});
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
dropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropZone.classList.remove('dragover');
  if (e.dataTransfer.files.length) handleFilesUpload(e.dataTransfer.files);
});

init();
