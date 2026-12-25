# Donat Shop

Toko online multi penjual, pembeli, dan toko. Aplikasi statis berbasis kit DonatJS (mode dataset), data di localStorage.

## Jalankan

    python3 -m http.server 8000

Buka http://localhost:8000. Perlu internet karena kit dimuat dari https://kit.donat.id/.

## File

| File | Isi |
|---|---|
| `index.html` | Urutan muat CSS/JS |
| `shop.data.js` | Skema dan data demo |
| `config.js` | Identitas, akses, modul, katalog, laporan, beranda, menu |
| `shop.js` | Alamat dan alur pesanan |

## Peran
admin, penjual, kasir, kurir, pembeli. Akun demo ada di `appAkses.akunDemo` (`config.js`).

## Alur pesanan
Baru → Menunggu → Dibayar → Diproses → Dikirim → Sampai → Selesai. Batal hanya sebelum pembayaran lunas.

## Batasan
Hak akses hanya dibatasi di antarmuka. Untuk produksi, semua pemeriksaan harus diulang di server dan akun demo dihapus.

Panduan mengubah kode: [instruksi.md](instruksi.md).
