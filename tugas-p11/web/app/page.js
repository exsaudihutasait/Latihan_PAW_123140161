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

  // State umpan balik 201, 409 (detail string), dan 422 (detail array per kolom)
  const [pesanSukses, setPesanSukses] = useState("");
  const [pesanGalat, setPesanGalat] = useState("");
  const [galatKolom, setGalatKolom] = useState({});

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
    setPesanSukses("");
    setPesanGalat("");
    setGalatKolom({});

    try {
      const res = await fetch(`${API_URL}/matkul`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kode: kode.trim(),
          nama: nama.trim(),
          sks: sks === "" ? "" : Number(sks),
        }),
      });

      if (res.status === 201) {
        setKode("");
        setNama("");
        setSks("3");
        setPesanSukses("Mata kuliah berhasil ditambahkan.");
        await ambilMatkul();
        return;
      }

      const data = await res.json();

      // Pada 422, detail berupa array berisi loc dan msg untuk tiap kolom
      if (res.status === 422 && Array.isArray(data.detail)) {
        const petaGalat = {};
        for (const item of data.detail) {
          const namaKolom = item.loc?.[item.loc.length - 1];
          if (namaKolom) {
            petaGalat[namaKolom] = item.msg;
          }
        }
        setGalatKolom(petaGalat);
        return;
      }

      // Pada 409, detail berupa string (misalnya "Kode mata kuliah sudah ada")
      if (res.status === 409) {
        setPesanGalat(
          typeof data.detail === "string"
            ? data.detail
            : "Kode mata kuliah sudah terdaftar."
        );
        return;
      }

      setPesanGalat(
        typeof data.detail === "string"
          ? data.detail
          : `Gagal menambah mata kuliah (status ${res.status})`
      );
    } catch (err) {
      setPesanGalat(err.message || "Gagal mengirim data ke API");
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
            {galatKolom.kode && (
              <p role="alert" style={{ margin: "4px 0 0", fontSize: "0.875rem" }}>
                {galatKolom.kode}
              </p>
            )}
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
            {galatKolom.nama && (
              <p role="alert" style={{ margin: "4px 0 0", fontSize: "0.875rem" }}>
                {galatKolom.nama}
              </p>
            )}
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
            {galatKolom.sks && (
              <p role="alert" style={{ margin: "4px 0 0", fontSize: "0.875rem" }}>
                {galatKolom.sks}
              </p>
            )}
          </div>

          <button type="submit" disabled={sedangKirim}>
            {sedangKirim ? "Menyimpan..." : "Tambah Mata Kuliah"}
          </button>
        </form>

        {pesanSukses && (
          <p style={{ marginTop: 12, color: "#14532d", fontWeight: 600 }}>
            {pesanSukses}
          </p>
        )}
        {pesanGalat && (
          <p role="alert" style={{ marginTop: 12, fontWeight: 600 }}>
            {pesanGalat}
          </p>
        )}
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
