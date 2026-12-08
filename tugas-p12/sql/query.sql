-- ============================================================================
-- Bagian 1 — Basis Data di Aplikasi Web dan PostgreSQL
-- Basis data: krs_123140161
-- ============================================================================

-- B1-1: Cek daftar tabel dan jumlah baris awal (setelah schema.sql dan seed.sql)
SELECT 'mahasiswa' AS tabel, COUNT(*) AS jumlah FROM mahasiswa
UNION ALL
SELECT 'matkul', COUNT(*) FROM matkul
UNION ALL
SELECT 'krs', COUNT(*) FROM krs;

-- B1-2: Masukkan data diri sendiri ke mahasiswa dan 3 mata kuliah semester 3 ke krs
-- Mengambil id mahasiswa dan matkul via subquery (tanpa menebak angka id)
INSERT INTO mahasiswa (nim, nama)
VALUES ('123140161', 'Exaudi Amin Hutasoit');

INSERT INTO krs (mahasiswa_id, matkul_id, semester)
SELECT mhs.id, mk.id, 3
FROM mahasiswa mhs
JOIN matkul mk ON mk.kode IN ('IF25-22014', 'IF25-21012', 'IF25-21020')
WHERE mhs.nim = '123140161';

-- Verifikasi KRS milik sendiri
SELECT mhs.nim, mhs.nama AS mahasiswa, mk.kode, mk.nama AS matkul, mk.sks, k.semester
FROM krs k
JOIN mahasiswa mhs ON mhs.id = k.mahasiswa_id
JOIN matkul mk ON mk.id = k.matkul_id
WHERE mhs.nim = '123140161'
ORDER BY mk.kode;

-- B1-3: Query KRS lengkap semester 3 dengan JOIN tiga tabel (krs, mahasiswa, matkul)
SELECT mhs.nama AS mahasiswa, mk.nama AS mata_kuliah, mk.sks
FROM krs k
JOIN mahasiswa mhs ON mhs.id = k.mahasiswa_id
JOIN matkul mk ON mk.id = k.matkul_id
WHERE k.semester = 3
ORDER BY mhs.nama, mk.nama;

-- B1-4: Total SKS per mahasiswa (GROUP BY) yang di atas 6 (HAVING SUM(sks) > 6)
SELECT mhs.nim, mhs.nama AS mahasiswa, SUM(mk.sks) AS total_sks
FROM krs k
JOIN mahasiswa mhs ON mhs.id = k.mahasiswa_id
JOIN matkul mk ON mk.id = k.matkul_id
WHERE k.semester = 3
GROUP BY mhs.id, mhs.nim, mhs.nama
HAVING SUM(mk.sks) > 6
ORDER BY total_sks DESC, mhs.nama;
