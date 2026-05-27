const express = require('express');
const path = require('path');
const fs = require('fs');
const app = express();
const PORT = 3000;

// Middleware
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json()); // Wajib agar server bisa menerima body JSON

// Setup file JSON untuk database
const dataDir = path.join(__dirname, 'data');
const dataFile = path.join(dataDir, 'users.json');

// Buat folder 'data' dan file 'users.json' jika belum ada
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir);
}
if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, JSON.stringify([])); // Buat array kosong
}

// API Endpoint untuk menyimpan/membuat User Baru
app.post('/api/users', (req, res) => {
    const { nama } = req.body;

    if (!nama || nama.trim() === '') {
        return res.status(400).json({ error: 'Nama tidak boleh kosong' });
    }

    // Baca file JSON yang ada
    fs.readFile(dataFile, 'utf8', (err, data) => {
        if (err) return res.status(500).json({ error: 'Gagal membaca database' });

        let users = JSON.parse(data);
        const formatNama = nama.trim();

        // Cek apakah nama sudah pernah dipakai
        let existingUser = users.find(u => u.nama.toLowerCase() === formatNama.toLowerCase());

        if (existingUser) {
            // Jika sudah ada, gunakan data yang lama (bisa dibilang "melanjutkan" game)
            return res.json({ message: 'User ditemukan', user: existingUser });
        }

        // Jika user baru, buat struktur default: score 0, level 1
        const newUser = {
            id: Date.now().toString(), // ID unik menggunakan timestamp
            nama: formatNama,
            score: 0,
            level: 1
        };

        // Masukkan ke array dan tulis kembali ke file JSON
        users.push(newUser);

        fs.writeFile(dataFile, JSON.stringify(users, null, 2), (err) => {
            if (err) return res.status(500).json({ error: 'Gagal menyimpan database' });
            res.status(201).json({ message: 'User baru berhasil dibuat', user: newUser });
        });
    });
});

// API Endpoint untuk mengambil semua daftar User
app.get('/api/users', (req, res) => {
    fs.readFile(dataFile, 'utf8', (err, data) => {
        if (err) return res.status(500).json({ error: 'Gagal membaca database' });
        const users = JSON.parse(data);
        res.json(users);
    });
});

// API Endpoint untuk mengupdate skor dan level user
app.put('/api/users/:id', (req, res) => {
    const userId = req.params.id;
    // Tambahkan levelScores agar ditangkap backend
    const { score, level, levelScores } = req.body; 

    const fs = require('fs'); // Pastikan fs sudah di-require di atas
    fs.readFile(dataFile, 'utf8', (err, data) => {
        if (err) return res.status(500).json({ error: 'Gagal membaca database' });

        let users = JSON.parse(data);
        const userIndex = users.findIndex(u => u.id === userId);

        if (userIndex === -1) {
            return res.status(404).json({ error: 'User tidak ditemukan' });
        }

        // Update data user
        users[userIndex].score = score;
        users[userIndex].level = level;
        
        // Simpan riwayat skor per level jika ada
        if (levelScores) {
            users[userIndex].levelScores = levelScores;
        }

        fs.writeFile(dataFile, JSON.stringify(users, null, 2), (err) => {
            if (err) return res.status(500).json({ error: 'Gagal menyimpan database' });
            res.json({ message: 'User berhasil diupdate', user: users[userIndex] });
        });
    });
});

app.listen(PORT, () => {
    console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
});