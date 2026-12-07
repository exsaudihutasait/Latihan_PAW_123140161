"use client";

import { useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";

const API_URL = "http://localhost:8000";

export default function Beranda() {
  const [daftarMatkul, setDaftarMatkul] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState("");

  useEffect(() => {
    async function ambilMatkul() {
      try {
        setMemuat(true);
        setGalat("");
        const res = await fetch(`${API_URL}/matkul`);
        if (!res.ok) {
          throw new Error(`Gagal memuat data (status ${res.status})`);
        }
        const data = await res.json();
        setDaftarMatkul(data);
      } catch (err) {
        setGalat(err.message || "Gagal terhubung ke API");
      } finally {
        setMemuat(false);
      }
    }
    ambilMatkul();
  }, []);

  return (
    <main style={{ maxWidth: 680, margin: "0 auto" }}>
      <h1>Mata kuliah</h1>

      {memuat && <p>Memuat daftar mata kuliah...</p>}
      {galat && <p role="alert">Terjadi kesalahan: {galat}</p>}

      {!memuat && !galat && (
        <section>
          {daftarMatkul.map((m) => (
            <KartuMatkul
              key={m.kode}
              kode={m.kode}
              nama={m.nama}
              sks={m.sks}
            />
          ))}
        </section>
      )}
    </main>
  );
}
