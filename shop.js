/* shop.js - logika bisnis Donat Shop yang belum tersedia di kit. Komponen tampilan tetap memakai ui.* (app.js). */
var shop = {};

/* ===== Multi alamat (semua peran): kartu di Profil dan pilihan alamat di keranjang ===== */
shop.alamat = {
    TB: 'alamat',
    dari: '',   // 'keranjang' = form dibuka dari keranjang, kembali ke sana setelah simpan

    akun: function() { return window.auth && auth.akun ? auth.akun() : null; },
    // alamat milik akun yang masuk saja (admin juga), yang utama di urutan pertama
    daftar: function() {
        var a = shop.alamat.akun(); if (!a) { return []; }
        return ui.baris(shop.alamat.TB).filter(function(r) { return r.pengguna_id == a.id; })
            .sort(function(x, y) { return (y.utama === 'Ya') - (x.utama === 'Ya') || x.id - y.id; });
    },
    milik: function(id) { return shop.alamat.daftar().filter(function(r) { return r.id == id; })[0]; },
    // teks yang disalin ke pesanan.alamat, sehingga pesanan lama tidak berubah bila alamat diedit
    teks: function(r) {
        return r.penerima + ' (' + r.telepon + '), ' + r.jalan + ', ' + r.kota + (r.kode_pos ? ' ' + r.kode_pos : '');
    },
    segar: function() { if (d.gebi('shop-alamat')) { shop.alamat.gambar(); } },

    // state daftar untuk tabel bersama
    l: { q: '', rpp: 5, page: 1 },
    cols: [{ t: 'Label', k: 'nama' }, { t: 'Penerima', k: 'penerima' }, { t: 'Telepon', k: 'telepon' }, { t: 'Alamat', k: 'alamat' },
        { t: 'Utama', k: 'utama', v: function(r) { return r.utama === 'Ya' ? ui.badge('Utama', ui.warna('Aktif')) : '-'; } }],
    // baris datar untuk tabel, pencarian, ekspor, dan cetak
    baris: function() {
        var q = shop.alamat.l.q.toLowerCase();
        return shop.alamat.daftar().map(function(r) {
            return { id: r.id, nama: r.nama, penerima: r.penerima, telepon: r.telepon, alamat: r.jalan + ', ' + r.kota + (r.kode_pos ? ' ' + r.kode_pos : ''), utama: r.utama };
        }).filter(function(r) { return !q || [r.nama, r.penerima, r.telepon, r.alamat].join(' ').toLowerCase().indexOf(q) >= 0; });
    },

    // panel di Profil: baris alat (cari, Lainnya, Tambah), tabel, dan paging dari kit
    kartu: function() {
        var lama = d.gebi('shop-alamat'); if (lama) { lama.remove(); }
        var wadah = d.qs('#content .dash') || d.gebi('content');
        if (!shop.alamat.akun() || !wadah) { return; }
        var A = shop.alamat, box = document.createElement('div'); box.id = 'shop-alamat';
        box.innerHTML = ui.kartu('', '', '<h3>Alamat saya</h3>' +
            ui.barTabel(ui.search('shop.alamat.cari', { q: A.l.q }, 'Cari alamat'), 'alamat',
                { judul: 'Alamat', cols: A.cols, rows: A.baris, menu: ['ekspor', 'cetak'] }, 'shop.alamat.form(0)', 'Tambah alamat') +
            '<div id="table" class="gTable"></div><div id="paging" class="gpaging" style="margin-top:10px"></div>', { panel: true });
        wadah.appendChild(box); A.gambar();
    },
    gambar: function() { ui.list({ rows: shop.alamat.baris(), l: shop.alamat.l, cols: shop.alamat.cols, click: 'shop.alamat.rincian', go: 'shop.alamat.go' }); },
    cari: function(k, v) { ui.query(shop.alamat.l, k, v); shop.alamat.gambar(); },
    go: function(n) { shop.alamat.l.page = n; shop.alamat.gambar(); },

    // klik baris: drawer ringkasan dengan aksi
    rincian: function(id) {
        var r = shop.alamat.milik(id); if (!r) { return; }
        var e = ui.esc;
        ui.pick(id);
        d.sidePanel('Alamat ' + e(r.nama), ui.detail([['Penerima', e(r.penerima)], ['Telepon', e(r.telepon)], ['Alamat', e(r.jalan)], ['Kota', e(r.kota)], ['Kode pos', e(r.kode_pos || '-')], ['Utama', e(r.utama)]]) +
            ui.barBawah((r.utama === 'Ya' ? '' : ui.btn('Jadikan utama', 'check', 'd.closePanel();shop.alamat.utama(' + r.id + ')', true, 'Info')) +
                ui.btn('Edit', 'pen', 'shop.alamat.form(' + r.id + ')', true) + ui.btn('Hapus', 'trush', 'shop.alamat.hapus(' + r.id + ')', true)));
        ui.gambar();
    },

    form: function(id, dari) {
        var a = shop.alamat.akun(); if (!a) { return; }
        var r = id ? shop.alamat.milik(id) : { penerima: a.nama, telepon: a.telepon };
        if (!r) { return; }
        shop.alamat.dari = dari || '';
        var f = function(k, label, wajib, maks) {
            return '<div class="au-field"><label for="al_' + k + '">' + label + '</label><input class="input" id="al_' + k + '" name="' + k + '" value="' + ui.esc(r[k] || '') + '" maxlength="' + maks + '"' + (wajib ? ' required' : '') + '></div>';
        };
        d.sidePanel(id ? 'Edit alamat' : 'Tambah alamat', '<form onsubmit="return shop.alamat.simpan(event,' + (id || 0) + ')">' +
            f('nama', 'Label (Rumah, Kantor)', true, 40) + f('penerima', 'Nama penerima', true, 80) + f('telepon', 'Telepon', true, 20) +
            '<div class="au-field"><label for="al_jalan">Alamat lengkap</label><textarea class="input" id="al_jalan" name="jalan" rows="3" maxlength="300" required>' + ui.esc(r.jalan || '') + '</textarea></div>' +
            f('kota', 'Kota', true, 60) + f('kode_pos', 'Kode pos', false, 10) +
            '<label class="au-check"><input type="checkbox" name="utama"' + (r.utama === 'Ya' ? ' checked disabled' : '') + '> Jadikan alamat utama</label>' +
            '<div class="aksi-bar"><button type="submit" class="' + css.button + '" data-action="Update">Simpan</button>' + ui.btn('Batal', 'x', 'd.closePanel()', true, 'Cancel') + '</div></form>');
        ui.gambar();
    },

    simpan: function(ev, id) {
        ev.preventDefault();
        var a = shop.alamat.akun(), lama = id ? shop.alamat.milik(id) : null;
        if (!a || (id && !lama)) { return false; }
        var fd = new FormData(ev.target), o = {};
        ['nama', 'penerima', 'telepon', 'jalan', 'kota', 'kode_pos'].forEach(function(k) { o[k] = String(fd.get(k) || '').trim(); });
        if (['nama', 'penerima', 'jalan', 'kota'].some(function(k) { return !o[k]; })) { d.info('Lengkapi label, penerima, alamat, dan kota'); return false; }
        if (!/^\+?\d{6,15}$/.test(o.telepon.replace(/[\s().-]/g, ''))) { d.info('Telepon tidak valid'); return false; }
        o.pengguna_id = a.id;
        // alamat pertama otomatis utama
        var utama = !shop.alamat.daftar().length || fd.has('utama') || !!(lama && lama.utama === 'Ya');
        o.utama = lama && lama.utama === 'Ya' ? 'Ya' : 'Tidak';
        var selesai = function(rid) {
            var tutup = function() {
                if (shop.alamat.dari === 'keranjang') {
                    var r = shop.alamat.milik(rid);
                    katalog.controller.isi('alamat', shop.alamat.teks(r)); katalog.controller.keranjang();
                } else { d.closePanel(); }
                shop.alamat.segar(); d.info('Alamat tersimpan');
            };
            if (utama) { shop.alamat.utama(rid, tutup); } else { tutup(); }
        };
        if (lama) { ui.ubah(shop.alamat.TB, lama, o, function() { selesai(id); }); return false; }
        var ada = shop.alamat.daftar().map(function(r) { return r.id; });
        d.service.req({ t: shop.alamat.TB, mod: 'create', data: o, id: 0 }, function() {
            var baru = shop.alamat.daftar().filter(function(r) { return ada.indexOf(r.id) < 0; })[0];
            if (baru) { selesai(baru.id); } else { d.info('Penyimpanan gagal'); }
        });
        return false;
    },

    // hanya satu alamat utama per akun
    utama: function(id, sesudah) {
        if (!shop.alamat.milik(id)) { return; }
        var ubah = shop.alamat.daftar().filter(function(r) { return (r.utama === 'Ya') !== (r.id == id); });
        (function lanjut(i) {
            if (i < ubah.length) { ui.ubah(shop.alamat.TB, ubah[i], { utama: ubah[i].id == id ? 'Ya' : 'Tidak' }, function() { lanjut(i + 1); }); return; }
            if (sesudah) { sesudah(); } else { shop.alamat.segar(); }
        })(0);
    },

    hapus: function(id) {
        var r = shop.alamat.milik(id); if (!r) { return; }
        ui.hapusRow(shop.alamat.TB, id, 'Hapus alamat', 'Hapus alamat <b>' + ui.esc(r.nama) + '</b>?', function() {
            var sisa = shop.alamat.daftar();
            if (sisa.length && sisa[0].utama !== 'Ya') { shop.alamat.utama(sisa[0].id); } else { shop.alamat.segar(); }
        });
    }
};

/* ===== sambungan ke kit ===== */
// Profil: tambahkan kartu alamat setelah halaman bawaan digambar
if (window.beranda && beranda.view && beranda.view.profil) {
    (function() {
        var asli = beranda.view.profil;
        beranda.view.profil = function() { var h = asli.apply(this, arguments); shop.alamat.kartu(); return h; };
    })();
}
// Keranjang: isian "alamat" menjadi pilihan alamat tersimpan
if (window.katalog) {
    (function() {
        var asli = katalog.view.form;
        katalog.view.form = function() {
            var kg = katalog.model.keg(), A = shop.alamat;
            if (String(kg.form) !== 'alamat' || !A.akun()) { return asli(); }
            var tambah = '<div class="aksi-bar">' + ui.btn('Tambah alamat', 'plus', "shop.alamat.form(0,'keranjang')", true) + '</div>';
            var teks = A.daftar().map(A.teks);
            if (!teks.length) { return asli() + tambah; }
            var v = katalog.model.isi('alamat');
            if (teks.indexOf(v) < 0) { v = teks[0]; katalog.controller.isi('alamat', v); }
            return '<label for="kt-f-alamat"><small>Alamat pengiriman</small></label><select id="kt-f-alamat" class="input" onchange="katalog.controller.isi(\'alamat\',this.value)">' +
                A.daftar().map(function(r) { var t = A.teks(r); return '<option value="' + ui.esc(t) + '"' + (t === v ? ' selected' : '') + '>' + ui.esc(r.nama + ': ' + t) + '</option>'; }).join('') + '</select>' + tambah;
        };
    })();
}

/* ===== Alur pesanan: Katalog -> Bayar -> Verifikasi -> Proses -> Kirim -> Sampai -> Selesai =====
   Hanya pembatas antarmuka (data di localStorage); produksi harus memeriksa ulang di server. */
shop.pesanan = {
    // peran akun terhadap satu pesanan
    saya: function(p) {
        var a = shop.alamat.akun(); if (!a || !p) { return {}; }
        var peran = auth.peran(), toko = ui.rec('toko', p.toko_id), admin = peran === 'admin';
        var staf = ui.baris('staf').some(function(s) { return s.pengguna_id == a.id && s.toko_id == p.toko_id && s.status === 'Aktif'; });
        var kelola = admin || !!(toko && toko.pengguna_id == a.id) || (staf && peran === 'kasir');
        // kurir: hanya pesanan yang ia tangani, atau pesanan Online siap kirim yang belum diambil kurir lain
        var kurir = staf && peran === 'kurir' && (p.kurir_id ? p.kurir_id == a.id : p.status === 'Diproses' && p.kanal === 'Online');
        // tutup: boleh menyelesaikan pesanan selain pembelinya (admin dan kasir toko; bukan penjual atau kurir)
        return { kurir: kurir, beli: p.pengguna_id == a.id, kelola: kelola, antar: kelola || kurir, tutup: admin || (staf && peran === 'kasir'), admin: admin };
    },
    // kurir aktif di satu toko
    daftarKurir: function(tokoId) {
        return ui.baris('staf').filter(function(s) { return s.toko_id == tokoId && s.peran === 'kurir' && s.status === 'Aktif'; });
    },
    // penjual, kasir, dan admin memilih kurir saat mengirim; kosong = ekspedisi
    pilihKurir: function(p) {
        if (shop.pesanan.saya(p).kurir) { return ''; }
        return '<div class="au-field"><label for="ps_kurir">Kurir toko</label><select class="input" id="ps_kurir" name="kurir_id"><option value="">Tanpa kurir toko (ekspedisi)</option>' +
            shop.pesanan.daftarKurir(p.toko_id).map(function(s) { return '<option value="' + s.pengguna_id + '">' + ui.esc(s.nama) + '</option>'; }).join('') + '</select></div>';
    },
    // aksi yang tersedia: [kode, label, ikon]
    aksi: function(p) {
        var s = shop.pesanan.saya(p), lunas = Number(p.bayar || 0) > 0 && Number(p.bayar) >= Number(p.total), r = [];
        if (p.status === 'Baru' || p.status === 'Menunggu') {
            var tunai = p.metode === 'Tunai';
            if (s.beli && !lunas) { r.push(['bayar', tunai ? 'Ubah pembayaran' : 'Bayar', 'uang']); }
            if (s.kelola && tunai && !lunas) { r.push(['terimaTunai', 'Terima pesanan tunai', 'check']); }
            if (s.kelola && lunas) { r.push(['verifikasi', 'Verifikasi pembayaran', 'check'], ['tolak', 'Tolak pembayaran', 'x']); }
            if ((s.beli || s.kelola) && !lunas) { r.push(['batal', 'Batalkan', 'x']); }
        }
        if (p.status === 'Dibayar' && s.kelola) { r.push(['proses', 'Proses pesanan', 'process']); }
        if (p.status === 'Diproses' && s.antar) { r.push(['kirim', s.kurir ? 'Terima dari penjual' : 'Kirim', 'next']); }
        if (p.status === 'Dikirim' && (s.kurir || s.admin)) { r.push(['sampai', s.kurir ? 'Serahkan ke pembeli' : 'Tandai sampai', 'check']); }
        var jalanan = p.status === 'Dikirim' || p.status === 'Sampai';
        if (jalanan && !lunas && (s.antar || s.tutup)) { r.push(['tunai', 'Terima uang tunai', 'uang']); }
        if (jalanan && lunas && (s.beli || s.tutup)) { r.push(['selesai', s.beli ? 'Pesanan diterima' : 'Tandai selesai', 'check']); }
        return r;
    },
    boleh: function(p, kode) { return !!p && shop.pesanan.aksi(p).some(function(x) { return x[0] === kode; }); },
    tombol: function(id) {
        var p = ui.rec('pesanan', id); if (!p) { return ''; }
        return shop.pesanan.aksi(p).map(function(x) { return ui.btn(x[1], x[2], "shop.pesanan.jalan('" + x[0] + "'," + p.id + ')', true, x[0] === 'batal' || x[0] === 'tolak' ? 'Delete' : 'Add'); }).join('');
    },
    // penulisan internal: hak sudah diperiksa lewat boleh()
    ubah: function(tb, row, data, sesudah) { auth.tulis(function() { ui.ubah(tb, row, data, sesudah || function() {}); }); },
    waktu: function() { var n = new Date(); return katalog.model.hariIni() + ' ' + ('0' + n.getHours()).slice(-2) + ':' + ('0' + n.getMinutes()).slice(-2); },
    // simpan perubahan status beserta catatan riwayat, lalu segarkan halaman
    catat: function(p, data, teks) {
        data.keterangan = (p.keterangan ? p.keterangan + '\n' : '') + shop.pesanan.waktu() + ' ' + teks;
        shop.pesanan.ubah('pesanan', p, data, function() {
            d.closePanel(); d.info(teks);
            if (window.location.search.indexOf('?m_pesanan/') === 0) { m_pesanan.controller.view(); }
        });
    },

    jalan: function(kode, id) {
        var P = shop.pesanan, p = ui.rec('pesanan', id);
        if (!P.boleh(p, kode)) { d.info('Aksi tidak tersedia untuk pesanan ini'); return; }
        if (kode === 'bayar') {
            var metode = appKatalog.keranjang.metode, pilih = metode.indexOf(p.metode) >= 0 ? p.metode : metode[0];
            d.sidePanel('Bayar ' + ui.esc(p.nomor), '<form onsubmit="return shop.pesanan.simpanBayar(event,' + p.id + ')">' + ui.detail([['Total', ui.uang(p.total)]]) +
                '<div class="au-field"><label for="ps_metode">Metode</label><select class="input" id="ps_metode" name="metode" onchange="shop.pesanan.info(this.value,' + p.id + ')">' +
                metode.map(function(m) { return '<option' + (m === pilih ? ' selected' : '') + '>' + ui.esc(m) + '</option>'; }).join('') + '</select></div>' +
                '<div id="ps_info"></div><div class="aksi-bar"><button type="submit" id="ps_kirim" class="' + css.button + '" data-action="Add"></button></div></form>');
            P.info(pilih, p.id);
        } else if (kode === 'kirim') {
            d.sidePanel('Kirim ' + ui.esc(p.nomor), '<form onsubmit="return shop.pesanan.simpanKirim(event,' + p.id + ')"><p>' + ui.esc(p.alamat) + '</p>' + P.pilihKurir(p) +
                '<div class="au-field"><label for="ps_resi">Nomor resi atau nama kurir</label><input class="input" id="ps_resi" name="resi" maxlength="60" value="' + (P.saya(p).kurir ? ui.esc(shop.alamat.akun().nama) : '') + '" required></div>' +
                '<div class="aksi-bar"><button type="submit" class="' + css.button + '" data-action="Add">' + (P.saya(p).kurir ? 'Terima dari penjual' : 'Kirim pesanan') + '</button></div></form>');
        } else if (kode === 'verifikasi') {
            P.verifikasi(p, 'Dibayar', 'Pembayaran diverifikasi');
        } else if (kode === 'terimaTunai') {
            P.verifikasi(p, 'Diproses', 'Pesanan tunai diterima dan diproses');
        } else if (kode === 'tunai') {
            d.sidePanel('Terima tunai ' + ui.esc(p.nomor), '<form onsubmit="return shop.pesanan.simpanTunai(event,' + p.id + ')">' + ui.detail([['Total', ui.uang(p.total)]]) +
                '<div class="au-field"><label for="ps_uang">Uang diterima</label><input class="input" type="number" id="ps_uang" name="uang" min="' + Number(p.total) + '" step="1" required></div>' +
                '<div class="aksi-bar"><button type="submit" class="' + css.button + '" data-action="Add">' + (P.saya(p).beli || P.saya(p).tutup ? 'Terima dan selesaikan' : 'Terima uang') + '</button></div></form>');
        } else if (kode === 'tolak') {
            P.catat(p, { status: 'Baru', bayar: 0 }, 'Pembayaran ditolak');
        } else if (kode === 'batal') {
            ui.konfirmasi('Batalkan pesanan', 'Batalkan <b>' + ui.esc(p.nomor) + '</b>?', function() { P.catat(p, { status: 'Batal' }, 'Pesanan dibatalkan'); }, 'Batalkan');
        } else if (kode === 'proses') {
            P.catat(p, { status: 'Diproses' }, 'Pesanan diproses');
        } else if (kode === 'sampai') {
            P.catat(p, { status: 'Sampai' }, 'Pesanan sampai di tujuan');
        } else if (kode === 'selesai') {
            P.catat(p, { status: 'Selesai' }, 'Pesanan selesai');
        }
    },
    // petunjuk dan label tombol menurut metode
    info: function(m, id) {
        var box = d.gebi('ps_info'), e = ui.esc; if (!box) { return; }
        if (m === 'Tunai') { box.innerHTML = '<p>Bayar tunai saat pesanan diterima atau diambil di toko.</p>'; }
        else if (m === 'QRIS') { box.innerHTML = appInfo.qris ? '<p>Pindai QRIS lalu bayar sesuai total.</p><img class="img" style="max-width:240px" src="' + e(appInfo.qris) + '" alt="QRIS">' : '<p>Gambar QRIS belum dipasang (appInfo.qris).</p>'; }
        else { box.innerHTML = '<p>Transfer sesuai total ke: <b>' + e(appInfo.rekening || 'rekening belum diisi (appInfo.rekening)') + '</b></p>'; }
        d.gebi('ps_kirim').textContent = m === 'Tunai' ? 'Pilih bayar tunai' : 'Saya sudah bayar';
    },
    simpanBayar: function(ev, id) {
        ev.preventDefault();
        var p = ui.rec('pesanan', id), m = new FormData(ev.target).get('metode');
        if (!shop.pesanan.boleh(p, 'bayar') || appKatalog.keranjang.metode.indexOf(m) < 0) { return false; }
        shop.pesanan.catat(p, { status: 'Menunggu', metode: m, bayar: m === 'Tunai' ? 0 : Number(p.total) }, m === 'Tunai' ? 'Pembeli memilih bayar tunai' : 'Pembayaran ' + m + ' dikonfirmasi pembeli');
        return false;
    },
    simpanTunai: function(ev, id) {
        ev.preventDefault();
        var p = ui.rec('pesanan', id), uang = Number(new FormData(ev.target).get('uang'));
        if (!shop.pesanan.boleh(p, 'tunai')) { return false; }
        if (!(uang >= Number(p.total))) { d.info('Uang diterima kurang dari total'); return false; }
        // penjual dan kurir hanya mencatat uang; status tidak berubah sampai pembeli, kasir, atau admin menyelesaikan
        var s = shop.pesanan.saya(p);
        shop.pesanan.catat(p, { status: s.beli || s.tutup ? 'Selesai' : p.status, bayar: uang }, 'Tunai ' + ui.uang(uang) + ', kembali ' + ui.uang(uang - p.total));
        return false;
    },
    simpanKirim: function(ev, id) {
        ev.preventDefault();
        var p = ui.rec('pesanan', id), fd = new FormData(ev.target), resi = String(fd.get('resi') || '').trim(), pilih = fd.get('kurir_id');
        if (!resi) { d.info('Isi nomor resi atau nama kurir'); return false; }
        if (!shop.pesanan.boleh(p, 'kirim')) { return false; }
        var sendiri = shop.pesanan.saya(p).kurir, data = { status: 'Dikirim', resi: resi };
        if (sendiri) { data.kurir_id = shop.alamat.akun().id; }
        else if (shop.pesanan.daftarKurir(p.toko_id).some(function(s) { return s.pengguna_id == pilih; })) { data.kurir_id = Number(pilih); }
        shop.pesanan.catat(p, data, sendiri ? 'Kurir menerima pesanan dari penjual' : 'Pesanan dikirim');
        return false;
    },
    item: function(id) { return ui.baris('pesanan_item').filter(function(x) { return x.pesanan_id == id; }); },
    // stok dikurangi saat pembayaran diverifikasi; batal hanya bisa sebelumnya, jadi tidak perlu pengembalian stok
    verifikasi: function(p, status, teks) {
        var perlu = {};
        shop.pesanan.item(p.id).forEach(function(x) { perlu[x.produk_id] = (perlu[x.produk_id] || 0) + Number(x.jumlah); });
        var ids = Object.keys(perlu), kurang = ids.filter(function(i) { var r = ui.rec('produk', i); return !r || Number(r.stok) < perlu[i]; })[0];
        if (kurang) { d.info('Stok tidak cukup: ' + ((ui.rec('produk', kurang) || {}).nama || kurang)); return; }
        (function lanjut(n) {
            if (n >= ids.length) { shop.pesanan.catat(p, { status: status }, teks); return; }
            var r = ui.rec('produk', ids[n]);
            shop.pesanan.ubah('produk', r, { stok: Number(r.stok) - perlu[ids[n]] }, function() { lanjut(n + 1); });
        })(0);
    },
    // keranjang kit tidak mengisi total, subtotal, dan jam untuk kegiatan "Pesan": lengkapi di sini
    lengkapi: function(id, total) {
        var rows = shop.pesanan.item(id);
        (function lanjut(n) {
            if (n >= rows.length) { shop.pesanan.ubah('pesanan', ui.rec('pesanan', id), { total: total, bayar: 0, metode: '', jam: shop.pesanan.waktu().slice(11) }); return; }
            shop.pesanan.ubah('pesanan_item', rows[n], { subtotal: Number(rows[n].harga) * Number(rows[n].jumlah) }, function() { lanjut(n + 1); });
        })(0);
    }
};

// Halaman Pesanan: tombol "Lanjut" bawaan diganti aksi menurut peran
if (window.m_pesanan) {
    m_pesanan.controller.tombolAlur = shop.pesanan.tombol;
    m_pesanan.controller.alur = function() {};
}
// Siapa melihat pesanan apa: pembeli miliknya, penjual dan staf pesanan tokonya
if (window.auth) {
    (function() {
        var asli = auth.boleh;
        auth.boleh = function(tb, row) {
            if (tb !== 'pesanan' || !row || !auth.terbatas()) { return asli(tb, row); }
            var s = shop.pesanan.saya(row);
            return !!(s.admin || s.beli || s.antar);
        };
    })();
}
// Setelah checkout: lengkapi pesanan dan tawarkan pembayaran
if (window.katalog) {
    (function() {
        var asli = katalog.view.sukses;
        katalog.view.sukses = function(p, tot, dit, kg) {
            if (kg.induk !== 'pesanan') { return asli.apply(this, arguments); }
            shop.pesanan.lengkapi(p.id, tot);
            return asli.apply(this, arguments) + '<div class="aksi-bar">' + ui.btn('Bayar sekarang', 'uang', "shop.pesanan.jalan('bayar'," + p.id + ')', true, 'Add') + '</div>';
        };
    })();
}

// Selain admin, pesanan hanya dibuat lewat katalog dan diubah lewat aksi alur: sembunyikan Tambah, Edit, dan Impor
if (window.m_pesanan) {
    (function() {
        var M = window.m_pesanan, admin = function() { return auth.peran() === 'admin'; };
        var rapikan = function() {
            if (admin()) { return; }
            Array.prototype.forEach.call(document.querySelectorAll('#content .bar-tabel .nf-bell[title^="Tambah"], #content .aksi-bar [data-action="Edit"]'), function(x) { x.remove(); });
        };
        ['lihat', 'halaman'].forEach(function(n) {
            var asli = M.controller[n];
            M.controller[n] = function() { var h = asli.apply(this, arguments); rapikan(); return h; };
        });
        ['tabel', 'tabelAnak'].forEach(function(n) {
            var asli = M.view[n];
            M.view[n] = function() { var o = asli.apply(this, arguments); if (!admin()) { o.menu = ['filter', 'ekspor', 'cetak']; } return o; };
        });
        var buka = M.controller.a_pesanan_item;
        M.controller.a_pesanan_item = function(id) { if (admin()) { buka(id); } };
    })();
}
