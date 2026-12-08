from sqlalchemy.orm import Session
from app.database import engine
from app.models import Matkul


# B2-4: Tambah mata kuliah tanpa memanggil db.commit() untuk mengamati rollback otomatis
def main() -> None:
    with Session(engine) as db:
        baru = Matkul(kode="IF25-23099", nama="Sistem Terdistribusi", sks=3)
        db.add(baru)
        db.flush()  # Mengirim INSERT ke transaksi saat ini, tetapi belum di-commit
        print(f"Menambahkan sementara di transaksi (id={baru.id}), namun tidak memanggil db.commit().")
        # Saat blok with berakhir tanpa commit, SQLAlchemy otomatis melakukan rollback


if __name__ == "__main__":
    main()
