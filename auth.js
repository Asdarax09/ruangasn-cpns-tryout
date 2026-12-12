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
  const DIRTY_PROGRESS_PREFIX = `${STORE_KEY}::dirty::`;
  const IDLE_ACTIVITY_PREFIX = 'ruangasn_last_activity_v1::';
  const IDLE_TIMEOUT_MS = 15 * 60 * 1000;
  const IDLE_CHECK_INTERVAL_MS = 10 * 1000;
  const CLOUD_POLL_INTERVAL_MS = 15 * 1000;
  const TABLE = 'ruangasn_user_progress';
  const PROFILE_TABLE = 'ruangasn_profiles';
  const AVATAR_BUCKET = 'ruangasn-avatars';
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
  let idleCheckTimer = null;
  let cloudPollTimer = null;
  let lastCloudUpdatedAt = null;
  let applyingRemoteProgress = false;
  let sessionSignOutBusy = false;
  let lastActivityWrite = 0;
  let activityTrackingInstalled = false;
  let activeProfile = null;
  let pendingAvatarFile = null;
  let pendingAvatarPreviewUrl = null;
  let profileSaveBusy = false;
  let pendingProtectedPage = null;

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
      .ra-auth-overlay.ra-auth-checking .ra-auth-dialog{display:none!important}
      .ra-auth-overlay.ra-auth-checking::after{content:'Memeriksa sesi akun…';position:absolute;inset:0;display:grid;place-items:center;color:#24577d;font:800 13px 'DM Sans',sans-serif;letter-spacing:.2px;pointer-events:none}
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

  function addProfileStyles() {
    if ($('#ruangasn-profile-styles')) return;
    const style = document.createElement('style');
    style.id = 'ruangasn-profile-styles';
    style.textContent = `
      .ra-auth-controls{flex-wrap:wrap;justify-content:flex-end}
      .ra-profile-open{display:inline-flex;align-items:center;gap:7px}
      .ra-profile-nav-avatar{width:25px;height:25px;flex:0 0 25px;display:grid;place-items:center;overflow:hidden;border-radius:50%;background:#e8f2fb;color:#175b8d;font-size:11px;font-weight:900}
      .ra-profile-nav-avatar img{width:100%;height:100%;object-fit:cover}
      .ra-profile-overlay{position:fixed;inset:0;z-index:3500;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(10,27,46,.58);backdrop-filter:blur(8px);overflow-y:auto}
      .ra-profile-overlay[hidden]{display:none!important}
      .ra-profile-card{width:min(100%,620px);max-height:calc(100dvh - 32px);overflow:auto;background:#fff;border:1px solid #e2eaf2;border-radius:22px;box-shadow:0 28px 90px rgba(5,25,46,.25);padding:25px;color:#1d3046}
      .ra-profile-head{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;margin-bottom:20px}
      .ra-profile-kicker{font:800 9px 'Manrope',sans-serif;letter-spacing:1.8px;color:#2874a9;text-transform:uppercase;margin-bottom:7px}
      .ra-profile-head h2{font:800 23px/1.2 'Manrope',sans-serif;letter-spacing:-.5px;margin:0 0 6px;color:#172b42}
      .ra-profile-head p{font-size:11px;line-height:1.6;color:#75869a;margin:0}
      .ra-profile-close{width:36px;height:36px;flex:0 0 36px;border:0;border-radius:10px;background:#f0f4f8;color:#52657a;font-size:23px;cursor:pointer}
      .ra-profile-avatar-row{display:flex;align-items:center;gap:16px;padding:15px;background:#f4f8fc;border:1px solid #e7eef5;border-radius:15px;margin-bottom:18px}
      .ra-profile-avatar{width:82px;height:82px;flex:0 0 82px;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:linear-gradient(135deg,#e7f2fb,#d4e5f4);border:3px solid #fff;box-shadow:0 3px 12px rgba(20,64,99,.12);color:#1b5e90;font:800 25px 'Manrope',sans-serif}
      .ra-profile-avatar img{width:100%;height:100%;object-fit:cover}
      .ra-profile-avatar-copy{display:grid;gap:6px;min-width:0}
      .ra-profile-avatar-copy strong{font-size:12px;color:#233c57}
      .ra-profile-avatar-copy small{font-size:10px;line-height:1.55;color:#8090a2}
      .ra-profile-upload{display:inline-flex;align-items:center;justify-content:center;gap:6px;width:max-content;border:1px solid #cdddea;background:#fff;color:#195d8d;border-radius:9px;padding:8px 11px;font:800 10px 'DM Sans',sans-serif;cursor:pointer}
      .ra-profile-file{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}
      .ra-profile-fields{display:grid;grid-template-columns:1fr 1fr;gap:12px}
      .ra-profile-field{display:grid;gap:7px;margin:0 0 13px;min-width:0}
      .ra-profile-field.full{grid-column:1/-1}
      .ra-profile-field label{font-size:11px;font-weight:800;color:#40566d}
      .ra-profile-field input{width:100%;height:44px;box-sizing:border-box;border:1px solid #d9e3ec;border-radius:10px;padding:0 12px;background:#fbfdff;color:#1e3046;outline:none;font:12px 'DM Sans',sans-serif}
      .ra-profile-field input:focus{border-color:#4388b9;box-shadow:0 0 0 3px rgba(67,136,185,.12);background:#fff}
      .ra-profile-help{font-size:9px;line-height:1.55;color:#8493a3}
      .ra-profile-guide{margin:4px 0 15px;padding:13px 14px;border:1px solid #e2edf5;border-radius:12px;background:#f6faff;color:#62758a}
      .ra-profile-guide summary{cursor:pointer;color:#285a80;font-size:11px;font-weight:800}
      .ra-profile-guide ol{padding-left:18px;margin:10px 0 0;font-size:10px;line-height:1.75}
      .ra-profile-message{min-height:18px;margin:0 0 10px;font-size:10px;line-height:1.55;color:#277452}
      .ra-profile-message.error{color:#b42332}
      .ra-profile-actions{display:flex;justify-content:flex-end;gap:9px;flex-wrap:wrap}
      .ra-profile-save{min-height:42px;padding:0 18px;border:1px solid #15598f;border-radius:10px;background:#15598f;color:#fff;font:800 11px 'DM Sans',sans-serif;cursor:pointer}
      .ra-profile-save:disabled{opacity:.55;cursor:wait}
      .ra-profile-cancel{min-height:42px;padding:0 15px;border:1px solid #dce5ee;border-radius:10px;background:#fff;color:#53677d;font:700 11px 'DM Sans',sans-serif;cursor:pointer}
      @media(max-width:620px){.ra-profile-overlay{padding:10px}.ra-profile-card{max-height:calc(100dvh - 20px);padding:19px 16px;border-radius:18px}.ra-profile-head h2{font-size:21px}.ra-profile-fields{grid-template-columns:1fr}.ra-profile-field.full{grid-column:auto}.ra-profile-avatar{width:70px;height:70px;flex-basis:70px}.ra-profile-avatar-row{padding:12px;gap:12px}.ra-profile-open{padding:8px 9px}.ra-auth-user{display:none}}
    `;
    document.head.appendChild(style);
  }

  function buildUI() {
    addStyles();
    addProfileStyles();
    const topbarRight = $('.topbar-right');
    if (topbarRight && !$('#raAuthControls')) {
      const existingAvatar = $('.avatar', topbarRight);
      const controls = document.createElement('div');
      controls.className = 'ra-auth-controls';
      controls.id = 'raAuthControls';
      controls.innerHTML = `
        <span class="ra-auth-user" id="raAuthUserLabel" aria-live="polite">Mode tamu</span>
        <button class="ra-auth-btn ra-profile-open" type="button" id="raProfileOpen" hidden><span class="ra-profile-nav-avatar" id="raProfileNavAvatar">U</span><span>Profil</span></button>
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
            <div class="ra-auth-field" id="raAuthFullNameField" hidden>
              <label for="raAuthFullName">Nama lengkap (untuk sertifikat)</label>
              <input id="raAuthFullName" type="text" maxlength="100" autocomplete="name" placeholder="Nama sesuai identitas">
            </div>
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

    if (!$('#raProfileOverlay')) {
      const profileOverlay = document.createElement('div');
      profileOverlay.className = 'ra-profile-overlay';
      profileOverlay.id = 'raProfileOverlay';
      profileOverlay.hidden = true;
      profileOverlay.innerHTML = `
        <section class="ra-profile-card" role="dialog" aria-modal="true" aria-labelledby="raProfileTitle">
          <header class="ra-profile-head">
            <div><div class="ra-profile-kicker">RUANGASN · AKUN SAYA</div><h2 id="raProfileTitle">Profil pengguna</h2><p>Kelola identitas akun. Nama lengkap dan foto akan digunakan pada sertifikat simulasi.</p></div>
            <button class="ra-profile-close" type="button" id="raProfileClose" aria-label="Tutup profil">×</button>
          </header>
          <form id="raProfileForm">
            <div class="ra-profile-avatar-row">
              <div class="ra-profile-avatar" id="raProfileAvatarPreview">U</div>
              <div class="ra-profile-avatar-copy">
                <strong>Foto profil</strong>
                <small>Gunakan foto wajah yang jelas. Format JPG, PNG, atau WebP; maksimal 2 MB.</small>
                <label class="ra-profile-upload" for="raProfileAvatarFile">Pilih foto</label>
                <input class="ra-profile-file" id="raProfileAvatarFile" type="file" accept="image/jpeg,image/png,image/webp">
              </div>
            </div>
            <div class="ra-profile-fields">
              <div class="ra-profile-field full"><label for="raProfileFullName">Nama lengkap</label><input id="raProfileFullName" type="text" maxlength="100" autocomplete="name" placeholder="Nama yang akan dicetak pada sertifikat" required><small class="ra-profile-help">Gunakan nama lengkap sesuai identitas. Nama ini akan otomatis tampil pada sertifikat.</small></div>
              <div class="ra-profile-field full"><label for="raProfileUsername">Username</label><input id="raProfileUsername" type="text" maxlength="20" minlength="3" autocomplete="username" placeholder="contoh: asdar_2026" required><small class="ra-profile-help">3–20 karakter, huruf kecil, angka, dan garis bawah (_). Username akan tampil sebagai identitas kecil pada sertifikat.</small></div>
            </div>
            <details class="ra-profile-guide" open>
              <summary>Panduan mengatur profil</summary>
              <ol>
                <li>Klik <b>Pilih foto</b>, lalu pilih foto diri dari HP atau komputer.</li>
                <li>Isi <b>Nama lengkap</b>. Inilah nama utama yang dicetak pada sertifikat.</li>
                <li>Buat <b>Username</b> unik tanpa spasi. Contoh: <b>asn_muda2026</b>.</li>
                <li>Klik <b>Simpan perubahan</b>. Profil tersimpan pada akun dan dapat digunakan di perangkat lain.</li>
                <li>Untuk mengganti foto atau nama, buka menu <b>Profil</b> lagi dan simpan perubahan baru.</li>
              </ol>
            </details>
            <p class="ra-profile-message" id="raProfileMessage" role="status" aria-live="polite"></p>
            <div class="ra-profile-actions"><button class="ra-profile-cancel" type="button" id="raProfileCancel">Tutup</button><button class="ra-profile-save" type="submit" id="raProfileSave">Simpan perubahan</button></div>
          </form>
        </section>
      `;
      document.body.appendChild(profileOverlay);
    }

    document.addEventListener('click', event => {
      const trigger = event.target.closest('[data-ra-auth-action]');
      if (!trigger) return;
      event.preventDefault();
      pendingProtectedPage = trigger.dataset.raPage || 'home';
      authMode = trigger.dataset.raAuthAction === 'register' ? 'register' : 'login';
      openModal();
    });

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
    $('#raProfileOpen')?.addEventListener('click', openProfileModal);
    $('#raProfileClose')?.addEventListener('click', closeProfileModal);
    $('#raProfileCancel')?.addEventListener('click', closeProfileModal);
    $('#raProfileOverlay')?.addEventListener('click', event => {
      if (event.target === $('#raProfileOverlay')) closeProfileModal();
    });
    $('#raProfileForm')?.addEventListener('submit', saveProfileForm);
    $('#raProfileAvatarFile')?.addEventListener('change', handleAvatarSelection);
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeProfileModal();
    });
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

  function showPublicLanding() {
    document.body.classList.remove('ra-public-booting', 'ra-app-user', 'ra-auth-required', 'ra-auth-checking');
    document.body.classList.add('ra-public-guest');
    const overlay = $('#raAuthOverlay');
    if (overlay && authMode !== 'recovery') {
      overlay.hidden = true;
      overlay.classList.remove('ra-auth-gate', 'ra-auth-checking');
    }
  }

  function showPrivateApp() {
    document.body.classList.remove('ra-public-booting', 'ra-public-guest', 'ra-auth-required', 'ra-auth-checking');
    document.body.classList.add('ra-app-user');
    const overlay = $('#raAuthOverlay');
    if (overlay) {
      overlay.hidden = true;
      overlay.classList.remove('ra-auth-gate', 'ra-auth-checking');
    }
  }

  function continueToRequestedPage() {
    const page = pendingProtectedPage;
    pendingProtectedPage = null;
    if (!page || page === 'home') return;
    window.setTimeout(() => {
      const navButton = document.querySelector(`.nav-item[data-page="${page}"]`);
      if (navButton) navButton.click();
    }, 80);
  }

  function setAccessRequired(required, message = '') {
    if (required) {
      if (authMode === 'recovery') {
        document.body.classList.remove('ra-public-booting', 'ra-public-guest', 'ra-app-user', 'ra-auth-checking');
        document.body.classList.add('ra-auth-required');
        const overlay = $('#raAuthOverlay');
        if (overlay) {
          overlay.classList.add('ra-auth-gate');
          overlay.hidden = false;
        }
        const closeButton = $('#raAuthClose');
        if (closeButton) closeButton.hidden = true;
        if (message) setMessage(message);
      } else {
        showPublicLanding();
      }
    } else {
      showPrivateApp();
    }
  }

  function setAuthChecking(checking) {
    document.body.classList.toggle('ra-auth-checking', Boolean(checking));
    const overlay = $('#raAuthOverlay');
    if (overlay) overlay.classList.toggle('ra-auth-checking', Boolean(checking));
  }

  function updateModalMode() {
    const register = authMode === 'register';
    const forgot = authMode === 'forgot';
    const recovery = authMode === 'recovery';
    const title = $('#raAuthTitle');
    const subtitle = $('#raAuthSubtitle');
    const submit = $('#raAuthSubmit');
    const toggle = $('#raAuthToggle');
    const fullNameField = $('#raAuthFullNameField');
    const fullNameInput = $('#raAuthFullName');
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

    if (fullNameField) fullNameField.hidden = !register;
    if (fullNameInput) fullNameInput.required = register;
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
    const fullName = String($('#raAuthFullName')?.value || '').trim().replace(/\s+/g, ' ').slice(0, 100);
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
          try { await loadUserProfile(); } catch (profileError) { console.warn('[RuangASN profile]', profileError); }
          updateAccountUI();
          startSessionMonitors(true);
        }
        authMode = 'login';
        setAuthChecking(false);
        setAccessRequired(false);
        closeModal();
        continueToRequestedPage();
        notify('Kata sandi berhasil diperbarui. Kamu dapat melanjutkan belajar.');
        return;
      }

      if (modeAtSubmit === 'register') {
        if (fullName.length < 2) throw new Error('Masukkan nama lengkap minimal 2 karakter.');
        const { data, error } = await client.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName }, emailRedirectTo: `${window.location.origin}${window.location.pathname}` }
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
          try { await loadUserProfile(); } catch (profileError) { console.warn('[RuangASN profile]', profileError); }
          updateAccountUI();
          startSessionMonitors(true);
          setAuthChecking(false);
          setAccessRequired(false);
          closeModal();
          continueToRequestedPage();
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
        try { await loadUserProfile(); } catch (profileError) { console.warn('[RuangASN profile]', profileError); }
        updateAccountUI();
        startSessionMonitors(true);
        setAuthChecking(false);
        setAccessRequired(false);
        closeModal();
        continueToRequestedPage();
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

  function dirtyProgressKey(userId) {
    return `${DIRTY_PROGRESS_PREFIX}${userId}`;
  }

  function idleActivityKey(userId) {
    return `${IDLE_ACTIVITY_PREFIX}${userId}`;
  }

  async function hydrateUserProgress(user, options = {}) {
    if (!client || !user?.id) return;
    readyToSync = false;
    lastCloudUpdatedAt = null;

    const userId = String(user.id);
    const sharedRaw = localStorage.getItem(STORE_KEY) || '';
    const ownerId = localStorage.getItem(OWNER_KEY);
    const scopedKey = userProgressKey(userId);
    const scopedRaw = localStorage.getItem(scopedKey) || '';
    const pendingNewUserId = localStorage.getItem(PENDING_NEW_USER_KEY);
    const isFreshAccount = Boolean(options.freshAccount || pendingNewUserId === userId);
    const pendingLocalSync = Boolean(localStorage.getItem(dirtyProgressKey(userId)));

    // Simpan salinan data lama yang tidak boleh otomatis diwariskan akun lain.
    if (ownerId && ownerId !== userId && sharedRaw) {
      const previousUserKey = userProgressKey(ownerId);
      if (!localStorage.getItem(previousUserKey)) localStorage.setItem(previousUserKey, sharedRaw);
    } else if (!ownerId && sharedRaw) {
      const legacyBackupKey = `${STORE_KEY}::unassigned-backup`;
      if (!localStorage.getItem(legacyBackupKey)) localStorage.setItem(legacyBackupKey, sharedRaw);
    }

    const { data, error } = await client
      .from(TABLE)
      .select('progress,updated_at')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) throw error;

    const cloud = data?.progress && typeof data.progress === 'object' ? data.progress : null;
    let merged;

    if (isFreshAccount) {
      // Pendaftaran baru selalu dimulai dari kosong; tidak menggabungkan data lama.
      merged = emptyProgress();
    } else if (cloud && pendingLocalSync) {
      // Pertahankan perubahan lokal yang belum berhasil dikirim. Penanda dirty
      // dan snapshot per-user keduanya memakai user ID sebagai namespace.
      const trustedRaw = scopedRaw || (ownerId === userId ? sharedRaw : '');
      const local = trustedRaw ? safeParse(trustedRaw, emptyProgress()) : emptyProgress();
      // Snapshot dirty dibuat saat app lokal berubah. Untuk perubahan lokal yang
      // belum sempat tersinkron, gunakan snapshot tersebut sebagai intent terbaru
      // agar penghapusan riwayat tidak dibatalkan oleh merge yang bersifat union.
      merged = local;
    } else if (cloud) {
      // Cloud adalah sumber utama untuk sesi yang sudah tersinkron.
      // Ini mencegah riwayat lama yang tertinggal di browser menimpa data terbaru.
      merged = cloud;
    } else {
      // Migrasi lokal hanya boleh dari snapshot yang memang dimiliki user ini.
      const trustedRaw = scopedRaw || (ownerId === userId ? sharedRaw : '');
      merged = trustedRaw ? safeParse(trustedRaw, emptyProgress()) : emptyProgress();
    }

    const mergedRaw = JSON.stringify(merged);
    currentUser = user;
    applyingRemoteProgress = true;
    try {
      localStorage.setItem(scopedKey, mergedRaw);
      localStorage.setItem(OWNER_KEY, userId);
      localStorage.setItem(STORE_KEY, mergedRaw);
    } finally {
      applyingRemoteProgress = false;
    }

    const updatedAt = new Date().toISOString();
    const { error: saveError } = await client.from(TABLE).upsert({
      user_id: userId,
      progress: merged,
      updated_at: updatedAt
    }, { onConflict: 'user_id' });
    if (saveError) throw saveError;

    localStorage.removeItem(dirtyProgressKey(userId));
    if (pendingNewUserId === userId) localStorage.removeItem(PENDING_NEW_USER_KEY);
    lastCloudUpdatedAt = updatedAt;
    readyToSync = true;
    updateAccountUI();
    if (sharedRaw !== mergedRaw) {
      window.dispatchEvent(new CustomEvent('ruangasn:progress-hydrated', { detail: merged }));
    }
  }

  function applyCloudProgress(progress, updatedAt) {
    if (!currentUser || !progress || typeof progress !== 'object') return;
    const userId = String(currentUser.id);
    const remoteRaw = JSON.stringify(progress);
    const currentRaw = localStorage.getItem(STORE_KEY) || '';
    lastCloudUpdatedAt = updatedAt || lastCloudUpdatedAt;

    if (remoteRaw === currentRaw) return;
    applyingRemoteProgress = true;
    try {
      localStorage.setItem(userProgressKey(userId), remoteRaw);
      localStorage.setItem(OWNER_KEY, userId);
      localStorage.setItem(STORE_KEY, remoteRaw);
    } finally {
      applyingRemoteProgress = false;
    }
    window.dispatchEvent(new CustomEvent('ruangasn:progress-hydrated', { detail: progress }));
    notify('Riwayat akun diperbarui dari cloud.');
  }

  async function pullCloudProgress() {
    if (!client || !currentUser || syncBusy) return;
    const userId = String(currentUser.id);
    if (localStorage.getItem(OWNER_KEY) !== userId) return;
    if (localStorage.getItem(dirtyProgressKey(userId))) {
      if (readyToSync) scheduleSync();
      return;
    }

    try {
      const { data, error } = await client
        .from(TABLE)
        .select('progress,updated_at')
        .eq('user_id', userId)
        .maybeSingle();
      if (error) throw error;
      if (!data?.progress || typeof data.progress !== 'object') return;

      const remoteTimestamp = data.updated_at ? new Date(data.updated_at).getTime() : 0;
      const knownTimestamp = lastCloudUpdatedAt ? new Date(lastCloudUpdatedAt).getTime() : 0;
      const localRaw = localStorage.getItem(STORE_KEY) || '';
      const remoteRaw = JSON.stringify(data.progress);
      if (remoteRaw !== localRaw && (!knownTimestamp || remoteTimestamp >= knownTimestamp)) {
        applyCloudProgress(data.progress, data.updated_at);
      } else if (data.updated_at) {
        lastCloudUpdatedAt = data.updated_at;
      }
    } catch (error) {
      console.warn('[RuangASN cloud refresh]', error);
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
        applyingRemoteProgress = true;
        try {
          localStorage.setItem(userProgressKey(user.id), blankRaw);
          localStorage.setItem(OWNER_KEY, String(user.id));
          localStorage.setItem(STORE_KEY, blankRaw);
        } finally { applyingRemoteProgress = false; }
        localStorage.removeItem(dirtyProgressKey(user.id));
        lastCloudUpdatedAt = new Date().toISOString();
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
      const updatedAt = new Date().toISOString();
      const { error } = await client.from(TABLE).upsert({
        user_id: currentUser.id,
        progress,
        updated_at: updatedAt
      }, { onConflict: 'user_id' });
      if (error) throw error;
      localStorage.removeItem(dirtyProgressKey(currentUser.id));
      lastCloudUpdatedAt = updatedAt;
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
      if (this === window.localStorage && key === STORE_KEY && currentUser && readyToSync && !applyingRemoteProgress &&
          localStorage.getItem(OWNER_KEY) === String(currentUser.id)) {
        localStorage.setItem(dirtyProgressKey(currentUser.id), String(Date.now()));
        scheduleSync();
      }
    };
    window.addEventListener('storage', event => {
      if (event.key === STORE_KEY && currentUser && localStorage.getItem(OWNER_KEY) === String(currentUser.id)) {
        localStorage.setItem(dirtyProgressKey(currentUser.id), String(Date.now()));
        scheduleSync();
      }
    });
    window.addEventListener('beforeunload', () => {
      // Perubahan sudah ditandai dirty saat localStorage ditulis. Hindari
      // mengandalkan async network call pada beforeunload.
      if (currentUser && readyToSync) scheduleSync();
    });
  }

  function stopSessionMonitors() {
    if (idleCheckTimer) window.clearInterval(idleCheckTimer);
    if (cloudPollTimer) window.clearInterval(cloudPollTimer);
    idleCheckTimer = null;
    cloudPollTimer = null;
  }

  function markUserActivity() {
    if (!currentUser) return;
    const now = Date.now();
    if (now - lastActivityWrite < 1500) return;
    lastActivityWrite = now;
    try { localStorage.setItem(idleActivityKey(currentUser.id), String(now)); } catch {}
  }

  function checkIdleTimeout() {
    if (!currentUser || sessionSignOutBusy) return;
    const raw = localStorage.getItem(idleActivityKey(currentUser.id));
    const lastActivity = Number(raw || 0);
    if (!lastActivity) {
      markUserActivity();
      return;
    }
    if (Date.now() - lastActivity >= IDLE_TIMEOUT_MS) {
      expireIdleSession();
    }
  }

  async function finalizeSignOut(message) {
    const oldUserId = currentUser?.id ? String(currentUser.id) : null;
    currentUser = null;
    activeProfile = null;
    readyToSync = false;
    syncAgain = false;
    window.clearTimeout(saveTimer);
    stopSessionMonitors();
    if (oldUserId) localStorage.removeItem(idleActivityKey(oldUserId));
    lastActivityWrite = 0;
    // Hapus hanya pointer aktif. Snapshot per user dan cloud tetap dipertahankan.
    if (!oldUserId || localStorage.getItem(OWNER_KEY) === oldUserId) {
      localStorage.removeItem(STORE_KEY);
      localStorage.removeItem(OWNER_KEY);
    }
    updateAccountUI();
    setAuthChecking(false);
    setAccessRequired(true, message);
  }

  async function expireIdleSession() {
    if (!client || !currentUser || sessionSignOutBusy) return;
    sessionSignOutBusy = true;
    const userId = String(currentUser.id);
    try {
      await syncProgress();
      const { error } = await client.auth.signOut({ scope: 'local' });
      if (error) throw error;
      await finalizeSignOut('Sesi berakhir karena tidak ada aktivitas selama 15 menit. Silakan masuk kembali.');
      notify('Kamu otomatis keluar setelah 15 menit tidak aktif.');
    } catch (error) {
      console.error('[RuangASN idle logout]', error);
      // Jika signOut gagal karena koneksi, kunci UI tetap aktif setelah timeout.
      await finalizeSignOut('Sesi tidak aktif. Silakan masuk kembali untuk melanjutkan.');
    } finally {
      sessionSignOutBusy = false;
    }
  }

  function startSessionMonitors(isFreshLogin = false) {
    stopSessionMonitors();
    if (!currentUser) return;
    const activityKey = idleActivityKey(currentUser.id);
    const prior = Number(localStorage.getItem(activityKey) || 0);
    if (isFreshLogin || !prior) {
      lastActivityWrite = 0;
      markUserActivity();
    }
    idleCheckTimer = window.setInterval(checkIdleTimeout, IDLE_CHECK_INTERVAL_MS);
    cloudPollTimer = window.setInterval(pullCloudProgress, CLOUD_POLL_INTERVAL_MS);
    checkIdleTimeout();
  }

  function installActivityTracking() {
    if (activityTrackingInstalled) return;
    activityTrackingInstalled = true;
    const events = ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'wheel', 'scroll', 'click'];
    events.forEach(type => window.addEventListener(type, markUserActivity, { passive: true }));
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        checkIdleTimeout();
        pullCloudProgress();
      }
    });
    window.addEventListener('pageshow', () => {
      checkIdleTimeout();
      pullCloudProgress();
    });
    window.addEventListener('focus', () => {
      checkIdleTimeout();
      pullCloudProgress();
    });
    window.addEventListener('online', () => pullCloudProgress());
  }

  function suggestedUsername(userId) {
    return `asn${String(userId || '').replace(/[^a-z0-9]/gi, '').slice(0, 8).toLowerCase()}`;
  }

  function profileMessage(message, isError = false) {
    const el = $('#raProfileMessage');
    if (!el) return;
    el.textContent = message;
    el.classList.toggle('error', Boolean(isError));
  }

  function initialsForProfile(name) {
    const clean = String(name || '').trim();
    if (!clean) return 'U';
    return clean.split(/\s+/).slice(0, 2).map(part => part.charAt(0)).join('').toUpperCase();
  }

  async function signedAvatarUrl(path) {
    if (!client || !path) return '';
    const { data, error } = await client.storage.from(AVATAR_BUCKET).createSignedUrl(path, 3600);
    if (error) throw error;
    return data?.signedUrl || '';
  }

  async function loadUserProfile() {
    if (!client || !currentUser?.id) return null;
    const userId = String(currentUser.id);
    const { data, error } = await client.from(PROFILE_TABLE)
      .select('user_id, full_name, username, avatar_path, updated_at')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) throw error;
    if (!currentUser || String(currentUser.id) !== userId) return null;

    const meta = currentUser.user_metadata || {};
    const fullName = String(data?.full_name || meta.full_name || meta.name || '').trim();
    const username = String(data?.username || meta.username || suggestedUsername(userId)).trim().toLowerCase();
    const avatarPath = data?.avatar_path || null;
    let avatarUrl = '';
    if (avatarPath) {
      try { avatarUrl = await signedAvatarUrl(avatarPath); }
      catch (avatarError) { console.warn('[RuangASN avatar URL]', avatarError); }
    }
    if (!currentUser || String(currentUser.id) !== userId) return null;
    activeProfile = { user_id: userId, full_name: fullName, username, avatar_path: avatarPath, avatar_url: avatarUrl };
    updateAccountUI();
    window.dispatchEvent(new CustomEvent('ruangasn:profile-updated', { detail: { ...activeProfile } }));
    return activeProfile;
  }

  function setProfileAvatarPreview(url, fallbackName = '') {
    const target = $('#raProfileAvatarPreview');
    if (!target) return;
    target.replaceChildren();
    if (url) {
      const image = document.createElement('img');
      image.src = url;
      image.alt = 'Foto profil';
      target.appendChild(image);
    } else {
      target.textContent = initialsForProfile(fallbackName || activeProfile?.full_name || currentUser?.email);
    }
  }

  async function openProfileModal() {
    if (!currentUser) return;
    const overlay = $('#raProfileOverlay');
    if (!overlay) return;
    overlay.hidden = false;
    profileMessage('Memuat profil akun…');
    const saveButton = $('#raProfileSave');
    if (saveButton) saveButton.disabled = true;
    try {
      await loadUserProfile();
      const profile = activeProfile || {};
      $('#raProfileFullName').value = profile.full_name || '';
      $('#raProfileUsername').value = profile.username || suggestedUsername(currentUser.id);
      setProfileAvatarPreview(profile.avatar_url || '', profile.full_name || currentUser.email);
      profileMessage('Profil tersinkron dengan akunmu.');
    } catch (error) {
      console.error('[RuangASN profile load]', error);
      const meta = currentUser.user_metadata || {};
      $('#raProfileFullName').value = String(meta.full_name || meta.name || '');
      $('#raProfileUsername').value = String(meta.username || suggestedUsername(currentUser.id));
      setProfileAvatarPreview('', meta.full_name || currentUser.email);
      profileMessage('Profil cloud belum dapat dimuat. Jalankan SQL pengaturan profil di Supabase, lalu coba lagi.', true);
    } finally {
      if (saveButton) saveButton.disabled = false;
    }
    pendingAvatarFile = null;
    if (pendingAvatarPreviewUrl) URL.revokeObjectURL(pendingAvatarPreviewUrl);
    pendingAvatarPreviewUrl = null;
    $('#raProfileAvatarFile').value = '';
    $('#raProfileFullName')?.focus();
  }

  function closeProfileModal() {
    const overlay = $('#raProfileOverlay');
    if (overlay) overlay.hidden = true;
    if (pendingAvatarPreviewUrl) URL.revokeObjectURL(pendingAvatarPreviewUrl);
    pendingAvatarPreviewUrl = null;
    pendingAvatarFile = null;
  }

  function handleAvatarSelection(event) {
    const file = event.target?.files?.[0];
    if (!file) return;
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      profileMessage('Format foto harus JPG, PNG, atau WebP.', true);
      event.target.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      profileMessage('Ukuran foto maksimal 2 MB. Pilih foto yang lebih kecil.', true);
      event.target.value = '';
      return;
    }
    pendingAvatarFile = file;
    if (pendingAvatarPreviewUrl) URL.revokeObjectURL(pendingAvatarPreviewUrl);
    pendingAvatarPreviewUrl = URL.createObjectURL(file);
    setProfileAvatarPreview(pendingAvatarPreviewUrl, $('#raProfileFullName')?.value);
    profileMessage('Foto dipilih. Klik Simpan perubahan untuk mengunggahnya.');
  }

  async function persistProfile({ fullName, username, avatarPath }) {
    if (!client || !currentUser?.id) throw new Error('Silakan masuk kembali untuk mengubah profil.');
    const userId = String(currentUser.id);
    const payload = {
      user_id: userId,
      full_name: fullName,
      username,
      avatar_path: avatarPath || null,
      updated_at: new Date().toISOString()
    };
    const { data, error } = await client.from(PROFILE_TABLE)
      .upsert(payload, { onConflict: 'user_id' })
      .select('user_id, full_name, username, avatar_path, updated_at')
      .single();
    if (error) {
      if (error.code === '23505' || /duplicate key|unique constraint/i.test(error.message || '')) {
        throw new Error('Username tersebut sudah digunakan. Silakan pilih username lain.');
      }
      if (error.code === '42P01' || error.code === 'PGRST205' || /could not find the table|relation .* does not exist/i.test(error.message || '')) {
        throw new Error('Tabel profil belum tersedia. Jalankan file supabase-profile-setup.sql di SQL Editor Supabase.');
      }
      throw error;
    }

    // Metadata auth menjadi cadangan nama sederhana; tabel profil tetap sumber utama.
    const { data: authData, error: metadataError } = await client.auth.updateUser({
      data: { ...(currentUser.user_metadata || {}), full_name: fullName, username }
    });
    if (metadataError) console.warn('[RuangASN profile metadata]', metadataError);
    if (authData?.user) currentUser = authData.user;

    let avatarUrl = '';
    if (data.avatar_path) avatarUrl = await signedAvatarUrl(data.avatar_path);
    activeProfile = {
      user_id: userId,
      full_name: data.full_name,
      username: data.username,
      avatar_path: data.avatar_path || null,
      avatar_url: avatarUrl
    };
    updateAccountUI();
    window.dispatchEvent(new CustomEvent('ruangasn:profile-updated', { detail: { ...activeProfile } }));
    return activeProfile;
  }

  async function saveProfileForm(event) {
    event.preventDefault();
    if (profileSaveBusy) return;
    if (!currentUser || !client) {
      profileMessage('Sesi akun tidak ditemukan. Silakan login kembali.', true);
      return;
    }
    const fullName = String($('#raProfileFullName')?.value || '').trim().replace(/\s+/g, ' ').slice(0, 100);
    const username = String($('#raProfileUsername')?.value || '').trim().toLowerCase();
    if (fullName.length < 2) {
      profileMessage('Nama lengkap minimal 2 karakter.', true);
      $('#raProfileFullName')?.focus();
      return;
    }
    if (!/^[a-z0-9_]{3,20}$/.test(username)) {
      profileMessage('Username harus 3–20 karakter dan hanya boleh berisi huruf kecil, angka, atau garis bawah (_).', true);
      $('#raProfileUsername')?.focus();
      return;
    }

    profileSaveBusy = true;
    const saveButton = $('#raProfileSave');
    if (saveButton) { saveButton.disabled = true; saveButton.textContent = 'Menyimpan…'; }
    profileMessage('Menyimpan profil dan foto…');
    let uploadedPath = null;
    const oldAvatarPath = activeProfile?.avatar_path || null;
    try {
      let avatarPath = oldAvatarPath;
      if (pendingAvatarFile) {
        const extension = pendingAvatarFile.type === 'image/png' ? 'png' : pendingAvatarFile.type === 'image/webp' ? 'webp' : 'jpg';
        uploadedPath = `${currentUser.id}/avatar-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`;
        const { error: uploadError } = await client.storage.from(AVATAR_BUCKET).upload(uploadedPath, pendingAvatarFile, {
          cacheControl: '3600',
          upsert: false,
          contentType: pendingAvatarFile.type
        });
        if (uploadError) {
          if (/bucket not found|not found/i.test(uploadError.message || '')) {
            throw new Error('Penyimpanan foto belum disiapkan. Jalankan SQL supabase-profile-setup.sql terlebih dahulu.');
          }
          throw uploadError;
        }
        avatarPath = uploadedPath;
      }

      try {
        await persistProfile({ fullName, username, avatarPath });
      } catch (error) {
        if (uploadedPath) await client.storage.from(AVATAR_BUCKET).remove([uploadedPath]).catch(() => {});
        throw error;
      }

      if (uploadedPath && oldAvatarPath && oldAvatarPath !== uploadedPath) {
        const { error: removeError } = await client.storage.from(AVATAR_BUCKET).remove([oldAvatarPath]);
        if (removeError) console.warn('[RuangASN old avatar cleanup]', removeError);
      }
      pendingAvatarFile = null;
      if (pendingAvatarPreviewUrl) URL.revokeObjectURL(pendingAvatarPreviewUrl);
      pendingAvatarPreviewUrl = null;
      $('#raProfileAvatarFile').value = '';
      setProfileAvatarPreview(activeProfile.avatar_url, activeProfile.full_name);
      profileMessage('Profil berhasil diperbarui. Nama dan foto akan digunakan pada sertifikat.');
      notify('Profil RuangASN berhasil disimpan.');
    } catch (error) {
      console.error('[RuangASN profile save]', error);
      profileMessage(friendlyError(error), true);
    } finally {
      profileSaveBusy = false;
      if (saveButton) { saveButton.disabled = false; saveButton.textContent = 'Simpan perubahan'; }
    }
  }

  async function saveFullName(name) {
    const fullName = String(name || '').trim().replace(/\s+/g, ' ').slice(0, 100);
    if (fullName.length < 2) throw new Error('Nama lengkap minimal 2 karakter.');
    if (!currentUser || !client) throw new Error('Silakan login untuk menyimpan nama ke profil akun.');
    const username = activeProfile?.username || suggestedUsername(currentUser.id);
    const avatarPath = activeProfile?.avatar_path || null;
    const profile = await persistProfile({ fullName, username, avatarPath });
    return { savedLocally: false, savedToAccount: true, fullName: profile.full_name };
  }

  async function getProfileForCertificate() {
    if (!currentUser) return null;
    if (!activeProfile) await loadUserProfile();
    if (!activeProfile) return null;
    let avatarUrl = activeProfile.avatar_url || '';
    if (activeProfile.avatar_path) {
      try { avatarUrl = await signedAvatarUrl(activeProfile.avatar_path); }
      catch (error) { console.warn('[RuangASN certificate avatar]', error); }
    }
    activeProfile = { ...activeProfile, avatar_url: avatarUrl };
    return { ...activeProfile };
  }

  function updateAccountUI() {
    const button = $('#raAuthOpen');
    const label = $('#raAuthUserLabel');
    if (!button || !label) return;
    const profileButton = $('#raProfileOpen');
    const navAvatar = $('#raProfileNavAvatar');
    if (currentUser) {
      const displayName = activeProfile?.full_name || currentUser.user_metadata?.full_name || currentUser.email || 'Akun aktif';
      label.textContent = displayName;
      label.title = currentUser.email || 'Akun aktif';
      button.textContent = 'Keluar';
      button.classList.remove('primary');
      if (profileButton) profileButton.hidden = false;
      if (navAvatar) {
        navAvatar.replaceChildren();
        if (activeProfile?.avatar_url) {
          const image = document.createElement('img');
          image.src = activeProfile.avatar_url;
          image.alt = '';
          navAvatar.appendChild(image);
        } else navAvatar.textContent = initialsForProfile(displayName);
      }
    } else {
      label.textContent = 'Mode tamu';
      label.title = 'Riwayat hanya tersimpan di perangkat ini';
      button.textContent = 'Masuk';
      button.classList.add('primary');
      if (profileButton) profileButton.hidden = true;
      if (navAvatar) navAvatar.textContent = 'U';
    }
  }

  window.RUANGASN_AUTH = {
    getUser: () => currentUser,
    getProfile: () => activeProfile ? { ...activeProfile } : null,
    getFullName: () => String(activeProfile?.full_name || currentUser?.user_metadata?.full_name || currentUser?.user_metadata?.name || '').trim(),
    saveFullName,
    getProfileForCertificate,
    openProfile: openProfileModal
  };

  async function signOut() {
    if (!client || !currentUser || sessionSignOutBusy) return;
    const button = $('#raAuthOpen');
    if (button) button.disabled = true;
    sessionSignOutBusy = true;
    try {
      await syncProgress();
      const { error } = await client.auth.signOut({ scope: 'local' });
      if (error) throw error;
      await finalizeSignOut('Kamu sudah keluar. Masuk kembali atau buat akun untuk membuka seluruh fitur RuangASN.');
      notify('Berhasil keluar dari akun.');
    } catch (error) {
      notify(`Belum berhasil keluar: ${friendlyError(error)}`, true);
      if (button) button.disabled = false;
    } finally {
      sessionSignOutBusy = false;
    }
  }

  async function init() {
    buildUI();
    updateAccountUI();
    setAuthChecking(true);
    installActivityTracking();

    if (!configured) {
      console.warn('[RuangASN] Supabase belum dikonfigurasi. Isi supabase-config.js untuk mengaktifkan login.');
      setAuthChecking(false);
      showPublicLanding();
      setMessage('Layanan akun belum siap. Hubungi pengelola RuangASN.', true);
      $('#raAuthSubmit').disabled = true;
      $('#raAuthToggle').disabled = true;
      return;
    }
    if (!window.supabase?.createClient) {
      console.error('[RuangASN] Supabase JS belum termuat.');
      setAuthChecking(false);
      showPublicLanding();
      notify('Layanan akun gagal dimuat. Periksa koneksi internet, lalu muat ulang halaman.', true);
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
      // INITIAL_SESSION sengaja tidak mengubah gate. init() memakai hasil
      // getSession() sebagai satu-satunya keputusan awal agar refresh tidak
      // mengunci halaman secara prematur ketika Supabase sedang memulihkan sesi.
      if (event === 'INITIAL_SESSION') return;
      if (event === 'PASSWORD_RECOVERY') {
        currentUser = session?.user || currentUser;
        authMode = 'recovery';
        setAuthChecking(false);
        setAccessRequired(true, 'Tautan pemulihan diterima. Silakan buat kata sandi baru.');
        openModal();
        updateModalMode();
        setMessage('Buat kata sandi baru, lalu konfirmasikan pada kolom berikutnya.');
        return;
      }
      if (event === 'SIGNED_OUT') {
        if (!sessionSignOutBusy) {
          finalizeSignOut('Sesi akun berakhir. Masuk kembali untuk melanjutkan belajar.');
        }
        return;
      }
      if (session?.user) {
        currentUser = session.user;
        updateAccountUI();
        if (event === 'USER_UPDATED' || event === 'SIGNED_IN') {
          loadUserProfile().catch(profileError => console.warn('[RuangASN profile refresh]', profileError));
        }
      }
    });

    const { data, error } = await client.auth.getSession();
    if (error) {
      console.error('[RuangASN auth]', error);
      setAuthChecking(false);
      showPublicLanding();
      notify('Tidak dapat memeriksa sesi akun. Periksa koneksi, lalu muat ulang halaman.', true);
      return;
    }

    if (data?.session?.user) {
      currentUser = data.session.user;
      const priorActivity = Number(localStorage.getItem(idleActivityKey(currentUser.id)) || 0);
      if (priorActivity && Date.now() - priorActivity >= IDLE_TIMEOUT_MS && !(authMode === 'recovery' || recoveryFromUrl)) {
        setAuthChecking(false);
        await expireIdleSession();
      } else if (authMode === 'recovery' || recoveryFromUrl) {
        authMode = 'recovery';
        setAuthChecking(false);
        setAccessRequired(true, 'Tautan pemulihan diterima. Silakan buat kata sandi baru.');
        openModal();
        setMessage('Buat kata sandi baru, lalu konfirmasikan pada kolom berikutnya.');
      } else {
        try {
          await restoreOrResetUserProgress(currentUser);
        } catch (syncError) {
          readyToSync = false;
          console.error('[RuangASN restore]', syncError);
          notify('Login berhasil, tetapi sinkronisasi riwayat cloud gagal dimuat. Coba periksa koneksi internet.', true);
        }
        try { await loadUserProfile(); } catch (profileError) { console.warn('[RuangASN profile]', profileError); }
        updateAccountUI();
        setAuthChecking(false);
        setAccessRequired(false);
        startSessionMonitors(false);
      }
    } else {
      currentUser = null;
      readyToSync = false;
      stopSessionMonitors();
      updateAccountUI();
      setAuthChecking(false);
      showPublicLanding();
    }
    updateAccountUI();
  }

  document.addEventListener('DOMContentLoaded', init, { once: true });
})();
