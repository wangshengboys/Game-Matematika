const userDataString = localStorage.getItem('mateMatikaUser');
if (!userDataString) { window.location.href = '../../index.html'; }
const currentUser = JSON.parse(userDataString);

// Data 10 Soal Level 3 (Campuran Tambah & Kurang)
const questionsData = [
    // Phase 1 (Soal 0 & 1)
    { img: 'strawberry.png', left: 3, op: '+', right: 6, options: [3, 4, 1], answer: 3, userAns: null },
    { img: 'apel.png', left: 5, op: '-', right: 2, options: [2, 3, 1], answer: 3, userAns: null },
    // Phase 2 (Soal 2 & 3)
    { img: 'banana.png', left: 4, op: '+', right: 9, options: [5, 4, 3], answer: 5, userAns: null },
    { img: 'watermelon.png', left: 6, op: '-', right: 1, options: [4, 5, 6], answer: 5, userAns: null },
    // Phase 3 (Soal 4 & 5)
    { img: 'grape.png', left: 2, op: '+', right: 6, options: [2, 4, 3], answer: 4, userAns: null },
    { img: 'strawberry.png', left: 7, op: '-', right: 4, options: [2, 3, 4], answer: 3, userAns: null },
    // Phase 4 (Soal 6 & 7)
    { img: 'apel.png', left: 5, op: '+', right: 10, options: [4, 5, 6], answer: 5, userAns: null },
    { img: 'banana.png', left: 8, op: '-', right: 6, options: [1, 2, 3], answer: 2, userAns: null },
    // Phase 5 (Soal 8 & 9)
    { img: 'grape.png', left: 4, op: '+', right: 7, options: [2, 3, 4], answer: 3, userAns: null },
    { img: 'watermelon.png', left: 5, op: '-', right: 5, options: [0, 1, 2], answer: 0, userAns: null }
];

let currentPhase = 0; // 0 sampai 4 (total 5 phase)
const questionsPerPhase = 2;

// Fungsi untuk menggambar soal ke layar berdasarkan Phase saat ini
function renderPhase() {
    const container = document.getElementById('quiz-container');
    container.innerHTML = '';

    // Ambil 2 soal sesuai halaman saat ini (slice array)
    const startIndex = currentPhase * questionsPerPhase;
    const currentQuestions = questionsData.slice(startIndex, startIndex + questionsPerPhase);

    currentQuestions.forEach((q, index) => {
        const globalIndex = startIndex + index; // Index asli di array utama
        const block = document.createElement('div');
        block.classList.add('question-block');

        // 1. Buat Baris Pertanyaan (Kiri + ? = Kanan)
        let leftHtml = '';
        for (let i = 0; i < q.left; i++) leftHtml += `<img src="../../assets/${q.img}" class="item-img">`;
        
        let rightHtml = '';
        for (let i = 0; i < q.right; i++) rightHtml += `<img src="../../assets/${q.img}" class="item-img">`;

        // 2. Buat Pilihan Ganda
        let optionsHtml = '<div class="options-list">';
        q.options.forEach((optValue) => {
            const isSelected = q.userAns === optValue ? 'selected' : '';
            
            let fruitsHtml = '';
            // Tambahkan proteksi jika optValue 0 (jawabannya kosong)
            if (optValue === 0) {
                fruitsHtml = '<span style="font-weight:bold; font-size:24px; padding-left:10px;">0</span>';
            } else {
                for (let i = 0; i < optValue; i++) fruitsHtml += `<img src="../../assets/${q.img}" class="item-img">`;
            }

            optionsHtml += `
                <div class="option-row ${isSelected}" onclick="selectOption(${globalIndex}, ${optValue})">
                    <div class="custom-checkbox"></div>
                    <div class="fruit-group">${fruitsHtml}</div>
                </div>
            `;
        });
        optionsHtml += '</div>';

        block.innerHTML = `
            <div class="equation-row">
                <div class="fruit-group">${leftHtml}</div>
                <div class="operator-sign">${q.op}</div>
                <div class="question-mark">?</div>
                <div class="operator-sign">=</div>
                <div class="fruit-group">${rightHtml}</div>
            </div>
            ${optionsHtml}
        `;
        container.appendChild(block);
    });

    // Ubah teks tombol jika ini halaman terakhir
    const btnNext = document.getElementById('btn-next');
    if (currentPhase === 4) {
        btnNext.innerText = "Selesai";
    } else {
        btnNext.innerText = "Lanjut";
    }
}

// Fungsi ketika user mengklik salah satu pilihan
window.selectOption = function(globalIndex, selectedValue) {
    questionsData[globalIndex].userAns = selectedValue;
    renderPhase(); // Render ulang agar kotak yang dipilih menyala
}

// Navigasi Phase & Selesai
window.nextPhase = function() {
    if (currentPhase < 4) {
        currentPhase++;
        renderPhase();
    } else {
        finishLevel3();
    }
}

async function finishLevel3() {
    let totalScore = 0;

    // Hitung poin dari ke-10 soal
    questionsData.forEach(q => {
        if (q.userAns === q.answer) {
            totalScore += 10;
        }
    });

    // Tampilkan layar skor
    document.querySelector('.level-instruction').style.display = 'none';
    document.getElementById('quiz-container').style.display = 'none';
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

    // ==========================================
    // SISTEM BRANKAS SKOR LEVEL 3 (Index 2)
    // ==========================================
    let nextLevelToUnlock = currentUser.level;
    
    // Buka level 4 jika lulus
    if (totalScore >= 60 && currentUser.level === 3) { 
        nextLevelToUnlock = 4; 
    }

    if (!currentUser.levelScores) {
        currentUser.levelScores = [0, 0, 0, 0, 0]; 
    }

    // Cek rekor Level 3
    if (totalScore > currentUser.levelScores[2]) { 
        currentUser.levelScores[2] = totalScore;
    }

    const updatedScore = currentUser.levelScores.reduce((total, num) => total + num, 0);

    try {
        await fetch(`/api/users/${currentUser.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                score: updatedScore, 
                level: nextLevelToUnlock,
                levelScores: currentUser.levelScores 
            })
        });
        
        currentUser.score = updatedScore; 
        currentUser.level = nextLevelToUnlock;
        localStorage.setItem('mateMatikaUser', JSON.stringify(currentUser));
        
    } catch (e) { 
        console.error("Gagal menyimpan skor", e); 
    }
}

window.backToMenu = function() { 
    // Tambahkan ?show=levels di ujung index.html
    window.location.href = '../../index.html?show=levels'; 
}

// Panggil render pertama kali
renderPhase();