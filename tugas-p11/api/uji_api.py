"""Skrip uji lengkap seluruh endpoint API KRS (Bagian 4 Soal 2)."""
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


def cetak_baris(endpoint: str, masukan: str, status: int, catatan: str) -> None:
    print(f"| {endpoint} | {masukan} | {status} | {catatan} |")


def main() -> None:
    print("| Endpoint | Input | Status | Catatan |")
    print("| --- | --- | --- | --- |")

    # 1. GET /
    r = client.get("/")
    assert r.status_code == 200
    cetak_baris("GET /", "-", r.status_code, r.json()["pesan"])

    # 2. GET /halo/{nama}
    r = client.get("/halo/Exsaudi")
    assert r.status_code == 200
    cetak_baris("GET /halo/Exsaudi", "-", r.status_code, r.json()["pesan"])

    # 3. GET /matkul (bawaan, filter sks, batas, dan query salah 422)
    r = client.get("/matkul")
    assert r.status_code == 200
    cetak_baris("GET /matkul", "-", r.status_code, f"{len(r.json())} data (batas bawaan 6)")

    r = client.get("/matkul?sks=3")
    assert r.status_code == 200
    cetak_baris("GET /matkul?sks=3", "sks=3", r.status_code, f"{len(r.json())} data ber-SKS 3")

    r = client.get("/matkul?batas=2")
    assert r.status_code == 200
    cetak_baris("GET /matkul?batas=2", "batas=2", r.status_code, f"{len(r.json())} data terpotong")

    r = client.get("/matkul?sks=tiga")
    assert r.status_code == 422
    cetak_baris("GET /matkul?sks=tiga", "sks=tiga", r.status_code, r.json()["detail"][0]["msg"])

    # 4. GET /matkul/{kode}
    r = client.get("/matkul/IF25-22014")
    assert r.status_code == 200
    cetak_baris("GET /matkul/IF25-22014", "-", r.status_code, r.json()["nama"])

    r = client.get("/matkul/IF00-00000")
    assert r.status_code == 404
    cetak_baris("GET /matkul/IF00-00000", "-", r.status_code, r.json()["detail"])

    # 5. POST /matkul (201, 409, 422)
    r = client.post("/matkul", json={"kode": "IF25-23099", "nama": "Pembelajaran Mesin", "sks": 3})
    assert r.status_code == 201
    cetak_baris("POST /matkul", "IF25-23099, 3 SKS", r.status_code, "Berhasil ditambahkan")

    r = client.post("/matkul", json={"kode": "IF25-22014", "nama": "Duplikat", "sks": 3})
    assert r.status_code == 409
    cetak_baris("POST /matkul", "kode sudah ada", r.status_code, r.json()["detail"])

    r = client.post("/matkul", json={"kode": "ABC", "nama": "Ab", "sks": 9})
    assert r.status_code == 422
    cetak_baris("POST /matkul", "kode/nama/sks salah", r.status_code, f"{len(r.json()['detail'])} galat validasi")

    # 6. PUT /matkul/{kode} (200, 400, 404, 422)
    r = client.put("/matkul/IF25-23099", json={"kode": "IF25-23099", "nama": "Pembelajaran Mesin Lanjut", "sks": 4})
    assert r.status_code == 200
    cetak_baris("PUT /matkul/IF25-23099", "nama baru, 4 SKS", r.status_code, r.json()["nama"])

    r = client.put("/matkul/IF25-23099", json={"kode": "IF25-99999", "nama": "Beda Kode", "sks": 3})
    assert r.status_code == 400
    cetak_baris("PUT /matkul/IF25-23099", "kode body berbeda", r.status_code, r.json()["detail"])

    r = client.put("/matkul/IF00-00000", json={"kode": "IF00-00000", "nama": "Tidak Ada", "sks": 2})
    assert r.status_code == 404
    cetak_baris("PUT /matkul/IF00-00000", "kode tidak ada", r.status_code, r.json()["detail"])

    r = client.put("/matkul/IF25-23099", json={"kode": "IF25-23099", "nama": "A", "sks": 10})
    assert r.status_code == 422
    cetak_baris("PUT /matkul/IF25-23099", "nama/sks salah", r.status_code, f"{len(r.json()['detail'])} galat validasi")

    # 7. DELETE /matkul/{kode} (204, 404)
    r = client.delete("/matkul/IF25-23099")
    assert r.status_code == 204
    cetak_baris("DELETE /matkul/IF25-23099", "-", r.status_code, "Berhasil dihapus (tanpa body)")

    r = client.delete("/matkul/IF25-23099")
    assert r.status_code == 404
    cetak_baris("DELETE /matkul/IF25-23099", "sudah terhapus", r.status_code, r.json()["detail"])


if __name__ == "__main__":
    main()
