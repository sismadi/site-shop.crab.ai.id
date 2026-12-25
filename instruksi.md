# Instruksi untuk AI

Tujuan: hemat token. Jawab dalam bahasa Indonesia, singkat.

## Cara membaca
- Cari dulu (`grep -n`), lalu baca hanya bagian terkait. Potong baris panjang: `| cut -c1-160`.
- Jangan baca `shop.data.js` utuh (baris sangat panjang); pakai peta tabel di bawah.
- Jangan unduh file kit (kit.donat.id) kecuali perilakunya memang harus diperiksa.

## Peta
| Mau ubah | Cari di |
|---|---|
| Peran dan hak | `config.js`: `appAkses`; `shop.js`: `auth.boleh`, `saya:` |
| Halaman CRUD | `config.js`: `appModul` |
| Katalog, checkout | `config.js`: `appKatalog`; `shop.js`: `katalog.view` |
| Status, tombol pesanan | `shop.js`: `shop.pesanan` (`aksi`, `jalan`) |
| Alamat | `shop.js`: `shop.alamat` |
| Laporan, cetak, hitungan | `config.js`: `appLaporan`, `appCetak`, `appHitung` |
| Beranda, tema, menu | `config.js`: `appBeranda`, `appAksen`, `menuData` |

## Tabel (semua punya `id`)
- pengguna: nama, email, peran, slug, profil, status (+ bio, kontak)
- alamat: pengguna_id, nama, penerima, telepon, jalan, kota, kode_pos, utama
- toko: pengguna_id, nama, slug, deskripsi, kota, status
- produk: toko_id, nama, harga, stok, status, deskripsi
- staf: toko_id, pengguna_id, nama, peran, status
- pesanan: nomor, nama, pengguna_id, toko_id, tgl, jam, total, alamat, status, kurir_id, resi, kanal, metode, bayar, keterangan
- pesanan_item: pesanan_id, produk_id, nama, harga, jumlah, subtotal
- pesan: pengirim_id, penerima_id, nama, isi, tgl, jam, status
- unduhan: nama, jenis, berkas

## Aturan kode
- Logika bisnis di `shop.js`; `config.js` diutamakan data saja.
- Tampilan pakai `ui.*`. Teks dari data wajib `ui.esc`.
- Perluas kit dengan membungkus fungsi asli (`var asli = ...`), jangan menyalin kit.
- Aksi pesanan diperiksa dengan `boleh()` sebelum menulis.
- Stok berkurang saat verifikasi pembayaran / terima tunai, bukan saat checkout.
- `pesanan.alamat` adalah salinan teks; jangan diganti jadi referensi.
- Data berubah: naikkan `datasetVersi`. File berubah: naikkan `?v=` di `index.html`.

## Cara menjawab
- Edit hanya bagian yang perlu; jangan tulis ulang seluruh file.
- Laporkan perubahan dalam 1–3 kalimat, tanpa menempel ulang kode.
- Tanya hanya jika permintaan benar-benar ambigu.
