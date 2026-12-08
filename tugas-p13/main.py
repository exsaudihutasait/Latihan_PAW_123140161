import os
from typing import Literal
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, ValidationError

load_dotenv()
MODE = os.environ.get("LLM_MODE", "tiruan")
app = FastAPI(title="API Ringkas")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# TODO 1: Kontrak masukan (50..4100 karakter karena A=1) dan keluaran terstruktur (1..3 poin, kategori Literal)
class TeksIn(BaseModel):
    teks: str = Field(min_length=50, max_length=4100)


class Ringkasan(BaseModel):
    poin: list[str] = Field(min_length=1, max_length=3)
    kategori: Literal["Akademik", "Kemahasiswaan", "Beasiswa", "Umum"]


@app.post("/ringkas", response_model=Ringkasan)
async def ringkas(data: TeksIn):
    if MODE == "tiruan":
        return Ringkasan(
            poin=[
                "Pengumuman contoh dalam mode tiruan berhasil diringkas.",
                "Batas panjang teks masukan adalah 50 sampai 4100 karakter.",
            ],
            kategori="Akademik",
        )
    raise HTTPException(status_code=501, detail="Mode sungguhan belum diaktifkan")
