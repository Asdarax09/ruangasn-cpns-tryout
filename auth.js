/* RuangASN account + cloud progress sync.
 * Requires Supabase JS v2 UMD, supabase-config.js, and the RLS SQL in this package.
 * Existing app.js and its localStorage data format remain unchanged.
 */
(() => {
  'use strict';

  const STORE_KEY = 'ruangasn_cpns_2026_v1';
  const OWNER_KEY = 'ruangasn_user_owner_v1';
  const PENDING_NEW_USER_KEY = 'ruangasn_pending_new_user_v1';
  const USER_PROGRESS_PREFIX = `${STORE_KEY}::user::`;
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
      .ra-auth-btn{border:1px solid #dce5ef;background:#fff;color:#174a79;border-radius:11px;padding:10px 15px;font:700 12px 'DM Sans',sans-serif;cursor:pointer;white-space:nowrap;transition:background .18s,border-color .18s,transform .18s}
      .ra-auth-btn:hover{background:#f0f6fc;border-color:#8fb6da}
      .ra-auth-btn.primary{background:#15598f;border-color:#15598f;color:#fff;box-shadow:0 7px 18px rgba(21,89,143,.16)}
      .ra-auth-btn.primary:hover{background:#104a78;transform:translateY(-1px)}
      .ra-auth-btn:disabled{opacity:.55;cursor:wait;transform:none}
      .ra-auth-overlay{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;padding:22px;background:rgba(9,23,41,.58);backdrop-filter:blur(7px);overflow-y:auto}
      .ra-auth-overlay[hidden]{display:none!important}
      .ra-auth-overlay.ra-auth-gate{z-index:3000;background:radial-gradient(ellipse at 13% 8%,rgba(55,132,192,.24),transparent 31%),radial-gradient(ellipse at 88% 85%,rgba(28,88,143,.12),transparent 34%),linear-gradient(135deg,#e8f1f9 0%,#f8fbfe 48%,#e6eff8 100%);backdrop-filter:blur(10px)}
      .ra-auth-dialog{position:relative;width:min(100%,476px);max-height:calc(100dvh - 36px);overflow-y:auto;padding:34px 36px 30px;background:linear-gradient(160deg,#fff 0%,#fff 70%,#f9fcff 100%);border:1px solid rgba(255,255,255,.96);border-radius:25px;box-shadow:0 30px 90px rgba(19,55,88,.20),0 5px 18px rgba(19,55,88,.07);color:#1c2737}
      .ra-auth-overlay.ra-auth-gate .ra-auth-dialog{width:min(100%,476px);padding:34px 36px 30px;border-radius:25px}
      .ra-auth-overlay.ra-auth-gate .ra-auth-close{display:none!important}
      .ra-auth-brand{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 20px;padding:0}
      .ra-auth-logo{display:block;width:178px;max-width:65%;height:auto;max-height:61px;object-fit:contain;object-position:left center}
      .ra-auth-brand-label{display:inline-flex;align-items:center;gap:7px;padding:7px 10px;border-radius:8px;background:#edf5fc;color:#36739f;font:800 9px 'Manrope',sans-serif;letter-spacing:1.3px;white-space:nowrap}
      .ra-auth-brand-label:before{content:'';width:6px;height:6px;border-radius:50%;background:#2877ad;box-shadow:0 0 0 3px rgba(40,119,173,.12)}
      .ra-auth-dialog h2{font:800 27px 'Manrope',sans-serif;letter-spacing:-.8px;line-height:1.2;margin:0 0 8px;color:#17283b}
      .ra-auth-subtitle{font-size:12px;color:#738295;line-height:1.7;margin:0 0 23px;max-width:390px}
      .ra-auth-field{display:grid;gap:8px;margin:14px 0}
      .ra-auth-field[hidden]{display:none!important}
      .ra-auth-field label{font-size:11px;font-weight:800;color:#42546a}
      .ra-auth-field input{display:block;box-sizing:border-box;width:100%;height:48px;border:1px solid #d9e3ee;border-radius:11px;padding:0 14px;outline:none;font:13px 'DM Sans',sans-serif;color:#1c2737;background:#f7faff;transition:border-color .18s,box-shadow .18s,background .18s}
      .ra-auth-field input::placeholder{color:#9aa9b8}
      .ra-auth-field input:focus{border-color:#4389bd;box-shadow:0 0 0 4px rgba(57,132,189,.11);background:#fff}
      .ra-auth-input-wrap{position:relative;display:block}
      .ra-auth-input-wrap input{padding-right:52px}
      .ra-auth-eye{position:absolute;right:7px;top:50%;transform:translateY(-50%);display:grid;place-items:center;width:36px;height:36px;padding:0;border:0;border-radius:8px;background:transparent;color:#718197;cursor:pointer;transition:background .18s,color .18s}
      .ra-auth-eye:hover{background:#eaf2f9;color:#185b8c}
      .ra-auth-eye svg{width:19px;height:19px;display:block;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
      .ra-auth-forgot-row{display:flex;justify-content:flex-end;margin:-4px 0 5px}
      .ra-auth-forgot{border:0;background:none;padding:4px 0;color:#17639e;font:700 11px 'DM Sans',sans-serif;cursor:pointer}
      .ra-auth-forgot:hover{text-decoration:underline}
      .ra-auth-submit{width:100%;height:48px;margin-top:9px;font-size:12px}
      .ra-auth-message{min-height:18px;margin:12px 0 0;font-size:11px;line-height:1.6;color:#52667d}
      .ra-auth-message.error{color:#b42332}
      .ra-auth-toggle{display:block;margin:18px auto 0;border:0;background:none;color:#17639e;font:800 11px 'DM Sans',sans-serif;cursor:pointer}
      .ra-auth-toggle:hover{text-decoration:underline}
      .ra-auth-note{display:flex;align-items:flex-start;gap:9px;padding:12px 13px;margin-top:19px;background:#f1f6fa;border:1px solid #e8eff5;border-radius:11px;color:#687a8d;font-size:10px;line-height:1.65}
      .ra-auth-note:before{content:'✓';flex:0 0 18px;display:grid;place-items:center;width:18px;height:18px;border-radius:50%;background:#e0f2eb;color:#218264;font-size:11px;font-weight:900}
      .ra-auth-required .app-shell{display:none!important}
      @media(max-width:620px){.ra-auth-user{display:none}.ra-auth-btn{padding:9px 11px;font-size:10px}.ra-auth-overlay,.ra-auth-overlay.ra-auth-gate{padding:14px}.ra-auth-dialog,.ra-auth-overlay.ra-auth-gate .ra-auth-dialog{width:min(100%,440px);max-height:calc(100dvh - 28px);padding:27px 22px 23px;border-radius:20px}.ra-auth-logo{width:156px;max-height:54px}.ra-auth-brand{margin-bottom:18px}.ra-auth-dialog h2{font-size:24px}.ra-auth-subtitle{font-size:11px;margin-bottom:19px}}
      @media(max-width:370px){.ra-auth-dialog,.ra-auth-overlay.ra-auth-gate .ra-auth-dialog{padding:23px 17px 20px}.ra-auth-brand-label{font-size:8px;letter-spacing:.8px;padding:6px 8px}.ra-auth-logo{width:138px}}
    `;
    document.head.appendChild(style);
  }

  function eyeSvg(visible) {
    return visible
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.8"/><path d="m4 4 16 16"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.8"/></svg>';
  }

  function bindPasswordToggle(buttonId, inputId) {
    const button = $('#' + buttonId);
    const input = $('#' + inputId);
    if (!button || !input || button.dataset.bound === '1') return;
    button.dataset.bound = '1';
    button.innerHTML = eyeSvg(false);
    button.addEventListener('click', () => {
      const visible = input.type === 'password';
      input.type = visible ? 'text' : 'password';
      button.innerHTML = eyeSvg(visible);
      button.setAttribute('aria-label', visible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
      button.setAttribute('title', visible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
    });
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
          <div class="ra-auth-brand">
            <img class="ra-auth-logo" src="assets/logo-ruangasn.webp" alt="Logo RuangASN">
            <span class="ra-auth-brand-label">AKUN PENGGUNA</span>
          </div>
          <h2 id="raAuthTitle">Selamat datang kembali</h2>
          <p class="ra-auth-subtitle" id="raAuthSubtitle">Masuk untuk membuka materi, latihan, tryout, serta menyimpan riwayat belajarmu.</p>
          <form id="raAuthForm" autocomplete="on">
            <div class="ra-auth-field" id="raAuthEmailField">
              <label for="raAuthEmail">Email</label>
              <input id="raAuthEmail" type="email" autocomplete="email" placeholder="nama@email.com" required>
            </div>
            <div class="ra-auth-field" id="raAuthPasswordField">
              <label for="raAuthPassword">Kata sandi</label>
              <div class="ra-auth-input-wrap">
                <input id="raAuthPassword" type="password" autocomplete="current-password" minlength="6" placeholder="Masukkan kata sandi" required>
                <button class="ra-auth-eye" type="button" id="raAuthTogglePassword" aria-label="Tampilkan kata sandi" title="Tampilkan kata sandi"></button>
              </div>
            </div>
            <div class="ra-auth-field" id="raAuthConfirmPasswordField" hidden>
              <label for="raAuthConfirmPassword">Ulangi kata sandi baru</label>
              <div class="ra-auth-input-wrap">
                <input id="raAuthConfirmPassword" type="password" autocomplete="new-password" minlength="6" placeholder="Ulangi kata sandi baru">
                <button class="ra-auth-eye" type="button" id="raAuthToggleConfirmPassword" aria-label="Tampilkan kata sandi" title="Tampilkan kata sandi"></button>
              </div>
            </div>
            <div class="ra-auth-forgot-row" id="raAuthForgotRow">
              <button class="ra-auth-forgot" type="button" id="raAuthForgot">Lupa kata sandi?</button>
            </div>
            <button class="ra-auth-btn primary ra-auth-submit" id="raAuthSubmit" type="submit">Masuk ke akun</button>
          </form>
          <p class="ra-auth-message" id="raAuthMessage" role="status" aria-live="polite"></p>
          <button class="ra-auth-toggle" type="button" id="raAuthToggle">Belum punya akun? Daftar sekarang</button>
          <div class="ra-auth-note" id="raAuthNote">Masuk atau buat akun gratis untuk membuka seluruh fitur RuangASN. Riwayat tryout dan progres belajar akan disinkronkan ke akunmu.</div>
        </section>
      `;
      document.body.appendChild(overlay);
    }

    bindPasswordToggle('raAuthTogglePassword', 'raAuthPassword');
    bindPasswordToggle('raAuthToggleConfirmPassword', 'raAuthConfirmPassword');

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
      if (authMode === 'forgot') authMode = 'login';
      else if (authMode === 'login') authMode = 'register';
      else authMode = 'login';
      updateModalMode();
    });
    $('#raAuthForgot')?.addEventListener('click', () => {
      authMode = 'forgot';
      updateModalMode();
      $('#raAuthEmail')?.focus();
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
    const forgot = authMode === 'forgot';
    const recovery = authMode === 'recovery';
    const title = $('#raAuthTitle');
    const subtitle = $('#raAuthSubtitle');
    const submit = $('#raAuthSubmit');
    const toggle = $('#raAuthToggle');
    const emailField = $('#raAuthEmailField');
    const passwordField = $('#raAuthPasswordField');
    const confirmField = $('#raAuthConfirmPasswordField');
    const email = $('#raAuthEmail');
    const password = $('#raAuthPassword');
    const confirm = $('#raAuthConfirmPassword');
    const forgotRow = $('#raAuthForgotRow');
    const note = $('#raAuthNote');
    if (!title || !subtitle || !submit || !toggle || !password) return;

    title.textContent = recovery ? 'Buat kata sandi baru'
      : forgot ? 'Pulihkan akses akun'
      : register ? 'Buat akun RuangASN' : 'Selamat datang kembali';
    subtitle.textContent = recovery
      ? 'Buat kata sandi baru untuk melanjutkan menggunakan akun RuangASN.'
      : forgot ? 'Masukkan email yang terdaftar. Kami akan mengirim tautan untuk mengatur ulang kata sandi.'
      : register ? 'Daftar menggunakan email agar progres belajar tersimpan dan dapat dibuka dari perangkat lain.'
      : 'Masuk untuk membuka materi, latihan, tryout, serta menyimpan riwayat belajarmu.';
    submit.textContent = recovery ? 'Simpan kata sandi baru'
      : forgot ? 'Kirim tautan pemulihan'
      : register ? 'Daftar akun' : 'Masuk ke akun';

    if (emailField) emailField.hidden = recovery;
    if (email) email.required = !recovery;
    if (passwordField) passwordField.hidden = forgot;
    password.required = !forgot;
    password.autocomplete = register || recovery ? 'new-password' : 'current-password';
    if (confirmField) confirmField.hidden = !recovery;
    if (confirm) confirm.required = recovery;
    if (forgotRow) forgotRow.hidden = authMode !== 'login';
    toggle.hidden = recovery;
    toggle.textContent = forgot ? 'Kembali ke masuk'
      : register ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar sekarang';
    if (note) {
      note.textContent = recovery
        ? 'Gunakan kata sandi yang kuat dan jangan membagikannya kepada siapa pun.'
        : forgot ? 'Tautan pemulihan hanya dapat digunakan oleh pemilik alamat email yang terdaftar.'
        : 'Akun gratis RuangASN menyimpan riwayat tryout dan progres belajarmu agar bisa diakses dari perangkat lain.';
    }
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
    if (/same password|different from the old password/i.test(message)) return 'Gunakan kata sandi yang berbeda dari kata sandi sebelumnya.';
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
    const confirmPassword = String($('#raAuthConfirmPassword')?.value || '');
    const submit = $('#raAuthSubmit');
    const modeAtSubmit = authMode;
    submit.disabled = true;
    submit.textContent = modeAtSubmit === 'register' ? 'Membuat akun…'
      : modeAtSubmit === 'forgot' ? 'Mengirim tautan…'
      : modeAtSubmit === 'recovery' ? 'Menyimpan kata sandi…' : 'Memeriksa akun…';
    setMessage('');

    try {
      if (modeAtSubmit === 'forgot') {
        if (!email) throw new Error('Masukkan alamat email yang terdaftar.');
        const redirectTo = `${window.location.origin}${window.location.pathname}`;
        const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo });
        if (error) throw error;
        setMessage('Jika email terdaftar, tautan pemulihan telah dikirim. Periksa kotak masuk dan folder spam.');
        return;
      }

      if (modeAtSubmit === 'recovery') {
        if (password.length < 6) throw new Error('Kata sandi minimal 6 karakter.');
        if (password !== confirmPassword) throw new Error('Konfirmasi kata sandi belum sama.');
        const { data, error } = await client.auth.updateUser({ password });
        if (error) throw error;
        currentUser = data?.user || currentUser;
        if (currentUser) {
          try { await restoreOrResetUserProgress(currentUser); }
          catch (syncError) {
            readyToSync = false;
            console.error('[RuangASN recovery sync]', syncError);
          }
          updateAccountUI();
        }
        authMode = 'login';
        setAccessRequired(false);
        closeModal();
        notify('Kata sandi berhasil diperbarui. Kamu dapat melanjutkan belajar.');
        return;
      }

      if (modeAtSubmit === 'register') {
        const { data, error } = await client.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}${window.location.pathname}` }
        });
        if (error) throw error;
        // Tandai ID akun yang benar-benar baru dibuat. Saat sesi tersedia sekarang
        // atau setelah verifikasi email, akun baru harus mulai dengan progres kosong.
        const genuinelyNewUser = data.user?.id &&
          (!Array.isArray(data.user.identities) || data.user.identities.length > 0);
        if (genuinelyNewUser) localStorage.setItem(PENDING_NEW_USER_KEY, data.user.id);
        if (data.session?.user) {
          currentUser = data.session.user;
          try {
            await hydrateUserProgress(currentUser, { freshAccount: true });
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
          await restoreOrResetUserProgress(currentUser);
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
      if (submit.isConnected) {
        submit.textContent = modeAtSubmit === 'register' ? 'Daftar akun'
          : modeAtSubmit === 'forgot' ? 'Kirim tautan pemulihan'
          : modeAtSubmit === 'recovery' ? 'Simpan kata sandi baru' : 'Masuk ke akun';
      }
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

  function userProgressKey(userId) {
    return `${USER_PROGRESS_PREFIX}${userId}`;
  }

  async function hydrateUserProgress(user, options = {}) {
    if (!client || !user?.id) return;
    readyToSync = false;

    const userId = String(user.id);
    const sharedRaw = localStorage.getItem(STORE_KEY) || '';
    const ownerId = localStorage.getItem(OWNER_KEY);
    const scopedKey = userProgressKey(userId);
    const scopedRaw = localStorage.getItem(scopedKey) || '';
    const pendingNewUserId = localStorage.getItem(PENDING_NEW_USER_KEY);
    const isFreshAccount = Boolean(options.freshAccount || pendingNewUserId === userId);

    // Simpan salinan data lama yang tidak boleh otomatis diwariskan akun lain.
    // Ini hanya cadangan lokal dan tidak pernah dibaca sebagai progres akun baru.
    if (ownerId && ownerId !== userId && sharedRaw) {
      const previousUserKey = userProgressKey(ownerId);
      if (!localStorage.getItem(previousUserKey)) localStorage.setItem(previousUserKey, sharedRaw);
    } else if (!ownerId && sharedRaw) {
      const legacyBackupKey = `${STORE_KEY}::unassigned-backup`;
      if (!localStorage.getItem(legacyBackupKey)) localStorage.setItem(legacyBackupKey, sharedRaw);
    }

    const { data, error } = await client
      .from(TABLE)
      .select('progress')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) throw error;

    const cloud = data?.progress && typeof data.progress === 'object' ? data.progress : null;

    // Data dari STORE_KEY hanya dipercaya bila penanda pemilik sama dengan user
    // saat ini. Data tanpa owner dianggap legacy/ambigu dan TIDAK otomatis diimpor.
    // Kunci per-user menjadi sumber lokal utama untuk pergantian akun di perangkat sama.
    let merged;
    if (isFreshAccount) {
      merged = emptyProgress();
    } else {
      const trustedLocalRaw = scopedRaw || (ownerId === userId ? sharedRaw : '');
      const local = trustedLocalRaw ? safeParse(trustedLocalRaw, emptyProgress()) : emptyProgress();
      merged = mergeProgress(local, cloud || emptyProgress(), false);
    }

    const mergedRaw = JSON.stringify(merged);
    currentUser = user;

    // Simpan snapshot terpisah untuk akun ini sebelum mengaktifkan sinkronisasi.
    localStorage.setItem(scopedKey, mergedRaw);
    localStorage.setItem(OWNER_KEY, userId);
    localStorage.setItem(STORE_KEY, mergedRaw);

    const { error: saveError } = await client.from(TABLE).upsert({
      user_id: userId,
      progress: merged,
      updated_at: new Date().toISOString()
    }, { onConflict: 'user_id' });
    if (saveError) throw saveError;

    if (pendingNewUserId === userId) localStorage.removeItem(PENDING_NEW_USER_KEY);
    readyToSync = true;
    updateAccountUI();
    if (sharedRaw !== mergedRaw) {
      window.dispatchEvent(new CustomEvent('ruangasn:progress-hydrated', { detail: merged }));
    }
  }

  // Alat pemulihan satu kali untuk akun yang terlanjur menerima riwayat akun lain.
  // Query string hanya mengosongkan baris milik user yang sedang login (RLS tetap berlaku).
  async function restoreOrResetUserProgress(user, options = {}) {
    const url = new URL(window.location.href);
    const resetRequested = url.searchParams.get('ra-reset-own-progress') === '1';

    if (resetRequested && user?.id) {
      const confirmed = window.confirm(
        `Kosongkan seluruh riwayat dan progres untuk akun ${user.email || 'ini'}?\n\n` +
        'Tindakan ini hanya menyentuh akun yang sedang login. Riwayat akun lama tidak akan dihapus.'
      );
      if (confirmed) {
        const blank = emptyProgress();
        const blankRaw = JSON.stringify(blank);
        const { error } = await client.from(TABLE).upsert({
          user_id: user.id,
          progress: blank,
          updated_at: new Date().toISOString()
        }, { onConflict: 'user_id' });
        if (error) throw error;

        currentUser = user;
        localStorage.setItem(userProgressKey(user.id), blankRaw);
        localStorage.setItem(OWNER_KEY, String(user.id));
        localStorage.setItem(STORE_KEY, blankRaw);
        if (localStorage.getItem(PENDING_NEW_USER_KEY) === String(user.id)) {
          localStorage.removeItem(PENDING_NEW_USER_KEY);
        }
        readyToSync = true;
        updateAccountUI();
        window.dispatchEvent(new CustomEvent('ruangasn:progress-hydrated', { detail: blank }));
        notify('Riwayat akun ini sudah dikosongkan. Data akun lain tetap aman.');
      } else {
        await hydrateUserProgress(user, options);
      }

      url.searchParams.delete('ra-reset-own-progress');
      window.history.replaceState({}, document.title, `${url.pathname}${url.search}${url.hash}`);
      return;
    }

    await hydrateUserProgress(user, options);
  }

  async function syncProgress() {
    if (!client || !currentUser || !readyToSync) return;
    // Pengaman terakhir: jangan pernah mengirim STORE_KEY bila pemilik lokal
    // tidak cocok dengan akun Supabase yang sedang aktif.
    if (localStorage.getItem(OWNER_KEY) !== String(currentUser.id)) {
      console.warn('[RuangASN] Sync dibatalkan: pemilik data lokal tidak cocok dengan akun aktif.');
      return;
    }
    if (syncBusy) { syncAgain = true; return; }
    syncBusy = true;
    try {
      const progress = readLocalProgress();
      localStorage.setItem(userProgressKey(currentUser.id), JSON.stringify(progress));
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
      if (this === window.localStorage && key === STORE_KEY && currentUser &&
          localStorage.getItem(OWNER_KEY) === String(currentUser.id)) scheduleSync();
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

    const hashParams = new URLSearchParams(String(window.location.hash || '').replace(/^#/, ''));
    const searchParams = new URLSearchParams(window.location.search || '');
    const recoveryFromUrl = hashParams.get('type') === 'recovery' || searchParams.get('type') === 'recovery';
    if (recoveryFromUrl) authMode = 'recovery';

    client = window.supabase.createClient(config.url, config.anonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
    installStorageWatcher();

    client.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        currentUser = session?.user || currentUser;
        authMode = 'recovery';
        setAccessRequired(true, 'Tautan pemulihan diterima. Silakan buat kata sandi baru.');
        openModal();
        updateModalMode();
        setMessage('Buat kata sandi baru, lalu konfirmasikan pada kolom berikutnya.');
        return;
      }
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

    const { data, error } = await client.auth.getSession();
    if (error) {
      console.error('[RuangASN auth]', error);
      openModal();
      setMessage('Tidak dapat memeriksa sesi akun. Periksa koneksi, lalu coba muat ulang halaman.', true);
      return;
    }

    if (data?.session?.user) {
      currentUser = data.session.user;
      if (authMode === 'recovery' || recoveryFromUrl) {
        authMode = 'recovery';
        openModal();
        setMessage('Buat kata sandi baru, lalu konfirmasikan pada kolom berikutnya.');
      } else {
        try {
          await restoreOrResetUserProgress(currentUser);
        } catch (syncError) {
          readyToSync = false;
          console.error('[RuangASN restore]', syncError);
          notify('Login berhasil, tetapi riwayat cloud gagal dimuat. Fitur tetap dapat digunakan; sinkronisasi perlu diperiksa.', true);
        }
        updateAccountUI();
        setAccessRequired(false);
      }
    } else {
      currentUser = null;
      readyToSync = false;
      updateAccountUI();
      openModal();
      setMessage('Masuk atau buat akun gratis untuk membuka seluruh halaman dan fitur RuangASN.');
    }
    updateAccountUI();
  }

  document.addEventListener('DOMContentLoaded', init, { once: true });
})();
