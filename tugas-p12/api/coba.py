from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database import engine
from app.models import Matkul


def main() -> None:
    with Session(engine) as db:
        # B2-2: Cetak mata kuliah dengan SKS = 3 urut berdasarkan nama
        stmt = select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama)
        daftar = db.scalars(stmt).all()
        print("Daftar mata kuliah SKS 3:")
        for mk in daftar:
            print(f"- {mk.kode} | {mk.nama} ({mk.sks} SKS)")

        # B2-3: Tambah satu mata kuliah baru secara idempoten (aman dijalankan berulang)
        kode_baru = "IF25-23001"
        sudah_ada = db.scalar(select(Matkul).where(Matkul.kode == kode_baru))
        if sudah_ada:
            print(f"\nMata kuliah {kode_baru} sudah ada di basis data (id={sudah_ada.id}), tidak ditambah lagi.")
        else:
            baru = Matkul(kode=kode_baru, nama="Kecerdasan Buatan", sks=3)
            db.add(baru)
            db.commit()
            db.refresh(baru)
            print(f"\nBerhasil menambahkan {baru.kode} - {baru.nama} (id={baru.id}).")


if __name__ == "__main__":
    main()
