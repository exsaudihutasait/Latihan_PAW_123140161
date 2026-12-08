# Tugas Praktikum Minggu 12 — Basis Data PostgreSQL

Identitas: **Exaudi Amin Hutasoit** (`123140161`, kelas RB, `A = 1`, `B = 6`).

## Struktur Folder
- `sql/`: berkas `schema.sql`, `seed.sql`, dan `query.sql` (seluruh query Bagian 1).
- `api/`: aplikasi FastAPI + SQLAlchemy + Alembic (Bagian 2 dan 3).

## Catatan Penyesuaian Soal
- Pada **B1-2**, `INSERT INTO krs` memasukkan **3** mata kuliah semester 3 sesuai instruksi soal di portal kuliah (lembar hands-on menyebut `3 + (A mod 3) = 4`, namun kita mengikuti portal).
- Pada **B1-4**, `HAVING SUM(sks) > 6` memakai batas `6` sesuai soal di portal.

## Cara Menjalankan (Bagian 2 & 3)
1. Masuk ke folder `tugas-p12/api/`, buat `.env` dari `.env.example`, lalu isi `DATABASE_URL` dengan kredensial PostgreSQL lokal.
   - Bagian 2 memakai basis data `krs_123140161`.
   - Bagian 3 memakai basis data kosong terpisah `krs_123140161_api`.
2. Aktifkan virtual environment dan instal dependensi:
   ```powershell
   .\.venv\Scripts\python.exe -m pip install -r requirements.txt
   ```
3. Jalankan skrip Bagian 2:
   ```powershell
   .\.venv\Scripts\python.exe coba.py
   .\.venv\Scripts\python.exe coba_tanpa_commit.py
   ```
4. Jalankan migrasi Alembic dan server FastAPI (Bagian 3):
   ```powershell
   .\.venv\Scripts\python.exe -m alembic upgrade head
   .\.venv\Scripts\python.exe -m fastapi dev app/main.py
   ```
