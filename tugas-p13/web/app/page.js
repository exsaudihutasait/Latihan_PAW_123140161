import Link from "next/link";

export default function Beranda() {
  return (
    <main style={{ maxWidth: 680, margin: "0 auto" }}>
      <h1>Hands-on P13 — AI pada Aplikasi Web</h1>
      <p>
        <Link href="/ringkas">Buka halaman Ringkas Pengumuman (/ringkas)</Link>
      </p>
    </main>
  );
}
