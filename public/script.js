// Fungsi untuk berpindah layar
function changeScreen(targetScreenId) {
    // 1. Cari layar yang sedang aktif saat ini, lalu hilangkan class 'active'-nya
    const currentActiveScreen = document.querySelector('.screen.active');
    if (currentActiveScreen) {
        currentActiveScreen.classList.remove('active');
    }

    // 2. Cari layar tujuan berdasarkan ID, lalu tambahkan class 'active'
    const targetScreen = document.getElementById(targetScreenId);
    if (targetScreen) {
        targetScreen.classList.add('active');
    }
}

function changeScreen(targetScreenId) {
    const currentActiveScreen = document.querySelector('.screen.active');
    if (currentActiveScreen) {
        currentActiveScreen.classList.remove('active');
    }
    const targetScreen = document.getElementById(targetScreenId);
    if (targetScreen) {
        targetScreen.classList.add('active');
    }
}

// NEW GAME

// Variabel global untuk menyimpan state pemain saat ini
let currentUser = null;

// Fungsi untuk memulai game baru dan menyimpan nama
async function startNewGame() {
    const inputElement = document.getElementById('player-name-input');
    const nameInput = inputElement.value;

    if (nameInput.trim() === '') {
        alert('Tulis nama kamu dulu ya!');
        return;
    }

    try {
        // Kirim data nama ke backend Node.js
        const response = await fetch('/api/users', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ nama: nameInput })
        });

        const data = await response.json();

        if (response.ok) {
            currentUser = data.user;
            inputElement.value = '';
            
            // HAPUS alert yang lama, GANTI dengan ini:
            loadLevelScreen();
            
        } else {
            alert(data.error);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Waduh, servernya bermasalah. Coba lagi nanti ya.');
    }
}

// ==========================================
// LOGIKA PAGINATION CONTINUE SCREEN
// ==========================================
let continueData = [];
let currentContinuePage = 1;
const continueItemsPerPage = 8; // Sesuai request: maksimal 8 nama

async function loadContinueScreen() {
    changeScreen('screen-continue');
    const listContainer = document.getElementById('user-list-container');
    listContainer.innerHTML = '<p style="text-align:center;">Memuat data...</p>';

    try {
        const response = await fetch('/api/users');
        const users = await response.json();

        continueData = users; // Simpan semua data
        currentContinuePage = 1; // Reset ke halaman 1
        selectedUser = null; // Reset pilihan nama agar tidak error

        renderContinuePage();

    } catch (error) {
        console.error("Gagal load users:", error);
        listContainer.innerHTML = '<p style="text-align:center; color:red;">Gagal memuat data.</p>';
    }
}

function renderContinuePage() {
    const listContainer = document.getElementById('user-list-container');
    listContainer.innerHTML = '';

    if (continueData.length === 0) {
        listContainer.innerHTML = '<p style="text-align:center; color:gray">Belum ada pemain.</p>';
        return;
    }

    // Rumus potong array (slice)
    const startIndex = (currentContinuePage - 1) * continueItemsPerPage;
    const endIndex = startIndex + continueItemsPerPage;
    const pageUsers = continueData.slice(startIndex, endIndex);

    // Render nama pemain
    pageUsers.forEach(user => {
        const div = document.createElement('div');
        div.classList.add('user-item');
        div.innerText = user.nama;
        
        // Tetap berikan highlight putih kalau user ini sedang dipilih
        if (selectedUser && selectedUser.id === user.id) {
            div.classList.add('selected');
        }

        // Logika Klik (Highlight)
        div.onclick = function() {
            document.querySelectorAll('#screen-continue .user-item').forEach(item => {
                item.classList.remove('selected');
            });
            div.classList.add('selected');
            selectedUser = user; 
        };

        listContainer.appendChild(div);
    });

    // Tambahkan baris kosong transparan jika nama di halaman ini kurang dari 8
    // (Biar tombol Selanjutnya/Sebelumnya tidak loncat-loncat ke atas)
    const sisaBaris = continueItemsPerPage - pageUsers.length;
    for(let i = 0; i < sisaBaris; i++){
        const emptyDiv = document.createElement('div');
        emptyDiv.classList.add('user-item');
        emptyDiv.style.borderColor = 'transparent';
        emptyDiv.style.backgroundColor = 'transparent';
        emptyDiv.style.color = 'transparent';
        emptyDiv.style.cursor = 'default';
        emptyDiv.innerText = '-';
        listContainer.appendChild(emptyDiv);
    }
}

// Fungsi Tombol Selanjutnya
function nextContinuePage() {
    const totalPages = Math.ceil(continueData.length / continueItemsPerPage);
    if (currentContinuePage < totalPages) {
        currentContinuePage++;
        renderContinuePage(); // Refresh layar
    }
}

// Fungsi Tombol Sebelumnya
function prevContinuePage() {
    if (currentContinuePage > 1) {
        currentContinuePage--;
        renderContinuePage(); // Refresh layar
    }
}

function playContinuedGame() {
    if (!selectedUser) {
        alert("Pilih nama kamu dulu king!");
        return;
    }
    
    // Set user yang aktif berdasarkan nama yang diklik
    currentUser = selectedUser; 
    
    // Langsung pindah ke layar Level kayu
    loadLevelScreen(); 
}

// ==========================================
// LOGIKA PAGINATION LEADERBOARD
// ==========================================
let leaderboardData = []; // Menyimpan semua data dari JSON
let currentLeaderboardPage = 1; 
const leaderboardItemsPerPage = 6; // Maksimal 6 baris per halaman

async function loadLeaderboardScreen() {
    changeScreen('screen-leaderboard');
    const listContainer = document.getElementById('leaderboard-list-container');
    listContainer.innerHTML = '<p style="text-align:center; padding:20px;">Memuat data...</p>';

    try {
        const response = await fetch('/api/users');
        const users = await response.json();

        // Urutkan array user berdasarkan skor tertinggi ke terendah
        users.sort((a, b) => b.score - a.score);

        // Simpan data lengkap ke variabel global
        leaderboardData = users;
        currentLeaderboardPage = 1; // Selalu reset ke halaman 1 saat menu dibuka

        // Render halaman
        renderLeaderboardPage();

    } catch (error) {
        console.error("Gagal load leaderboard:", error);
        listContainer.innerHTML = '<p style="text-align:center; padding:20px; color:red;">Gagal memuat data.</p>';
    }
}

function renderLeaderboardPage() {
    const listContainer = document.getElementById('leaderboard-list-container');
    listContainer.innerHTML = '';

    if (leaderboardData.length === 0) {
        listContainer.innerHTML = '<p style="text-align:center; padding:20px;">Belum ada pemain.</p>';
        return;
    }

    // Hitung rumus pemotongan array (slice)
    const startIndex = (currentLeaderboardPage - 1) * leaderboardItemsPerPage;
    const endIndex = startIndex + leaderboardItemsPerPage;
    
    // Potong data sesuai halaman saat ini
    const pageUsers = leaderboardData.slice(startIndex, endIndex);

    // Tampilkan ke layar
    pageUsers.forEach(user => {
        const rowDiv = document.createElement('div');
        rowDiv.classList.add('leaderboard-row', 'data-row');
        
        const colNama = document.createElement('div');
        colNama.classList.add('col-nama');
        colNama.innerText = user.nama;
        
        const colSkor = document.createElement('div');
        colSkor.classList.add('col-skor');
        colSkor.innerText = user.score;

        rowDiv.appendChild(colNama);
        rowDiv.appendChild(colSkor);
        listContainer.appendChild(rowDiv);
    });

    // Tambahkan baris kosong transparan jika data di halaman ini kurang dari 6
    const sisaBaris = leaderboardItemsPerPage - pageUsers.length;
    for(let i = 0; i < sisaBaris; i++){
        const emptyRow = document.createElement('div');
        emptyRow.classList.add('leaderboard-row', 'data-row');
        emptyRow.innerHTML = `
            <div class="col-nama" style="color:transparent">-</div>
            <div class="col-skor" style="color:transparent">-</div>
        `;
        listContainer.appendChild(emptyRow);
    }
}

// Fungsi Tombol Selanjutnya
function nextLeaderboardPage() {
    // Cek apakah masih ada halaman berikutnya
    const totalPages = Math.ceil(leaderboardData.length / leaderboardItemsPerPage);
    if (currentLeaderboardPage < totalPages) {
        currentLeaderboardPage++;
        renderLeaderboardPage(); // Refresh layar
    }
}

// Fungsi Tombol Sebelumnya
function prevLeaderboardPage() {
    // Cek apakah tidak kebablasan ke bawah halaman 1
    if (currentLeaderboardPage > 1) {
        currentLeaderboardPage--;
        renderLeaderboardPage(); // Refresh layar
    }
}
// LEVEL

function loadLevelScreen() {
    // Pastikan user sudah ada/login
    if (!currentUser) {
        alert("Pilih nama dulu ya king!");
        changeScreen('screen-main-menu');
        return;
    }

    // Pindah ke layar level
    changeScreen('screen-level');
    
    const levelContainer = document.getElementById('level-buttons-container');
    levelContainer.innerHTML = ''; // Kosongkan kontainer sebelum diisi

    // Ambil level maksimal (game ini cuma sampai 5)
    const maxGameLevel = 5;
    // Cek level user dari JSON, pastikan tidak melebihi 5
    const userLevel = Math.min(currentUser.level, maxGameLevel);

    // Looping untuk membuat elemen <img> berdasarkan level yang terbuka
    for (let i = 1; i <= userLevel; i++) {
        const imgBtn = document.createElement('img');
        imgBtn.src = `assets/level-${i}.png`; // Mengambil gambar sesuai urutan loop
        imgBtn.alt = `Level ${i}`;
        imgBtn.classList.add('level-btn-img');
        
        // Aksi ketika tombol level di-klik
        imgBtn.onclick = function() {
            // Simpan data user ke localStorage
            localStorage.setItem('mateMatikaUser', JSON.stringify(currentUser));
            
            // Pindah halaman ke folder level yang sesuai (level1, level2, level3, dst)
            window.location.href = `level/level${i}/level${i}.html`; 
        };

        levelContainer.appendChild(imgBtn);
    }
}

// ========================================================
// OTOMATIS MASUK HALAMAN LEVEL JIKA KEMBALI DARI GAMEPLAY
// ========================================================
window.addEventListener('DOMContentLoaded', () => {
    // 1. Ambil parameter dari URL browser
    const urlParams = new URLSearchParams(window.location.search);
    
    // 2. Cek apakah ada tanda 'show' yang isinya 'levels'
    if (urlParams.get('show') === 'levels') {
        
        // Cek dulu apakah data user aktif di localStorage masih ada
        const savedUser = localStorage.getItem('mateMatikaUser');
        if (savedUser) {
            currentUser = JSON.parse(savedUser); // Ambil data user agar level kayu terbuka sesuai progress
            loadLevelScreen(); // Langsung panggil fungsi untuk generate & buka halaman level kayu
        }
    }
});
