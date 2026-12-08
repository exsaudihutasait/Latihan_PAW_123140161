from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database import engine
from app.models import Matkul


# B2-2: Cetak mata kuliah dengan SKS = 3 urut berdasarkan nama
def main() -> None:
    with Session(engine) as db:
        stmt = select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama)
        daftar = db.scalars(stmt).all()
        print("Daftar mata kuliah SKS 3:")
        for mk in daftar:
            print(f"- {mk.kode} | {mk.nama} ({mk.sks} SKS)")


if __name__ == "__main__":
    main()
