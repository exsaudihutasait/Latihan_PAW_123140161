"use client";

import { useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";

const API_URL = "http://localhost:8000";

export default function Beranda() {
  const [daftarMatkul, setDaftarMatkul] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState("");

  // State formulir tambah mata kuliah
  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [sks, setSks] = useState("3");
  const [sedangKirim, setSedangKirim] = useState(false);
  const [pesanForm, setPesanForm] = useState("");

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

  useEffect(() => {
    ambilMatkul();
  }, []);

  async function handleTambah(e) {
    e.preventDefault();
    setSedangKirim(true);
    setPesanForm("");

    try {
      const res = await fetch(`${API_URL}/matkul`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kode: kode.trim(),
          nama: nama.trim(),
          sks: Number(sks),
        }),
      });

      if (!res.ok) {
        setPesanForm(`Gagal menambah mata kuliah (status ${res.status})`);
        return;
      }

      setKode("");
      setNama("");
      setSks("3");
      setPesanForm("Mata kuliah berhasil ditambahkan.");
      await ambilMatkul();
    } catch (err) {
      setPesanForm(err.message || "Gagal mengirim data ke API");
    } finally {
      setSedangKirim(false);
    }
  }

  return (
    <main style={{ maxWidth: 680, margin: "0 auto" }}>
      <h1>Mata kuliah</h1>

      <section
        style={{
          border: "1px solid #ddd",
          borderRadius: 8,
          padding: 16,
          marginBottom: 24,
        }}
      >
        <h2 style={{ marginTop: 0 }}>Tambah Mata Kuliah</h2>
        <form onSubmit={handleTambah}>
          <div style={{ marginBottom: 12 }}>
            <label htmlFor="kode" style={{ display: "block", fontWeight: 600 }}>
              Kode (contoh: IF25-23001)
            </label>
            <input
              id="kode"
              type="text"
              value={kode}
              onChange={(e) => setKode(e.target.value)}
              placeholder="IF25-23001"
              style={{ width: "100%", padding: 8, marginTop: 4 }}
            />
          </div>

          <div style={{ marginBottom: 12 }}>
            <label htmlFor="nama" style={{ display: "block", fontWeight: 600 }}>
              Nama Mata Kuliah
            </label>
            <input
              id="nama"
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Pemrograman Web Lanjut"
              style={{ width: "100%", padding: 8, marginTop: 4 }}
            />
          </div>

          <div style={{ marginBottom: 12 }}>
            <label htmlFor="sks" style={{ display: "block", fontWeight: 600 }}>
              SKS (1–6)
            </label>
            <input
              id="sks"
              type="number"
              value={sks}
              onChange={(e) => setSks(e.target.value)}
              style={{ width: "100%", padding: 8, marginTop: 4 }}
            />
          </div>

          <button type="submit" disabled={sedangKirim}>
            {sedangKirim ? "Menyimpan..." : "Tambah Mata Kuliah"}
          </button>
        </form>

        {pesanForm && <p style={{ marginTop: 12 }}>{pesanForm}</p>}
      </section>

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
