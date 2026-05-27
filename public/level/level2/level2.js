const userDataString = localStorage.getItem('mateMatikaUser');
if (!userDataString) { window.location.href = '../../index.html'; }
const currentUser = JSON.parse(userDataString);

const level2Data = {
    phase1: [ // Pertambahan
        { img: 'strawberry.png', left: 3, op: '+', right: 2, correctCount: 5, currentVal: 0 },
        { img: 'watermelon.png', left: 4, op: '+', right: 3, correctCount: 7, currentVal: 0 },
        { img: 'grape.png', left: 4, op: '+', right: 4, correctCount: 8, currentVal: 0 },
        { img: 'banana.png', left: 4, op: '+', right: 5, correctCount: 9, currentVal: 0 },
        { img: 'apel.png', left: 5, op: '+', right: 5, correctCount: 10, currentVal: 0 }
    ],
    phase2: [ // Pengurangan
        { img: 'strawberry.png', left: 5, op: '-', right: 2, correctCount: 3, currentVal: 0 },
        { img: 'watermelon.png', left: 4, op: '-', right: 3, correctCount: 1, currentVal: 0 },
        { img: 'grape.png', left: 5, op: '-', right: 4, correctCount: 1, currentVal: 0 },
        { img: 'banana.png', left: 5, op: '-', right: 5, correctCount: 0, currentVal: 0 },
        { img: 'apel.png', left: 4, op: '-', right: 2, correctCount: 2, currentVal: 0 }
    ]
};

function renderBoard(phaseData, containerId, phaseKey) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';

    phaseData.forEach((item, index) => {
        const row = document.createElement('div');
        row.classList.add('question-row');

        // Path disesuaikan keluar 2 folder
        let leftHtml = '';
        for (let i = 0; i < item.left; i++) leftHtml += `<img src="../../assets/${item.img}" class="item-img">`;
        
        let rightHtml = '';
        for (let i = 0; i < item.right; i++) rightHtml += `<img src="../../assets/${item.img}" class="item-img">`;

        let itemsHtml = `
            <div class="fruit-group">${leftHtml}</div>
            <div class="operator-sign">${item.op}</div>
            <div class="fruit-group">${rightHtml}</div>
        `;

        row.innerHTML = `
            <div class="items-group">${itemsHtml}</div>
            <div class="controls-group">
                <div class="equals-sign">=</div>
                <div class="number-display" id="${containerId}-val-${index}">?</div>
                <button class="btn-calc btn-plus" onclick="updateValue('${containerId}', ${index}, 1, '${phaseKey}')">+</button>
                <button class="btn-calc btn-minus" onclick="updateValue('${containerId}', ${index}, -1, '${phaseKey}')">-</button>
            </div>
        `;
        container.appendChild(row);
    });
}

window.updateValue = function(containerId, index, change, phaseKey) {
    // 1. Ambil nilai saat ini menggunakan level2Data (Bukan currentLevelData)
    let current = level2Data[phaseKey][index].currentVal;
    
    // 2. Jika nilainya masih kosong (karena kita ubah dari 0 ke ""), jadikan angka 0 dulu
    if (current === null || current === undefined || current === "") {
        current = 0;
    }
    
    // 3. Tambahkan atau kurangkan
    let newVal = current + change;
    if (newVal < 0) newVal = 0; // Tidak boleh minus
    
    // 4. Simpan kembali dan tampilkan ke layar
    level2Data[phaseKey][index].currentVal = newVal;
    document.getElementById(`${containerId}-val-${index}`).innerText = newVal;
}

renderBoard(level2Data.phase1, 'board-phase1', 'phase1');
renderBoard(level2Data.phase2, 'board-phase2', 'phase2');

let totalScore = 0;

window.nextPhase = function() {
    level2Data.phase1.forEach(item => { if (item.currentVal === item.correctCount) totalScore += 10; });
    document.getElementById('phase-1').classList.remove('active');
    document.getElementById('phase-2').classList.add('active');
}

window.finishLevel = async function() {
    level2Data.phase2.forEach(item => { if (item.currentVal === item.correctCount) totalScore += 10; });

    const msgElement = document.getElementById('score-message');
    const scoreElement = document.getElementById('score-number');
    let color = ''; let message = '';

    if (totalScore === 100) { message = 'KAMU KEREN!'; color = '#00E1FF'; } 
    else if (totalScore >= 80) { message = 'KAMU HEBAT!'; color = '#00FF0D'; } 
    else if (totalScore >= 60) { message = 'BAGUS!'; color = '#FFAE00'; } 
    else { message = 'JANGAN MENYERAH!'; color = '#FF0037'; }

    msgElement.innerText = message; scoreElement.innerText = totalScore;
    msgElement.style.color = color; scoreElement.style.color = color;

    document.getElementById('phase-2').classList.remove('active');
    document.getElementById('score-screen').classList.add('active');

    // ==========================================
    // KUNCI PERUBAHAN: Mencegah Bug Grinding Skor
    // ==========================================
    let nextLevelToUnlock = currentUser.level;
    if (totalScore >= 60 && currentUser.level === 2) { 
        nextLevelToUnlock = 3; 
    }

    // ==========================================
    // SISTEM SKOR PRO: Merekam Rekor Tiap Level
    // ==========================================
    // 1. Buat brankas skor jika user baru pertama kali main
    if (!currentUser.levelScores) {
        currentUser.levelScores = [0, 0, 0, 0, 0]; 
    }

    // 2. Cek apakah skor barusan (totalScore) LEBIH BESAR dari rekor dia di Level 2
    // Index array dimulai dari 0. Jadi Level 2 itu Index ke-1.
    if (totalScore > currentUser.levelScores[1]) { 
        currentUser.levelScores[1] = totalScore;
    }

    // 3. Jumlahkan ulang seluruh rekor tertinggi untuk jadi Skor Total Leaderboard
    const updatedScore = currentUser.levelScores.reduce((total, num) => total + num, 0);
    // ==========================================

    try {
        await fetch(`/api/users/${currentUser.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                score: updatedScore, 
                level: nextLevelToUnlock,
                levelScores: currentUser.levelScores // Kirim data brankas skor ke backend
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