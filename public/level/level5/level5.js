const userDataString = localStorage.getItem('mateMatikaUser');
if (!userDataString) { window.location.href = '../../index.html'; }
const currentUser = JSON.parse(userDataString);

// ==========================================
// PETA GRID TEKA-TEKI SILANG (7x7)
// ==========================================
// t: 'd' (Dropzone/Kosong), 's' (Static/Tampil), 'e' (Empty/Transparan)
// v: Value (Nilai jawaban atau simbol)
const gridData = [
    // Baris 0
    [{t:'s', v:6}, {t:'s', v:'+'}, {t:'s', v:2}, {t:'s', v:'='}, {t:'d', v:8}, {t:'e'}, {t:'s', v:5}, {t:'e'}, {t:'e'}, {t:'e'}, {t:'e'}],
    // Baris 1
    [{t:'s', v:'-'}, {t:'e'}, {t:'e'}, {t:'e'}, {t:'s', v:'-'}, {t:'e'}, {t:'s', v:'+'}, {t:'e'}, {t:'e'}, {t:'e'}, {t:'e'}],
    // Baris 2
    [{t:'s', v:3}, {t:'e'}, {t:'s', v:7}, {t:'s', v:'+'}, {t:'s', v:2}, {t:'s', v:'='}, {t:'d', v:9}, {t:'e'}, {t:'e'}, {t:'e'}, {t:'e'}],
    // Baris 3
    [{t:'s', v:'='}, {t:'e'}, {t:'s', v:'-'}, {t:'e'}, {t:'s', v:'='}, {t:'e'}, {t:'s', v:'='}, {t:'e'}, {t:'e'}, {t:'e'}, {t:'e'}],
    // Baris 4
    [{t:'d', v:3}, {t:'s', v:'+'}, {t:'d', v:3}, {t:'s', v:'='}, {t:'d', v:6}, {t:'e'}, {t:'d', v:14}, {t:'e'}, {t:'e'}, {t:'e'}, {t:'e'}],
    // Baris 5
    [{t:'e'}, {t:'e'}, {t:'s', v:'='}, {t:'e'}, {t:'e'}, {t:'e'}, {t:'s', v:'-'}, {t:'e'}, {t:'e'}, {t:'e'}, {t:'e'}],
    // Baris 6
    [{t:'e'}, {t:'e'}, {t:'d', v:4}, {t:'s', v:'+'}, {t:'s', v:4}, {t:'s', v:'='}, {t:'d', v:8}, {t:'e'}, {t:'e'}, {t:'e'}, {t:'e'}],
    // Baris 7
    [{t:'e'}, {t:'e'}, {t:'e'}, {t:'e'}, {t:'e'}, {t:'e'}, {t:'s', v:'='}, {t:'e'}, {t:'e'}, {t:'e'}, {t:'e'}],
    // Baris 8
    [{t:'e'}, {t:'e'}, {t:'e'}, {t:'e'}, {t:'e'}, {t:'e'}, {t:'d', v:6}, {t:'s', v:'-'}, {t:'s', v:1}, {t:'s', v:'='}, {t:'d', v:5}]
];

// Tepat 10 Angka Jawaban yang akan diacak di Bank
const bankNumbers = [8, 3, 3, 6, 9, 14, 4, 8, 6, 5];
let draggedItem = null; // Menyimpan elemen yang sedang ditarik

// ==========================================
// FUNGSI RENDER GRID & BANK ANGKA
// ==========================================
function initLevel5() {
    const board = document.getElementById('crossword-board');
    const bank = document.getElementById('number-bank');
    
    // 1. Gambar Grid TTS
    gridData.forEach(row => {
        row.forEach(cell => {
            const div = document.createElement('div');
            if (cell.t === 's') {
                div.className = 'static-cell';
                div.innerText = cell.v;
            } else if (cell.t === 'd') {
                div.className = 'dropzone';
                div.dataset.answer = cell.v; // Menyimpan kunci jawaban secara rahasia
                
                // Tambahkan event pendeteksi Drop
                div.addEventListener('dragover', handleDragOver);
                div.addEventListener('dragenter', handleDragEnter);
                div.addEventListener('dragleave', handleDragLeave);
                div.addEventListener('drop', handleDrop);
            }
            // Jika 'e', div dibiarkan kosong tanpa style (transparan)
            board.appendChild(div);
        });
    });

    // 2. Acak angka dan masukkan ke Bank
    bankNumbers.sort(() => Math.random() - 0.5); // Shuffle array sederhana
    bankNumbers.forEach((num, index) => {
        const numDiv = document.createElement('div');
        numDiv.className = 'draggable-number';
        numDiv.draggable = true;
        numDiv.innerText = num;
        numDiv.id = `drag-num-${index}`;
        
        // Tambahkan event pendeteksi Drag
        numDiv.addEventListener('dragstart', handleDragStart);
        numDiv.addEventListener('dragend', handleDragEnd);
        bank.appendChild(numDiv);
    });

    // Bank juga bisa jadi tempat Drop (untuk mengembalikan angka)
    bank.addEventListener('dragover', handleDragOver);
    bank.addEventListener('drop', handleDropBank);
}

// ==========================================
// LOGIKA DRAG AND DROP
// ==========================================
function handleDragStart(e) {
    draggedItem = this;
    setTimeout(() => this.style.display = 'none', 0); // Sembunyikan elemen asli saat ditarik
}

function handleDragEnd(e) {
    setTimeout(() => {
        this.style.display = 'flex'; // Tampilkan lagi saat dilepas
        draggedItem = null;
    }, 0);
}

function handleDragOver(e) { e.preventDefault(); } // Wajib agar drop diizinkan
function handleDragEnter(e) { e.preventDefault(); this.classList.add('hovered'); }
function handleDragLeave(e) { this.classList.remove('hovered'); }

function handleDrop(e) {
    e.preventDefault();
    this.classList.remove('hovered');

    // Jika kotak dropzone ini sudah ada isinya, tendang isi lamanya balik ke bank
    if (this.children.length > 0) {
        document.getElementById('number-bank').appendChild(this.children[0]);
    }
    this.appendChild(draggedItem); // Masukkan angka baru
}

function handleDropBank(e) {
    e.preventDefault();
    this.appendChild(draggedItem); // Mengembalikan angka ke wadah bawah
}

// ==========================================
// FUNGSI SELESAI & SIMPAN SKOR
// ==========================================
window.finishLevel5 = async function() {
    let totalScore = 0;
    const dropzones = document.querySelectorAll('.dropzone');

    // Cek satu per satu ke-10 dropzone
    dropzones.forEach(zone => {
        // Jika kotak ada isinya dan isinya sama dengan jawaban di dataset
        if (zone.children.length > 0 && zone.children[0].innerText === zone.dataset.answer) {
            totalScore += 10;
        }
    });

    // Tampilkan Skor
    document.querySelector('.level-instruction').style.display = 'none';
    document.getElementById('crossword-board').style.display = 'none';
    document.getElementById('number-bank').style.display = 'none';
    document.getElementById('btn-next').style.display = 'none';

    const msgElement = document.getElementById('score-message');
    const scoreElement = document.getElementById('score-number');
    let color = ''; let message = '';

    if (totalScore === 100) { message = 'KAMU KEREN!'; color = '#00E1FF'; } 
    else if (totalScore >= 80) { message = 'KAMU HEBAT!'; color = '#00FF0D'; } 
    else if (totalScore >= 60) { message = 'BAGUS!'; color = '#FFAE00'; } 
    else { message = 'JANGAN MENYERAH!'; color = '#FF0037'; }

    msgElement.innerText = message; scoreElement.innerText = totalScore;
    msgElement.style.color = color; scoreElement.style.color = color;
    document.getElementById('score-screen').style.display = 'flex';

    // Simpan ke Brankas Skor Index ke-4 (Level 5)
    let nextLevelToUnlock = currentUser.level;
    if (totalScore >= 60 && currentUser.level === 5) { 
        nextLevelToUnlock = 6; // Bebas, walau gamenya cuma sampai 5
    }

    if (!currentUser.levelScores) { currentUser.levelScores = [0, 0, 0, 0, 0]; }

    if (totalScore > currentUser.levelScores[4]) { 
        currentUser.levelScores[4] = totalScore;
    }

    const updatedScore = currentUser.levelScores.reduce((total, num) => total + num, 0);

    try {
        await fetch(`/api/users/${currentUser.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ score: updatedScore, level: nextLevelToUnlock, levelScores: currentUser.levelScores })
        });
        currentUser.score = updatedScore; currentUser.level = nextLevelToUnlock;
        localStorage.setItem('mateMatikaUser', JSON.stringify(currentUser));
    } catch (e) { console.error("Gagal menyimpan skor", e); }
}

window.backToMenu = function() { window.location.href = '../../index.html?show=levels'; }

// Jalankan game saat halaman dimuat
initLevel5();