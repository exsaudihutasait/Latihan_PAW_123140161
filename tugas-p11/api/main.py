# Praktikum P11 - Kerangka Kerja FastAPI (NIM: 123140161, A=1, B=6)
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="API KRS")

# Izinkan frontend Next.js di localhost:3000 mengakses API ini
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DATA: list[dict] = [
    {"kode": "IF25-22014", "nama": "Pengembangan Aplikasi Web", "sks": 3},
    {"kode": "IF25-22017", "nama": "Pengembangan Aplikasi Mobile", "sks": 3},
    {"kode": "IF25-21012", "nama": "Basis Data", "sks": 3},
    {"kode": "IF25-21099", "nama": "Kerja Praktik", "sks": 2},
]

# B3-1: Model input dan output mata kuliah dengan validasi Pydantic
class MatkulIn(BaseModel):
    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)


class MatkulOut(BaseModel):
    kode: str
    nama: str
    sks: int


@app.get("/")
def beranda():
    return {"pesan": "API KRS berjalan"}

# B2-4: Endpoint sapaan menggunakan path parameter nama
@app.get("/halo/{nama}")
def sapa(nama: str):
    return {"pesan": f"Halo, {nama}!"}

# B2-1: Daftar mata kuliah dengan filter opsional sks dan batas bawaan 5 + A = 6
@app.get("/matkul", response_model=list[MatkulOut])
def daftar_matkul(sks: int | None = None, batas: int = 6):
    hasil = DATA
    if sks is not None:
        hasil = [m for m in hasil if m["sks"] == sks]
    return hasil[:batas]

# B2-2: Detail satu mata kuliah berdasarkan kode, balas 404 bila tidak ada
@app.get("/matkul/{kode}", response_model=MatkulOut)
def detail_matkul(kode: str):
    for m in DATA:
        if m["kode"] == kode:
            return m
    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")

# B3-2: Tambah mata kuliah baru (201), tolak 409 bila kode sudah terdaftar
@app.post("/matkul", status_code=201, response_model=MatkulOut)
def tambah_matkul(matkul: MatkulIn):
    for m in DATA:
        if m["kode"] == matkul.kode:
            raise HTTPException(status_code=409, detail="Kode mata kuliah sudah ada")
    baru = matkul.model_dump()
    DATA.append(baru)
    return baru

# B3-4: Perbarui nama dan sks mata kuliah berdasarkan kode
# Bila kode pada body berbeda dengan kode di path, tolak dengan 400 agar tidak terjadi ketidaksinkronan identitas resource
@app.put("/matkul/{kode}", response_model=MatkulOut)
def perbarui_matkul(kode: str, matkul: MatkulIn):
    if matkul.kode != kode:
        raise HTTPException(
            status_code=400,
            detail="Kode pada body harus sama dengan kode di path",
        )
    for m in DATA:
        if m["kode"] == kode:
            m["nama"] = matkul.nama
            m["sks"] = matkul.sks
            return m
    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")

# B4-1: Hapus mata kuliah berdasarkan kode (204 No Content), balas 404 bila tidak ditemukan
@app.delete("/matkul/{kode}", status_code=204)
def hapus_matkul(kode: str):
    for i, m in enumerate(DATA):
        if m["kode"] == kode:
            DATA.pop(i)
            return
    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")

# TODO 1: GET /matkul dengan query sks (opsional) dan batas (bawaan 5 + A)
# TODO 2: GET /matkul/{kode}, 404 bila tidak ada
# TODO 3: model MatkulIn dan POST /matkul (201, 409 bila kode sudah ada)
# TODO 4: PUT /matkul/{kode} dan DELETE /matkul/{kode} (204)
# TODO tingkat 3: CORSMiddleware untuk http://localhost:3000
