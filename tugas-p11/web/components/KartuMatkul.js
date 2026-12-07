import styles from "./kartu.module.css";

// Komponen KartuMatkul menampilkan satu kartu mata kuliah (kode, nama, sks)
export default function KartuMatkul({ kode, nama, sks }) {
  return (
    <article className={styles.kartu}>
      <p className={styles.kode}>{kode}</p>
      <h2 className={styles.nama}>{nama}</h2>
      <p className={styles.sks}>{sks} SKS</p>
    </article>
  );
}
