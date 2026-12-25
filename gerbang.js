// Penghubung kit DonatJS ke API gateway. Aktif hanya bila appInfo.api ada. Dimuat setelah auth.js.
(function () {
  var A = window.appInfo && appInfo.api;
  if (!A || !window.d || !window.auth) { return; }
  var K = (appInfo.prefix || '') + '.token';
  function kirim(b) {                       // sinkron: data harus siap sebelum halaman digambar
    var x = new XMLHttpRequest(), t = localStorage.getItem(K);
    b.db = A.db;
    try {
      x.open('POST', A.host, false);
      x.setRequestHeader('Content-Type', 'application/json');
      if (t) { x.setRequestHeader('Authorization', 'Bearer ' + t); }
      x.send(JSON.stringify(b));
      return JSON.parse(x.responseText);
    } catch (e) { return { status: false, msg: 'Gagal menghubungi server' }; }
  }
  function lupa() { localStorage.removeItem(K); auth.db.del('auth_session'); }
  function muat() {
    var r = kirim({ mod: 'boot' });
    if (!r.status && localStorage.getItem(K)) { lupa(); r = kirim({ mod: 'boot' }); }
    // data contoh lokal selalu dibuang; hanya data server yang dipakai
    Object.keys(dataset).forEach(function (tb) { dataset[tb].data = (r.status && r.dataset[tb]) ? r.dataset[tb].data : []; });
    if (!r.status) { d.info(r.msg); }
  }
  d.service.loaded = true;
  d.service.req = function (p, selesai) {
    var tb = p.mod === 'table' ? p.nama : p.t, hasil = { status: true };
    if (p.mod !== 'table') {
      String(p.mod === 'delete' ? p.id : p.id || 0).split(',').some(function (id) {
        hasil = kirim({ mod: p.mod, t: tb, id: id, data: p.data });
        return !hasil.status;
      });
    }
    muat();
    if (!hasil.status) { d.info(hasil.msg); }
    setTimeout(function () { selesai(JSON.stringify({ status: hasil.status, msg: hasil.msg, tb: tb, tipe: dataset[tb].tipe, data: dataset[tb].data })); }, 0);
  };
  var isi = function (id) { return (d.gebi(id) || {}).value || ''; };
  auth.login = function (ev) {
    ev.preventDefault();
    var email = isi('au-email').trim().toLowerCase(), r = kirim({ mod: 'login', data: { email: email, password: isi('au-pw') } });
    if (!r.status) { auth.msg(r.msg); return false; }
    if (!r.database.some(function (x) { return x.kode === A.db; })) { auth.msg('Akun ini belum punya akses ke aplikasi ini.'); return false; }
    localStorage.setItem(K, r.token);
    auth.db.set('auth_session', { email: email, name: r.nama, at: Date.now() });
    muat();
    navigate(auth.izin('beranda', 'dashboard') ? auth.rute.setelah : auth.rute.beranda);
    return false;
  };
  auth.register = function (ev) {
    ev.preventDefault();
    if (isi('au-pw') !== isi('au-pw2')) { auth.msg('Ulangan kata sandi tidak sama.'); return false; }
    var r = kirim({ mod: 'register', data: { nama: isi('au-name').trim(), email: isi('au-email').trim(), password: isi('au-pw') } });
    if (!r.status) { auth.msg(r.msg); return false; }
    auth.flash = 'Akun berhasil dibuat. Silakan masuk.';
    navigate('auth/login/1');
    return false;
  };
  var keluar = auth.logout;
  auth.logout = function () { kirim({ mod: 'logout' }); lupa(); muat(); keluar.apply(auth, arguments); };
  muat();
})();
