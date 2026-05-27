const userDataString = localStorage.getItem('mateMatikaUser');
if (!userDataString) { window.location.href = '../../index.html'; }
const currentUser = JSON.parse(userDataString);

// Data 10 Soal Cerita Level 4 (Kombinasi Tambah Kurang, Maksimal 20)
const questionsData = [
    // Phase 1
    { 
        text: "Budi punya 7 telur, lalu telurnya jatuh 3 dan diminta Caca 2. Berapa sisa telur Budi sekarang?", 
        options: [2, 3, 4], answer: 2, userAns: null 
    },
    { 
        text: "Siti membeli 8 buah apel, lalu ibu memberinya 5 apel lagi. Berapa jumlah apel Siti sekarang?", 
        options: [12, 13, 14], answer: 13, userAns: null 
    },
    // Phase 2
    { 
        text: "Di taman ada 15 ekor burung. Kemudian 6 ekor burung terbang. Berapa burung yang tersisa di taman?", 
        options: [8, 9, 10], answer: 9, userAns: null 
    },
    { 
        text: "Kakak punya 10 permen. Adik punya 7 permen. Kalau digabung, berapa jumlah permen mereka?", 
        options: [16, 17, 18], answer: 17, userAns: null 
    },
    // Phase 3
    { 
        text: "Ayah membawa 20 mangga. Di jalan, 5 mangga dibagikan ke tetangga dan 4 mangga dimakan. Berapa sisa mangga Ayah?", 
        options: [10, 11, 12], answer: 11, userAns: null 
    },
    { 
        text: "Rina punya 9 pensil warna, lalu dia membeli lagi 6 pensil warna. Berapa pensil warna Rina?", 
        options: [14, 15, 16], answer: 15, userAns: null 
    },
    // Phase 4
    { 
        text: "Andi menangkap 14 ikan di sungai. Namun, 5 ikan melompat lepas kembali ke sungai. Berapa sisa ikan Andi?", 
        options: [9, 10, 11], answer: 9, userAns: null 
    },
    { 
        text: "Kucing Rio melahirkan 4 anak, lalu Rio mengadopsi 4 anak kucing lagi, dan paman memberinya 3 anak kucing. Berapa total kucing Rio sekarang?", 
        options: [10, 11, 12], answer: 11, userAns: null 
    },
    // Phase 5
    { 
        text: "Di atas meja ada 18 potong kue. Dimakan adik 7 potong dan dimakan kakak 3 potong. Berapa sisa kue di meja?", 
        options: [7, 8, 9], answer: 8, userAns: null 
    },
    { 
        text: "Lani mengumpulkan 12 kerang di pantai, lalu Edo memberinya 6 kerang lagi. Berapa jumlah kerang Lani?", 
        options: [17, 18, 19], answer: 18, userAns: null 
    }
];

let currentPhase = 0; // 0 sampai 4 (5 phase)
const questionsPerPhase = 2;
const optionLabels = ['A', 'B', 'C']; // Label Pilihan Ganda

function renderPhase() {
    const container = document.getElementById('quiz-container');
    container.innerHTML = '';

    const startIndex = currentPhase * questionsPerPhase;
    const currentQuestions = questionsData.slice(startIndex, startIndex + questionsPerPhase);

    currentQuestions.forEach((q, index) => {
        const globalIndex = startIndex + index;
        const block = document.createElement('div');
        block.classList.add('question-block');

        // Render Teks Soal
        const textHtml = `<div class="question-text">${globalIndex + 1}. ${q.text}</div>`;

        // Render Opsi A, B, C
        let optionsHtml = '<div class="options-list">';
        q.options.forEach((optValue, optIdx) => {
            const isSelected = q.userAns === optValue ? 'selected' : '';
            const label = optionLabels[optIdx];
            
            optionsHtml += `
                <div class="option-row ${isSelected}" onclick="selectOption(${globalIndex}, ${optValue})">
                    <div class="option-label">${label}</div>
                    <div class="option-value">${optValue}</div>
                </div>
            `;
        });
        optionsHtml += '</div>';

        block.innerHTML = textHtml + optionsHtml;
        container.appendChild(block);
    });

    const btnNext = document.getElementById('btn-next');
    if (currentPhase === 4) {
        btnNext.innerText = "Selesai";
    } else {
        btnNext.innerText = "Lanjut";
    }
}

window.selectOption = function(globalIndex, selectedValue) {
    questionsData[globalIndex].userAns = selectedValue;
    renderPhase(); 
}

window.nextPhase = function() {
    if (currentPhase < 4) {
        currentPhase++;
        renderPhase();
    } else {
        finishLevel4();
    }
}

async function finishLevel4() {
    let totalScore = 0;

    questionsData.forEach(q => {
        if (q.userAns === q.answer) {
            totalScore += 10;
        }
    });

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
    // SISTEM BRANKAS SKOR LEVEL 4 (Index 3)
    // ==========================================
    let nextLevelToUnlock = currentUser.level;
    
    // Buka level 5 (Final) jika lulus
    if (totalScore >= 60 && currentUser.level === 4) { 
        nextLevelToUnlock = 5; 
    }

    if (!currentUser.levelScores) {
        currentUser.levelScores = [0, 0, 0, 0, 0]; 
    }

    // Cek rekor Level 4 (Index ke-3)
    if (totalScore > currentUser.levelScores[3]) { 
        currentUser.levelScores[3] = totalScore;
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

// Redirect otomatis sesuai setup UX sebelumnya
window.backToMenu = function() { window.location.href = '../../index.html?show=levels'; }

// Panggil render pertama kali
renderPhase();