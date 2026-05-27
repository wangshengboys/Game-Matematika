const userDataString = localStorage.getItem('mateMatikaUser');
if (!userDataString) { window.location.href = '../../index.html'; }
const currentUser = JSON.parse(userDataString);

// UPDATE: currentVal diubah jadi "" (kosong) agar mulai dari tanda tanya
const level1Data = {
    phase1: [
        { img: 'strawberry.png', correctCount: 5, currentVal: "" },
        { img: 'watermelon.png', correctCount: 6, currentVal: "" }, 
        { img: 'grape.png', correctCount: 3, currentVal: "" },
        { img: 'banana.png', correctCount: 7, currentVal: "" },
        { img: 'apel.png', correctCount: 4, currentVal: "" }
    ],
    phase2: [
        { img: 'car1.png', correctCount: 4, currentVal: "" },
        { img: 'car2.png', correctCount: 2, currentVal: "" },
        { img: 'car3.png', correctCount: 6, currentVal: "" },
        { img: 'car4.png', correctCount: 9, currentVal: "" },
        { img: 'car5.png', correctCount: 10, currentVal: "" }
    ]
};

function renderBoard(phaseData, containerId, phaseKey) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';

    phaseData.forEach((item, index) => {
        const row = document.createElement('div');
        row.classList.add('question-row');

        let imagesHtml = '';
        for (let i = 0; i < item.correctCount; i++) {
            imagesHtml += `<img src="../../assets/${item.img}" class="item-img">`;
        }

        row.innerHTML = `
            <div class="items-group">${imagesHtml}</div>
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
    let current = level1Data[phaseKey][index].currentVal;
    
    // Jika masih kosong/awal, ubah jadi 0 dulu sebelum ditambah/dikurang
    if (current === null || current === undefined || current === "") {
        current = 0;
    }
    
    let newVal = current + change;
    if (newVal < 0) newVal = 0;
    
    level1Data[phaseKey][index].currentVal = newVal;
    document.getElementById(`${containerId}-val-${index}`).innerText = newVal;
}

renderBoard(level1Data.phase1, 'board-phase1', 'phase1');
renderBoard(level1Data.phase2, 'board-phase2', 'phase2');

let totalScore = 0;

window.nextPhase = function() {
    level1Data.phase1.forEach(item => { if (item.currentVal === item.correctCount) totalScore += 10; });
    document.getElementById('phase-1').classList.remove('active');
    document.getElementById('phase-2').classList.add('active');
}

window.finishLevel = async function() {
    level1Data.phase2.forEach(item => { if (item.currentVal === item.correctCount) totalScore += 10; });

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
    // SISTEM SKOR PRO: Rekam Jejak Level 1 (Index 0)
    // ==========================================
    let nextLevelToUnlock = currentUser.level;
    
    // Kalau lulus, buka level 2
    if (totalScore >= 60 && currentUser.level === 1) { 
        nextLevelToUnlock = 2; 
    }

    // Buat brankas skor jika belum punya
    if (!currentUser.levelScores) {
        currentUser.levelScores = [0, 0, 0, 0, 0]; 
    }

    // Cek rekor tertinggi khusus Level 1 (Index ke-0)
    if (totalScore > currentUser.levelScores[0]) { 
        currentUser.levelScores[0] = totalScore;
    }

    // Jumlahkan semua skor tertinggi dari brankas
    const updatedScore = currentUser.levelScores.reduce((total, num) => total + num, 0);
    // ==========================================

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