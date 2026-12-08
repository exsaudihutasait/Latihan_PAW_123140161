"use client";

import { useRef, useState } from "react";

const API_URL = "http://localhost:8000";
const KATEGORI_OPSI = ["Akademik", "Kemahasiswaan", "Beasiswa", "Umum"];

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState("");
  const [poin, setPoin] = useState([]);
  const [kategori, setKategori] = useState("");
  const [adaHasil, setAdaHasil] = useState(false);
  const pengontrolRef = useRef(null);

  async function handleRingkas(e) {
    e.preventDefault();
    setGalat("");
    setAdaHasil(false);
    setMemuat(true);

    // AbortController agar pengguna bisa membatalkan permintaan AI yang lama
    const controller = new AbortController();
    pengontrolRef.current = controller;

    try {
      const res = await fetch(`${API_URL}/ringkas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
        signal: controller.signal,
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        if (res.status === 422 && Array.isArray(data?.detail)) {
          throw new Error(data.detail[0]?.msg || "Teks tidak memenuhi syarat panjang (50–4100 karakter).");
        }
        throw new Error(data?.detail || `Layanan AI gagal merespons (status ${res.status}).`);
      }

      setPoin(Array.isArray(data.poin) ? data.poin : []);
      setKategori(data.kategori || "Umum");
      setAdaHasil(true);
    } catch (err) {
      if (err.name === "AbortError") {
        setGalat("Permintaan ringkasan dibatalkan oleh pengguna.");
      } else {
        setGalat(err.message || "Gagal terhubung ke server API.");
      }
    } finally {
      setMemuat(false);
      pengontrolRef.current = null;
    }
  }

  function handleBatal() {
    if (pengontrolRef.current) {
      pengontrolRef.current.abort();
    }
  }

  function ubahPoin(indeks, nilaiBaru) {
    setPoin((lama) => lama.map((item, i) => (i === indeks ? nilaiBaru : item)));
  }

  return (
    <main style={{ maxWidth: 680, margin: "0 auto" }}>
      <h1>Ringkas pengumuman</h1>

      <form onSubmit={handleRingkas}>
        <label htmlFor="teks" style={{ display: "block", fontWeight: 600, marginBottom: 6 }}>
          Teks Pengumuman (minimal 50 karakter)
        </label>
        <textarea
          id="teks"
          rows={6}
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          placeholder="Tempel pengumuman kampus di sini..."
          style={{ width: "100%", padding: 10, marginBottom: 12 }}
        />

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <button type="submit" disabled={memuat}>
            {memuat ? "Meringkas..." : "Ringkas"}
          </button>
          {memuat && (
            <button type="button" onClick={handleBatal}>
              Batalkan
            </button>
          )}
        </div>
      </form>

      {memuat && (
        <p role="status" style={{ marginTop: 12, color: "#1e40af" }}>
          Sedang memproses ringkasan dengan AI (perkiraan 5–20 detik)...
        </p>
      )}

      {galat && (
        <p role="alert" style={{ marginTop: 12, fontWeight: 600 }}>
          {galat}
        </p>
      )}

      {adaHasil && (
        <section
          style={{
            marginTop: 20,
            padding: 16,
            border: "1px solid var(--utama)",
            borderRadius: 8,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h2 style={{ margin: 0 }}>Hasil Ringkasan</h2>
            <span
              style={{
                background: "#dbeafe",
                color: "#1e3a8a",
                padding: "3px 10px",
                borderRadius: 999,
                fontSize: "0.85rem",
                fontWeight: 600,
              }}
            >
              Dibuat AI
            </span>
          </div>

          <div style={{ marginBottom: 12 }}>
            <label htmlFor="kategori-ai" style={{ display: "block", fontWeight: 600 }}>
              Kategori (dapat diedit)
            </label>
            <select
              id="kategori-ai"
              value={kategori}
              onChange={(e) => setKategori(e.target.value)}
              style={{ width: "100%", padding: 8, marginTop: 4 }}
            >
              {KATEGORI_OPSI.map((opsi) => (
                <option key={opsi} value={opsi}>
                  {opsi}
                </option>
              ))}
            </select>
          </div>

          <div>
            <p style={{ fontWeight: 600, marginBottom: 6 }}>Poin Ringkasan (dapat diedit):</p>
            {poin.map((p, idx) => (
              <textarea
                key={idx}
                rows={2}
                value={p}
                onChange={(e) => ubahPoin(idx, e.target.value)}
                style={{ width: "100%", padding: 8, marginBottom: 8 }}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
