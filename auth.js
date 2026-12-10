/* RuangASN account + cloud progress sync.
 * Requires Supabase JS v2 UMD, supabase-config.js, and the RLS SQL in this package.
 * Existing app.js and its localStorage data format remain unchanged.
 */
(() => {
  'use strict';

  const STORE_KEY = 'ruangasn_cpns_2026_v1';
  const OWNER_KEY = 'ruangasn_user_owner_v1';
  const TABLE = 'ruangasn_user_progress';
  const config = window.RUANGASN_SUPABASE_CONFIG || {};
  const configured = Boolean(config.url && config.anonKey &&
    !String(config.url).includes('YOUR_PROJECT') &&
    !String(config.anonKey).includes('YOUR_SUPABASE'));

  let client = null;
  let currentUser = null;
  let readyToSync = false;
  let saveTimer = null;
  let syncBusy = false;
  let syncAgain = false;
  let authMode = 'login';

  const $ = (selector, root = document) => root.querySelector(selector);
  const safeParse = (raw, fallback = {}) => {
    try { return raw ? JSON.parse(raw) : fallback; } catch { return fallback; }
  };

  function notify(message, isError = false) {
    const toast = $('#toast');
    if (toast) {
      toast.textContent = message;
      toast.classList.add('show');
      toast.style.background = isError ? '#8f2632' : '';
      window.setTimeout(() => {
        toast.classList.remove('show');
        toast.style.background = '';
      }, 3600);
      return;
    }
    console[isError ? 'error' : 'info'](message);
  }

  function addStyles() {
    if ($('#ruangasn-auth-styles')) return;
    const style = document.createElement('style');
    style.id = 'ruangasn-auth-styles';
    style.textContent = `
      .ra-auth-controls{display:flex;align-items:center;gap:9px;min-width:0}
      .ra-auth-user{font-size:11px;color:#59677a;max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .ra-auth-btn{border:1px solid #dce5ef;background:#fff;color:#174a79;border-radius:10px;padding:9px 14px;font:700 11px 'DM Sans',sans-serif;cursor:pointer;white-space:nowrap;transition:.18s}
      .ra-auth-btn:hover{background:#f0f6fc;border-color:#8fb6da}
      .ra-auth-btn.primary{background:#15598f;border-color:#15598f;color:#fff}
      .ra-auth-btn.primary:hover{background:#104a78}
      .ra-auth-btn:disabled{opacity:.55;cursor:wait}
      .ra-auth-overlay{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(9,23,41,.56);backdrop-filter:blur(5px)}
      .ra-auth-overlay[hidden]{display:none!important}
      .ra-auth-overlay.ra-auth-gate{z-index:3000;background:radial-gradient(circle at 18% 12%,rgba(73,145,204,.22),transparent 34%),linear-gradient(135deg,#eaf2fa 0%,#f7faff 48%,#e7f0f8 100%);backdrop-filter:blur(10px)}
      .ra-auth-overlay.ra-auth-gate .ra-auth-dialog{width:min(100%,460px);padding:32px;border-radius:22px;box-shadow:0 28px 90px rgba(22,55,88,.22)}
      .ra-auth-overlay.ra-auth-gate .ra-auth-close{display:none!important}
      .ra-auth-overlay.ra-auth-gate .ra-auth-brand{display:inline-flex;align-items:center;gap:8px;padding:7px 10px;background:#edf5fc;border-radius:7px}
      .ra-auth-overlay.ra-auth-gate .ra-auth-brand:before{content:'R';display:inline-grid;place-items:center;width:22px;height:22px;background:#1d5d91;color:#fff;border-radius:6px;font:800 13px Manrope,sans-serif}
      .ra-auth-overlay.ra-auth-gate .ra-auth-dialog h2{font-size:27px}
      @media(max-width:620px){.ra-auth-overlay.ra-auth-gate{padding:16px}.ra-auth-overlay.ra-auth-gate .ra-auth-dialog{padding:26px 20px;border-radius:18px}}
      .ra-auth-dialog{position:relative;width:min(100%,430px);padding:27px;background:#fff;border:1px solid #e3eaf1;border-radius:20px;box-shadow:0 24px 80px rgba(6,23,43,.28);color:#1c2737}
      .ra-auth-close{position:absolute;right:15px;top:13px;width:34px;height:34px;border:0;border-radius:9px;background:#f2f5f8;color:#526173;font-size:21px;cursor:pointer}
      .ra-auth-brand{font:800 11px 'Manrope',sans-serif;letter-spacing:1.6px;color:#2872ad}
      .ra-auth-dialog h2{font:800 24px 'Manrope',sans-serif;letter-spacing:-.7px;margin:10px 0 6px}
      .ra-auth-subtitle{font-size:12px;color:#758293;line-height:1.65;margin:0 0 22px}
      .ra-auth-field{display:grid;gap:7px;margin:14px 0}
      .ra-auth-field label{font-size:11px;font-weight:700;color:#47576b}
      .ra-auth-field input{width:100%;height:46px;border:1px solid #dce4ed;border-radius:10px;padding:0 13px;outline:none;font:13px 'DM Sans',sans-serif;color:#1c2737;background:#fff}
      .ra-auth-field input:focus{border-color:#3984bd;box-shadow:0 0 0 3px rgba(57,132,189,.12)}
      .ra-auth-submit{width:100%;height:46px;margin-top:8px}
      .ra-auth-message{min-height:18px;margin:12px 0 0;font-size:11px;line-height:1.55;color:#52667d}
      .ra-auth-message.error{color:#b42332}
      .ra-auth-toggle{display:block;margin:18px auto 0;border:0;background:none;color:#17639e;font-size:11px;font-weight:700;cursor:pointer}
      .ra-auth-note{padding:11px 12px;margin-top:16px;background:#f4f8fc;border-radius:10px;color:#657589;font-size:10px;line-height:1.6}
      @media(max-width:620px){.ra-auth-user{display:none}.ra-auth-btn{padding:8px 10px;font-size:10px}.ra-auth-dialog{padding:23px 19px;border-radius:16px}}
    `;
    document.head.appendChild(style);
  }

  function buildUI() {
    addStyles();
    const topbarRight = $('.topbar-right');
    if (topbarRight && !$('#raAuthControls')) {
      const existingAvatar = $('.avatar', topbarRight);
      const controls = document.createElement('div');
      controls.className = 'ra-auth-controls';
      controls.id = 'raAuthControls';
      controls.innerHTML = `
        <span class="ra-auth-user" id="raAuthUserLabel" aria-live="polite">Mode tamu</span>
        <button class="ra-auth-btn primary" type="button" id="raAuthOpen">Masuk</button>
      `;
      if (existingAvatar) topbarRight.insertBefore(controls, existingAvatar);
      else topbarRight.appendChild(controls);
      if (existingAvatar) existingAvatar.style.display = 'none';
    }

    if (!$('#raAuthOverlay')) {
      const overlay = document.createElement('div');
      overlay.className = 'ra-auth-overlay';
      overlay.id = 'raAuthOverlay';
      overlay.hidden = true;
      overlay.innerHTML = `
        <section class="ra-auth-dialog" role="dialog" aria-modal="true" aria-labelledby="raAuthTitle">
          <button class="ra-auth-close" type="button" id="raAuthClose" aria-label="Tutup">×</button>
          <div class="ra-auth-brand">RUANGASN · AKUN PENGGUNA</div>
          <h2 id="raAuthTitle">Selamat datang kembali</h2>
          <p class="ra-auth-subtitle" id="raAuthSubtitle">Masuk untuk menyimpan riwayat tryout dan progres belajar di akunmu.</p>
          <form id="raAuthForm" autocomplete="on">
            <div class="ra-auth-field"><label for="raAuthEmail">Email</label><input id="raAuthEmail" type="email" autocomplete="email" placeholder="nama@email.com" required></div>
            <div class="ra-auth-field"><label for="raAuthPassword">Kata sandi</label><input id="raAuthPassword" type="password" autocomplete="current-password" minlength="6" placeholder="Minimal 6 karakter" required></div>
            <button class="ra-auth-btn primary ra-auth-submit" id="raAuthSubmit" type="submit">Masuk ke akun</button>
          </form>
          <p class="ra-auth-message" id="raAuthMessage" role="status" aria-live="polite"></p>
          <button class="ra-auth-toggle" type="button" id="raAuthToggle">Belum punya akun? Daftar sekarang</button>
          <div class="ra-auth-note">Login atau buat akun gratis untuk membuka seluruh fitur RuangASN. Riwayat tryout dan progres belajarmu akan disinkronkan ke akun.</div>
        </section>
      `;
      document.body.appendChild(overlay);
    }

    $('#raAuthOpen')?.addEventListener('click', () => {
      if (currentUser) {
        const leave = window.confirm(`Sedang masuk sebagai ${currentUser.email || 'pengguna'}. Keluar dari akun ini?`);
        if (leave) signOut();
      } else {
        openModal();
      }
    });
    $('#raAuthClose')?.addEventListener('click', closeModal);
    $('#raAuthOverlay')?.addEventListener('click', event => {
      if (event.target === $('#raAuthOverlay') && !document.body.classList.contains('ra-auth-required')) closeModal();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !document.body.classList.contains('ra-auth-required')) closeModal();
    });
    $('#raAuthToggle')?.addEventListener('click', () => {
      authMode = authMode === 'login' ? 'register' : 'login';
      updateModalMode();
    });
    $('#raAuthForm')?.addEventListener('submit', submitAuthForm);
  }

  function openModal() {
    const overlay = $('#raAuthOverlay');
    if (!overlay) return;
    overlay.hidden = false;
    if (document.body.classList.contains('ra-auth-required')) {
      overlay.classList.add('ra-auth-gate');
      const closeButton = $('#raAuthClose');
      if (closeButton) closeButton.hidden = true;
    }
    updateModalMode();
    const message = $('#raAuthMessage');
    if (!configured) {
      message.textContent = 'Login belum diaktifkan. Admin perlu mengisi URL project dan anon key Supabase di supabase-config.js.';
      message.classList.add('error');
      $('#raAuthSubmit').disabled = true;
      $('#raAuthToggle').disabled = true;
    } else {
      $('#raAuthSubmit').disabled = false;
      $('#raAuthToggle').disabled = false;
      $('#raAuthEmail')?.focus();
    }
  }

  function closeModal() {
    const overlay = $('#raAuthOverlay');
    if (!overlay) return;
    if (document.body.classList.contains('ra-auth-required') && !currentUser) return;
    overlay.hidden = true;
  }

  function setAccessRequired(required, message = '') {
    const overlay = $('#raAuthOverlay');
    if (required) {
      document.body.classList.add('ra-auth-required');
      if (overlay) {
        overlay.classList.add('ra-auth-gate');
        overlay.hidden = false;
      }
      const closeButton = $('#raAuthClose');
      if (closeButton) closeButton.hidden = true;
      if (message) setMessage(message);
    } else {
      document.body.classList.remove('ra-auth-required');
      if (overlay) {
        overlay.classList.remove('ra-auth-gate');
        overlay.hidden = true;
      }
      const closeButton = $('#raAuthClose');
      if (closeButton) closeButton.hidden = false;
    }
  }

  function updateModalMode() {
    const register = authMode === 'register';
    const title = $('#raAuthTitle');
    const subtitle = $('#raAuthSubtitle');
    const submit = $('#raAuthSubmit');
    const toggle = $('#raAuthToggle');
    const password = $('#raAuthPassword');
    if (!title || !subtitle || !submit || !toggle || !password) return;
    title.textContent = register ? 'Buat akun RuangASN' : 'Selamat datang kembali';
    subtitle.textContent = register
      ? 'Daftar menggunakan email agar progres belajarmu tersimpan dan dapat dibuka dari perangkat lain.'
      : 'Masuk untuk menyimpan riwayat tryout dan progres belajar di akunmu.';
    submit.textContent = register ? 'Daftar akun' : 'Masuk ke akun';
    toggle.textContent = register ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar sekarang';
    password.autocomplete = register ? 'new-password' : 'current-password';
    const message = $('#raAuthMessage');
    if (message) { message.textContent = ''; message.classList.remove('error'); }
  }

  function setMessage(message, isError = false) {
    const el = $('#raAuthMessage');
    if (!el) return;
    el.textContent = message;
    el.classList.toggle('error', isError);
  }

  function friendlyError(error) {
    const message = String(error?.message || 'Terjadi kesalahan.');
    if (/invalid login credentials/i.test(message)) return 'Email atau kata sandi tidak sesuai.';
    if (/email not confirmed/i.test(message)) return 'Email belum diverifikasi. Periksa kotak masuk emailmu.';
    if (/already registered|user already exists/i.test(message)) return 'Email ini sudah terdaftar. Silakan masuk.';
    if (/password should be at least|password must be/i.test(message)) return 'Kata sandi minimal 6 karakter.';
    if (/email rate limit|rate limit/i.test(message)) return 'Terlalu banyak percobaan. Coba kembali beberapa saat lagi.';
    return message;
  }

  async function submitAuthForm(event) {
    event.preventDefault();
    if (!client) {
      setMessage('Layanan akun belum siap. Muat ulang halaman atau hubungi pengelola.', true);
      return;
    }
    const email = String($('#raAuthEmail')?.value || '').trim().toLowerCase();
    const password = String($('#raAuthPassword')?.value || '');
    const submit = $('#raAuthSubmit');
    submit.disabled = true;
    submit.textContent = authMode === 'register' ? 'Membuat akun…' : 'Memeriksa akun…';
    setMessage('');

    try {
      if (authMode === 'register') {
        const { data, error } = await client.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}${window.location.pathname}` }
        });
        if (error) throw error;
        if (data.session?.user) {
          currentUser = data.session.user;
          try {
            await hydrateUserProgress(currentUser);
          } catch (syncError) {
            readyToSync = false;
            console.error('[RuangASN first sync]', syncError);
            notify('Akun berhasil dibuat, tetapi sinkronisasi cloud belum siap. Fitur tetap dapat digunakan.', true);
          }
          updateAccountUI();
          setAccessRequired(false);
          closeModal();
          notify('Akun berhasil dibuat. Selamat datang di RuangASN.');
        } else {
          setMessage('Pendaftaran berhasil. Buka email untuk verifikasi akun. Setelah verifikasi, kembali ke sini dan masuk untuk membuka RuangASN.');
        }
      } else {
        const { data, error } = await client.auth.signInWithPassword({ email, password });
        if (error) throw error;
        currentUser = data.user || data.session?.user || null;
        if (!currentUser) throw new Error('Sesi login tidak ditemukan. Silakan coba lagi.');
        try {
          await hydrateUserProgress(currentUser);
        } catch (syncError) {
          readyToSync = false;
          console.error('[RuangASN restore]', syncError);
          notify('Login berhasil, tetapi sinkronisasi riwayat cloud gagal. Fitur tetap dapat digunakan di perangkat ini.', true);
        }
        updateAccountUI();
        setAccessRequired(false);
        closeModal();
        notify('Berhasil masuk. Selamat belajar di RuangASN.');
      }
    } catch (error) {
      setMessage(friendlyError(error), true);
    } finally {
      submit.disabled = false;
      submit.textContent = authMode === 'register' ? 'Daftar akun' : 'Masuk ke akun';
    }
  }

  function emptyProgress() {
    return {
      activeExam: null, lastResult: null, history: [], materialSeen: [],
      practiceCount: 0, practiceCorrect: 0, usedQuestionIds: [], examSessionsStarted: 0
    };
  }

  function newestByDate(a, b) {
    if (!a) return b || null;
    if (!b) return a;
    return new Date(a.date || 0).getTime() >= new Date(b.date || 0).getTime() ? a : b;
  }

  function mergeProgress(local, remote, isGuestImport) {
    const a = local && typeof local === 'object' ? local : emptyProgress();
    const b = remote && typeof remote === 'object' ? remote : emptyProgress();
    const historyMap = new Map();
    [...(Array.isArray(b.history) ? b.history : []), ...(Array.isArray(a.history) ? a.history : [])]
      .forEach(item => { if (item && item.id != null) historyMap.set(String(item.id), item); });
    const history = [...historyMap.values()]
      .sort((x, y) => new Date(y.date || 0).getTime() - new Date(x.date || 0).getTime())
      .slice(0, 30);
    const localExam = a.activeExam;
    const remoteExam = b.activeExam;
    const activeExam = !localExam ? remoteExam : !remoteExam ? localExam
      : Number(localExam.startedAt || 0) >= Number(remoteExam.startedAt || 0) ? localExam : remoteExam;
    return {
      ...b,
      ...a,
      activeExam: activeExam || null,
      lastResult: newestByDate(a.lastResult, b.lastResult) || history[0] || null,
      history,
      materialSeen: [...new Set([...(b.materialSeen || []), ...(a.materialSeen || [])])],
      practiceCount: isGuestImport
        ? Number(a.practiceCount || 0) + Number(b.practiceCount || 0)
        : Math.max(Number(a.practiceCount || 0), Number(b.practiceCount || 0)),
      practiceCorrect: isGuestImport
        ? Number(a.practiceCorrect || 0) + Number(b.practiceCorrect || 0)
        : Math.max(Number(a.practiceCorrect || 0), Number(b.practiceCorrect || 0)),
      usedQuestionIds: [...new Set([...(b.usedQuestionIds || []), ...(a.usedQuestionIds || [])])].slice(-1100),
      examSessionsStarted: isGuestImport
        ? Number(a.examSessionsStarted || 0) + Number(b.examSessionsStarted || 0)
        : Math.max(Number(a.examSessionsStarted || 0), Number(b.examSessionsStarted || 0))
    };
  }

  function readLocalProgress() {
    return safeParse(localStorage.getItem(STORE_KEY), emptyProgress());
  }

  async function hydrateUserProgress(user) {
    if (!client || !user?.id) return;
    readyToSync = false;
    const beforeRaw = localStorage.getItem(STORE_KEY) || '';
    const local = safeParse(beforeRaw, emptyProgress());
    const ownerId = localStorage.getItem(OWNER_KEY);
    const canImportLocal = !ownerId || ownerId === user.id;

    const { data, error } = await client
      .from(TABLE)
      .select('progress')
      .eq('user_id', user.id)
      .maybeSingle();
    if (error) throw error;

    const cloud = data?.progress && typeof data.progress === 'object' ? data.progress : null;
    const merged = ownerId && ownerId !== user.id
      ? (cloud || emptyProgress())
      : mergeProgress(canImportLocal ? local : emptyProgress(), cloud || emptyProgress(), !ownerId && Boolean(cloud));
    const mergedRaw = JSON.stringify(merged);

    localStorage.setItem(STORE_KEY, mergedRaw);
    localStorage.setItem(OWNER_KEY, user.id);
    currentUser = user;

    const { error: saveError } = await client.from(TABLE).upsert({
      user_id: user.id,
      progress: merged,
      updated_at: new Date().toISOString()
    }, { onConflict: 'user_id' });
    if (saveError) throw saveError;

    readyToSync = true;
    updateAccountUI();
    if (beforeRaw !== mergedRaw) {
      window.dispatchEvent(new CustomEvent('ruangasn:progress-hydrated', { detail: merged }));
    }
  }

  async function syncProgress() {
    if (!client || !currentUser || !readyToSync) return;
    if (syncBusy) { syncAgain = true; return; }
    syncBusy = true;
    try {
      const progress = readLocalProgress();
      const { error } = await client.from(TABLE).upsert({
        user_id: currentUser.id,
        progress,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id' });
      if (error) throw error;
      const label = $('#raAuthUserLabel');
      if (label) label.title = 'Sinkronisasi terakhir berhasil';
    } catch (error) {
      console.error('[RuangASN sync]', error);
      notify('Riwayat tersimpan di perangkat, tetapi sinkronisasi cloud gagal. Periksa koneksi internet.', true);
    } finally {
      syncBusy = false;
      if (syncAgain) {
        syncAgain = false;
        window.setTimeout(syncProgress, 150);
      }
    }
  }

  function scheduleSync() {
    if (!readyToSync || !currentUser) return;
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(syncProgress, 850);
  }

  function installStorageWatcher() {
    const nativeSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      nativeSetItem.call(this, key, value);
      if (this === window.localStorage && key === STORE_KEY) scheduleSync();
    };
    window.addEventListener('storage', event => {
      if (event.key === STORE_KEY) scheduleSync();
    });
    window.addEventListener('beforeunload', () => {
      if (currentUser && readyToSync) syncProgress();
    });
  }

  function updateAccountUI() {
    const button = $('#raAuthOpen');
    const label = $('#raAuthUserLabel');
    if (!button || !label) return;
    if (currentUser) {
      label.textContent = currentUser.email || 'Akun aktif';
      label.title = currentUser.email || 'Akun aktif';
      button.textContent = 'Keluar';
      button.classList.remove('primary');
    } else {
      label.textContent = 'Mode tamu';
      label.title = 'Riwayat hanya tersimpan di perangkat ini';
      button.textContent = 'Masuk';
      button.classList.add('primary');
    }
  }

  async function signOut() {
    if (!client || !currentUser) return;
    const button = $('#raAuthOpen');
    if (button) button.disabled = true;
    try {
      await syncProgress();
      const { error } = await client.auth.signOut();
      if (error) throw error;
      currentUser = null;
      readyToSync = false;
      window.clearTimeout(saveTimer);
      localStorage.removeItem(STORE_KEY);
      localStorage.removeItem(OWNER_KEY);
      setAccessRequired(true, 'Kamu sudah keluar. Masuk kembali atau buat akun untuk membuka seluruh fitur RuangASN.');
      window.location.reload();
    } catch (error) {
      notify(`Belum berhasil keluar: ${friendlyError(error)}`, true);
      if (button) button.disabled = false;
    }
  }

  async function init() {
    buildUI();
    updateAccountUI();
    setAccessRequired(true, 'Memeriksa sesi akun…');

    if (!configured) {
      console.warn('[RuangASN] Supabase belum dikonfigurasi. Isi supabase-config.js untuk mengaktifkan login.');
      openModal();
      setMessage('Login wajib belum dapat digunakan karena konfigurasi Supabase belum lengkap. Hubungi pengelola.', true);
      $('#raAuthSubmit').disabled = true;
      $('#raAuthToggle').disabled = true;
      return;
    }
    if (!window.supabase?.createClient) {
      console.error('[RuangASN] Supabase JS belum termuat.');
      openModal();
      setMessage('Layanan autentikasi gagal dimuat. Periksa koneksi internet, lalu muat ulang halaman.', true);
      $('#raAuthSubmit').disabled = true;
      $('#raAuthToggle').disabled = true;
      return;
    }

    client = window.supabase.createClient(config.url, config.anonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
    installStorageWatcher();

    const { data, error } = await client.auth.getSession();
    if (error) {
      console.error('[RuangASN auth]', error);
      openModal();
      setMessage('Tidak dapat memeriksa sesi akun. Periksa koneksi, lalu coba muat ulang halaman.', true);
      return;
    }

    if (data?.session?.user) {
      currentUser = data.session.user;
      try {
        await hydrateUserProgress(currentUser);
      } catch (syncError) {
        readyToSync = false;
        console.error('[RuangASN restore]', syncError);
        notify('Login berhasil, tetapi riwayat cloud gagal dimuat. Fitur tetap dapat digunakan; sinkronisasi perlu diperiksa.', true);
      }
      updateAccountUI();
      setAccessRequired(false);
    } else {
      currentUser = null;
      readyToSync = false;
      updateAccountUI();
      openModal();
      setMessage('Masuk atau buat akun gratis untuk membuka seluruh halaman dan fitur RuangASN.');
    }

    client.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        currentUser = session.user;
        updateAccountUI();
      } else if (!session) {
        currentUser = null;
        readyToSync = false;
        updateAccountUI();
        setAccessRequired(true, 'Sesi akun berakhir. Masuk kembali untuk melanjutkan belajar.');
      }
    });
    updateAccountUI();
  }

  document.addEventListener('DOMContentLoaded', init, { once: true });
})();
