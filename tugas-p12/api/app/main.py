from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Matkul

app = FastAPI(title="API KRS dengan PostgreSQL")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class MatkulIn(BaseModel):
    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)
    deskripsi: str | None = None


class MatkulOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    kode: str
    nama: str
    sks: int
    deskripsi: str | None = None


@app.get("/")
def beranda():
    return {"pesan": "API KRS berjalan"}


# B3-3: Ambil daftar mata kuliah dari PostgreSQL (filter opsional sks, batas bawaan 6)
@app.get("/matkul", response_model=list[MatkulOut])
def daftar_matkul(
    sks: int | None = None,
    batas: int = 6,
    db: Session = Depends(get_db),
):
    stmt = select(Matkul).order_by(Matkul.id)
    if sks is not None:
        stmt = stmt.where(Matkul.sks == sks)
    stmt = stmt.limit(batas)
    return db.scalars(stmt).all()


# B3-3: Tambah mata kuliah baru ke PostgreSQL (201, atau 409 bila kode sudah ada)
@app.post("/matkul", status_code=201, response_model=MatkulOut)
def tambah_matkul(matkul: MatkulIn, db: Session = Depends(get_db)):
    sudah_ada = db.scalar(select(Matkul).where(Matkul.kode == matkul.kode))
    if sudah_ada:
        raise HTTPException(status_code=409, detail="Kode mata kuliah sudah ada")

    baru = Matkul(
        kode=matkul.kode,
        nama=matkul.nama,
        sks=matkul.sks,
        deskripsi=matkul.deskripsi,
    )
    db.add(baru)
    db.commit()
    db.refresh(baru)
    return baru
