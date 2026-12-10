
(() => {
  'use strict';
  const BANK = window.CPNS_BANK || [];

  // Bank soal TIU figural bergambar.
  // Visual dibuat menggunakan SVG sehingga tidak memerlukan file gambar tambahan.
  const FIG = (shape, props = {}) => ({ shape, ...props });
  const FIGURAL_QUESTIONS = [
    // MUDAH
    { level: 'Mudah', topic: 'Figural - Rotasi arah', sequence: [FIG('arrow',{rotation:0}),FIG('arrow',{rotation:90}),FIG('arrow',{rotation:180}),FIG('arrow',{rotation:270})], options: [FIG('arrow',{rotation:0}),FIG('arrow',{rotation:90}),FIG('arrow',{rotation:180}),FIG('arrow',{rotation:270})], answer: 0, explanation: 'Panah berputar 90 derajat searah jarum jam pada setiap langkah. Setelah menghadap kiri, panah kembali menghadap atas.' },
    { level: 'Mudah', topic: 'Figural - Jumlah sisi', sequence: [FIG('polygon',{sides:3}),FIG('polygon',{sides:4}),FIG('polygon',{sides:5}),FIG('polygon',{sides:6})], options: [FIG('polygon',{sides:8}),FIG('polygon',{sides:7}),FIG('polygon',{sides:5}),FIG('polygon',{sides:4})], answer: 1, explanation: 'Jumlah sisi bertambah satu: segitiga, segi empat, segi lima, segi enam. Berikutnya adalah segi tujuh.' },
    { level: 'Mudah', topic: 'Figural - Penambahan titik', sequence: [FIG('dots',{count:1}),FIG('dots',{count:2}),FIG('dots',{count:3}),FIG('dots',{count:4})], options: [FIG('dots',{count:6}),FIG('dots',{count:3}),FIG('dots',{count:5}),FIG('dots',{count:2})], answer: 2, explanation: 'Jumlah titik bertambah satu setiap tahap. Setelah empat titik, gambar berikutnya memiliki lima titik.' },
    { level: 'Mudah', topic: 'Figural - Arsiran bergantian', sequence: [FIG('circle',{filled:true}),FIG('circle',{filled:false}),FIG('circle',{filled:true}),FIG('circle',{filled:false})], options: [FIG('circle',{filled:false}),FIG('circle',{filled:true}),FIG('square',{filled:true}),FIG('triangle',{filled:true})], answer: 1, explanation: 'Bentuk tetap lingkaran, sedangkan isian bergantian penuh dan kosong. Karena gambar terakhir kosong, berikutnya lingkaran penuh.' },
    { level: 'Mudah', topic: 'Figural - Pola bentuk berulang', sequence: [FIG('circle'),FIG('square'),FIG('triangle'),FIG('circle'),FIG('square')], options: [FIG('square'),FIG('circle'),FIG('triangle'),FIG('diamond')], answer: 2, explanation: 'Urutan tiga bentuk berulang: lingkaran, persegi, segitiga. Setelah lingkaran dan persegi berikutnya adalah segitiga.' },
    { level: 'Mudah', topic: 'Figural - Perpindahan posisi', sequence: [FIG('frameMark',{position:'top'}),FIG('frameMark',{position:'right'}),FIG('frameMark',{position:'bottom'}),FIG('frameMark',{position:'left'})], options: [FIG('frameMark',{position:'right'}),FIG('frameMark',{position:'top'}),FIG('frameMark',{position:'bottom'}),FIG('frameMark',{position:'left'})], answer: 1, explanation: 'Titik bergerak searah jarum jam: atas, kanan, bawah, kiri, lalu kembali ke atas.' },
    { level: 'Mudah', topic: 'Figural - Pertambahan jumlah bentuk', sequence: [FIG('circle',{count:1}),FIG('circle',{count:2}),FIG('circle',{count:3}),FIG('circle',{count:4})], options: [FIG('circle',{count:4}),FIG('circle',{count:6}),FIG('circle',{count:5}),FIG('square',{count:5})], answer: 2, explanation: 'Jumlah lingkaran bertambah satu pada setiap tahap. Berikutnya terdapat lima lingkaran.' },
    { level: 'Mudah', topic: 'Figural - Perubahan ukuran', sequence: [FIG('square',{scale:1.25}),FIG('square',{scale:0.65}),FIG('square',{scale:1.25}),FIG('square',{scale:0.65})], options: [FIG('square',{scale:0.65}),FIG('square',{scale:1.25}),FIG('circle',{scale:1.25}),FIG('triangle',{scale:0.65})], answer: 1, explanation: 'Ukuran persegi bergantian besar dan kecil. Setelah persegi kecil, berikutnya persegi besar.' },
    { level: 'Mudah', topic: 'Figural - Rotasi segitiga', sequence: [FIG('triangle',{rotation:0}),FIG('triangle',{rotation:120}),FIG('triangle',{rotation:240}),FIG('triangle',{rotation:0})], options: [FIG('triangle',{rotation:240}),FIG('triangle',{rotation:120}),FIG('triangle',{rotation:0}),FIG('triangle',{rotation:180})], answer: 1, explanation: 'Segitiga berputar 120 derajat pada setiap langkah. Setelah kembali ke arah awal, putaran berikutnya 120 derajat.' },
    { level: 'Mudah', topic: 'Figural - Titik ganjil', sequence: [FIG('dots',{count:1}),FIG('dots',{count:3}),FIG('dots',{count:5}),FIG('dots',{count:7})], options: [FIG('dots',{count:8}),FIG('dots',{count:10}),FIG('dots',{count:6}),FIG('dots',{count:9})], answer: 3, explanation: 'Jumlah titik membentuk bilangan ganjil berurutan: 1, 3, 5, 7. Berikutnya 9 titik.' },

    // SEDANG
    { level: 'Sedang', topic: 'Figural - Rotasi berselang', sequence: [FIG('arrow',{rotation:0}),FIG('arrow',{rotation:180}),FIG('arrow',{rotation:90}),FIG('arrow',{rotation:270}),FIG('arrow',{rotation:180})], options: [FIG('arrow',{rotation:0}),FIG('arrow',{rotation:90}),FIG('arrow',{rotation:270}),FIG('arrow',{rotation:180})], answer: 1, explanation: 'Pola rotasi berselang adalah +180 derajat, lalu -90 derajat. Setelah 180 derajat, langkah berikutnya menjadi 90 derajat.' },
    { level: 'Sedang', topic: 'Figural - Pola jumlah sisi campuran', sequence: [FIG('polygon',{sides:3}),FIG('polygon',{sides:5}),FIG('polygon',{sides:4}),FIG('polygon',{sides:6}),FIG('polygon',{sides:5})], options: [FIG('polygon',{sides:6}),FIG('polygon',{sides:8}),FIG('polygon',{sides:7}),FIG('polygon',{sides:4})], answer: 2, explanation: 'Jumlah sisi membentuk dua deret berselang: posisi ganjil 3, 4, 5; posisi genap 5, 6. Suku berikutnya pada posisi genap adalah 7.' },
    { level: 'Sedang', topic: 'Figural - Pola jumlah berselang', sequence: [FIG('dots',{count:1}),FIG('dots',{count:2}),FIG('dots',{count:1}),FIG('dots',{count:3}),FIG('dots',{count:1})], options: [FIG('dots',{count:2}),FIG('dots',{count:5}),FIG('dots',{count:4}),FIG('dots',{count:1})], answer: 2, explanation: 'Posisi ganjil selalu satu titik. Posisi genap bertambah: dua, tiga, sehingga berikutnya empat titik.' },
    { level: 'Sedang', topic: 'Figural - Kombinasi rotasi dan isian', sequence: [FIG('triangle',{rotation:0,filled:true}),FIG('triangle',{rotation:90,filled:false}),FIG('triangle',{rotation:180,filled:true}),FIG('triangle',{rotation:270,filled:false})], options: [FIG('triangle',{rotation:0,filled:true}),FIG('triangle',{rotation:0,filled:false}),FIG('triangle',{rotation:90,filled:true}),FIG('triangle',{rotation:270,filled:true})], answer: 0, explanation: 'Arah berputar 90 derajat, sedangkan isian berganti penuh dan kosong. Setelah posisi 270 derajat dengan isian kosong, berikutnya posisi 0 derajat dengan isian penuh.' },
    { level: 'Sedang', topic: 'Figural - Perpindahan diagonal', sequence: [FIG('frameMark',{position:'top'}),FIG('frameMark',{position:'right'}),FIG('frameMark',{position:'bottom'}),FIG('frameMark',{position:'left'}),FIG('frameMark',{position:'top'})], options: [FIG('frameMark',{position:'bottom'}),FIG('frameMark',{position:'right'}),FIG('frameMark',{position:'left'}),FIG('frameMark',{position:'top'})], answer: 1, explanation: 'Titik bergerak satu sisi searah jarum jam secara berulang. Sesudah posisi atas, titik berpindah ke kanan.' },
    { level: 'Sedang', topic: 'Figural - Ukuran dan rotasi', sequence: [FIG('arrow',{rotation:0,scale:1.15}),FIG('arrow',{rotation:90,scale:0.7}),FIG('arrow',{rotation:180,scale:1.15}),FIG('arrow',{rotation:270,scale:0.7})], options: [FIG('arrow',{rotation:0,scale:1.15}),FIG('arrow',{rotation:90,scale:1.15}),FIG('arrow',{rotation:180,scale:0.7}),FIG('arrow',{rotation:270,scale:1.15})], answer: 0, explanation: 'Arah panah berputar 90 derajat dan ukuran berganti besar-kecil. Tahap berikutnya kembali ke arah atas dengan ukuran besar.' },
    { level: 'Sedang', topic: 'Figural - Matriks bentuk dan jumlah', matrix: [FIG('circle',{count:1}),FIG('square',{count:1}),FIG('triangle',{count:1}),FIG('circle',{count:2}),FIG('square',{count:2}),FIG('triangle',{count:2}),FIG('circle',{count:3}),FIG('square',{count:3}),null], options: [FIG('triangle',{count:2}),FIG('triangle',{count:3}),FIG('square',{count:3}),FIG('circle',{count:3})], answer: 1, explanation: 'Setiap baris mempertahankan urutan lingkaran, persegi, segitiga. Jumlah bentuk bertambah dari satu ke dua lalu tiga. Kotak terakhir adalah tiga segitiga.' },
    { level: 'Sedang', topic: 'Figural - Matriks rotasi', matrix: [FIG('arrow',{rotation:0}),FIG('arrow',{rotation:90}),FIG('arrow',{rotation:180}),FIG('arrow',{rotation:90}),FIG('arrow',{rotation:180}),FIG('arrow',{rotation:270}),FIG('arrow',{rotation:180}),FIG('arrow',{rotation:270}),null], options: [FIG('arrow',{rotation:0}),FIG('arrow',{rotation:90}),FIG('arrow',{rotation:180}),FIG('arrow',{rotation:270})], answer: 0, explanation: 'Pada setiap baris, panah berputar 90 derajat ke kanan. Baris ketiga menjadi 180, 270, lalu 0 derajat.' },
    { level: 'Sedang', topic: 'Figural - Matriks isian', matrix: [FIG('circle',{filled:true}),FIG('circle',{filled:false}),FIG('circle',{filled:true}),FIG('square',{filled:true}),FIG('square',{filled:false}),FIG('square',{filled:true}),FIG('triangle',{filled:true}),FIG('triangle',{filled:false}),null], options: [FIG('triangle',{filled:false}),FIG('circle',{filled:true}),FIG('triangle',{filled:true}),FIG('square',{filled:true})], answer: 2, explanation: 'Setiap baris memakai bentuk yang sama, sedangkan kolomnya berpola penuh, kosong, penuh. Kotak terakhir adalah segitiga penuh.' },
    { level: 'Sedang', topic: 'Figural - Matriks jumlah titik', matrix: [FIG('dots',{count:1}),FIG('dots',{count:2}),FIG('dots',{count:3}),FIG('dots',{count:2}),FIG('dots',{count:3}),FIG('dots',{count:4}),FIG('dots',{count:3}),FIG('dots',{count:4}),null], options: [FIG('dots',{count:4}),FIG('dots',{count:5}),FIG('dots',{count:6}),FIG('dots',{count:3})], answer: 1, explanation: 'Jumlah titik naik satu ke kanan dan satu ke bawah. Baris ketiga adalah tiga, empat, lima titik.' },

    // SULIT
    { level: 'Sulit', topic: 'Figural - Pola rotasi bertingkat', sequence: [FIG('arrow',{rotation:0}),FIG('arrow',{rotation:45}),FIG('arrow',{rotation:135}),FIG('arrow',{rotation:270})], options: [FIG('arrow',{rotation:0}),FIG('arrow',{rotation:45}),FIG('arrow',{rotation:315}),FIG('arrow',{rotation:90})], answer: 3, explanation: 'Besar rotasi bertambah 45, 90, lalu 135 derajat. Langkah berikutnya bertambah 180 derajat: 270 + 180 = 450, setara 90 derajat. Jadi jawaban yang tepat adalah pilihan D.' },
    { level: 'Sulit', topic: 'Figural - Matriks jumlah sisi', matrix: [FIG('polygon',{sides:3}),FIG('polygon',{sides:4}),FIG('polygon',{sides:5}),FIG('polygon',{sides:4}),FIG('polygon',{sides:5}),FIG('polygon',{sides:6}),FIG('polygon',{sides:5}),FIG('polygon',{sides:6}),null], options: [FIG('polygon',{sides:6}),FIG('polygon',{sides:7}),FIG('polygon',{sides:8}),FIG('polygon',{sides:5})], answer: 1, explanation: 'Pada setiap baris, jumlah sisi bertambah satu dari kiri ke kanan. Baris ketiga adalah segi lima, segi enam, dan segi tujuh.' },
    { level: 'Sulit', topic: 'Figural - Matriks gabungan bentuk', matrix: [FIG('circle',{count:1,filled:true}),FIG('square',{count:1,filled:false}),FIG('triangle',{count:1,filled:true}),FIG('circle',{count:2,filled:false}),FIG('square',{count:2,filled:true}),FIG('triangle',{count:2,filled:false}),FIG('circle',{count:3,filled:true}),FIG('square',{count:3,filled:false}),null], options: [FIG('triangle',{count:3,filled:false}),FIG('triangle',{count:3,filled:true}),FIG('square',{count:3,filled:true}),FIG('circle',{count:3,filled:false})], answer: 1, explanation: 'Kolom menentukan jenis bentuk: lingkaran, persegi, segitiga. Baris menentukan jumlah satu, dua, tiga. Isian berganti berdasarkan posisi; pada baris ketiga kolom ketiga bentuknya penuh.' },
    { level: 'Sulit', topic: 'Figural - Dua pola berselang', sequence: [FIG('arrow',{rotation:0}),FIG('dots',{count:2}),FIG('arrow',{rotation:180}),FIG('dots',{count:3}),FIG('arrow',{rotation:0}),FIG('dots',{count:4})], options: [FIG('arrow',{rotation:90}),FIG('dots',{count:5}),FIG('arrow',{rotation:180}),FIG('dots',{count:2})], answer: 2, explanation: 'Posisi ganjil adalah panah yang bergantian atas dan bawah: atas, bawah, atas, sehingga gambar ketujuh adalah panah bawah. Posisi genap berisi titik yang bertambah satu.' },
    { level: 'Sulit', topic: 'Figural - Transformasi ukuran dan sisi', sequence: [FIG('polygon',{sides:3,scale:0.7}),FIG('polygon',{sides:4,scale:1.1}),FIG('polygon',{sides:5,scale:0.7}),FIG('polygon',{sides:6,scale:1.1})], options: [FIG('polygon',{sides:7,scale:0.7}),FIG('polygon',{sides:7,scale:1.1}),FIG('polygon',{sides:6,scale:0.7}),FIG('polygon',{sides:8,scale:1.1})], answer: 0, explanation: 'Jumlah sisi bertambah satu setiap langkah, sementara ukuran bergantian kecil dan besar. Setelah segi enam besar, berikutnya segi tujuh kecil.' },
    { level: 'Sulit', topic: 'Figural - Matriks posisi titik', matrix: [FIG('frameMark',{position:'top'}),FIG('frameMark',{position:'right'}),FIG('frameMark',{position:'bottom'}),FIG('frameMark',{position:'right'}),FIG('frameMark',{position:'bottom'}),FIG('frameMark',{position:'left'}),FIG('frameMark',{position:'bottom'}),FIG('frameMark',{position:'left'}),null], options: [FIG('frameMark',{position:'top'}),FIG('frameMark',{position:'right'}),FIG('frameMark',{position:'bottom'}),FIG('frameMark',{position:'left'})], answer: 0, explanation: 'Arah titik pada matriks bergeser satu langkah searah jarum jam ketika bergerak ke kanan maupun ke bawah. Kotak terakhir kembali ke posisi atas.' },
    { level: 'Sulit', topic: 'Figural - Rotasi dan bentuk bergantian', sequence: [FIG('triangle',{rotation:0}),FIG('square',{rotation:90}),FIG('triangle',{rotation:180}),FIG('square',{rotation:270}),FIG('triangle',{rotation:0})], options: [FIG('square',{rotation:90}),FIG('square',{rotation:0}),FIG('triangle',{rotation:90}),FIG('circle',{rotation:90})], answer: 0, explanation: 'Bentuk bergantian segitiga dan persegi, sementara orientasi berputar 90 derajat setiap tahap. Setelah segitiga 0 derajat, berikutnya persegi 90 derajat.' },
    { level: 'Sulit', topic: 'Figural - Matriks pola berulang', matrix: [FIG('triangle',{rotation:0}),FIG('square',{rotation:0}),FIG('triangle',{rotation:90}),FIG('square',{rotation:90}),FIG('triangle',{rotation:180}),FIG('square',{rotation:180}),FIG('triangle',{rotation:270}),FIG('square',{rotation:270}),null], options: [FIG('triangle',{rotation:270}),FIG('square',{rotation:270}),FIG('triangle',{rotation:180}),FIG('square',{rotation:180})], answer: 0, explanation: 'Bentuk bergantian segitiga dan persegi pada setiap kolom, sementara orientasi bertambah 90 derajat ke bawah. Kotak terakhir adalah segitiga dengan orientasi 270 derajat.' },
    { level: 'Sulit', topic: 'Figural - Pola hitungan dan rotasi', sequence: [FIG('arrow',{rotation:0,count:1}),FIG('arrow',{rotation:90,count:2}),FIG('arrow',{rotation:180,count:3}),FIG('arrow',{rotation:270,count:4})], options: [FIG('arrow',{rotation:0,count:5}),FIG('arrow',{rotation:90,count:5}),FIG('arrow',{rotation:180,count:5}),FIG('arrow',{rotation:270,count:5})], answer: 0, explanation: 'Arah panah berputar 90 derajat dan jumlah panah bertambah satu. Tahap berikutnya berisi lima panah yang menghadap ke atas.' },
    { level: 'Sulit', topic: 'Figural - Matriks dua aturan', matrix: [FIG('circle',{count:1,scale:0.8}),FIG('circle',{count:2,scale:0.8}),FIG('circle',{count:3,scale:0.8}),FIG('square',{count:1,scale:0.8}),FIG('square',{count:2,scale:0.8}),FIG('square',{count:3,scale:0.8}),FIG('triangle',{count:1,scale:0.8}),FIG('triangle',{count:2,scale:0.8}),null], options: [FIG('triangle',{count:3,scale:0.8}),FIG('square',{count:3,scale:0.8}),FIG('triangle',{count:2,scale:0.8}),FIG('circle',{count:3,scale:0.8})], answer: 0, explanation: 'Jenis bentuk berubah per baris: lingkaran, persegi, segitiga. Jumlah bentuk bertambah per kolom: satu, dua, tiga. Kotak kosong berisi tiga segitiga.' }
  ];

  FIGURAL_QUESTIONS.forEach((item, index) => {
    const id = `TIU-FIG-${String(index + 1).padStart(3, '0')}`;
    if (!BANK.some(question => String(question.id) === id)) {
      BANK.push({
        id, category: 'TIU', level: item.level, type: 'mc', topic: item.topic,
        question: item.matrix ? 'Perhatikan matriks gambar berikut. Pilih gambar yang tepat untuk melengkapi kotak kosong.' : 'Perhatikan urutan gambar berikut. Pilih gambar yang tepat untuk melanjutkan pola.',
        choices: item.options.map((visual, optionIndex) => ({ text: `Pilihan ${String.fromCharCode(65 + optionIndex)}`, visual })),
        answer: item.answer, explanation: item.explanation, isFigural: true,
        variantGroup: id, figural: { sequence: item.sequence || null, matrix: item.matrix || null }
      });
    }
  });

  const STORE_KEY = 'ruangasn_cpns_2026_v1';
  const DURATION = 100 * 60;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const safeParse = (value, fallback) => { try { return value ? JSON.parse(value) : fallback; } catch { return fallback; } };
  const saved = safeParse(localStorage.getItem(STORE_KEY), {});
  let state = {
    page: 'home',
    material: 'TWK',
    practice: null,
    exam: saved.activeExam || null,
    lastResult: saved.lastResult || null,
    reviewOpen: false,
    history: Array.isArray(saved.history) ? saved.history : [],
    materialSeen: Array.isArray(saved.materialSeen) ? saved.materialSeen : [],
    practiceCount: Number(saved.practiceCount || 0),
    practiceCorrect: Number(saved.practiceCorrect || 0),
    usedQuestionIds: Array.isArray(saved.usedQuestionIds) ? saved.usedQuestionIds : [],
    examSessionsStarted: Number(saved.examSessionsStarted || 0),
    timerHandle: null,
    practiceTimerHandle: null,
    toastHandle: null
  };

  const MATERIALS = {
    TWK: {
      name: 'Tes Wawasan Kebangsaan', subtitle: 'Mengukur pemahaman nilai kebangsaan, konstitusi, dan wawasan bernegara.',
      objective: 'TWK menilai penguasaan dan kemampuan menerapkan nasionalisme, integritas, bela negara, pilar negara, serta bahasa negara dalam kehidupan bermasyarakat dan bernegara.',
      keypoints: [
        ['Pancasila', 'Ketuhanan Yang Maha Esa; Kemanusiaan yang adil dan beradab; Persatuan Indonesia; Kerakyatan yang dipimpin oleh hikmat kebijaksanaan dalam permusyawaratan/perwakilan; Keadilan sosial bagi seluruh rakyat Indonesia.'],
        ['Pembukaan UUD 1945', 'Alinea I: antikolonialisme dan hak kemerdekaan. Alinea II: perjuangan menuju negara merdeka, bersatu, berdaulat, adil, dan makmur. Alinea III: rahmat Tuhan dan keinginan luhur. Alinea IV: tujuan negara, bentuk republik berkedaulatan rakyat, dan dasar negara Pancasila.'],
        ['Tujuan negara', 'Melindungi segenap bangsa dan seluruh tumpah darah Indonesia; memajukan kesejahteraan umum; mencerdaskan kehidupan bangsa; ikut melaksanakan ketertiban dunia berdasarkan kemerdekaan, perdamaian abadi, dan keadilan sosial.'],
        ['Lembaga negara', 'MPR mengubah dan menetapkan UUD serta melantik Presiden/Wakil Presiden. DPR memegang kekuasaan membentuk undang-undang bersama Presiden. DPD mewakili kepentingan daerah pada bidang tertentu. Presiden menjalankan pemerintahan. MA dan MK menjalankan kekuasaan kehakiman sesuai kewenangannya. BPK memeriksa pengelolaan keuangan negara.'],
        ['Hak dan kewajiban', 'Pahami keseimbangan hak dan kewajiban, persamaan di hadapan hukum, hak memperoleh pendidikan, kebebasan beragama dan berpendapat sesuai aturan, serta kewajiban menaati hukum, membela negara, dan ikut dalam upaya pertahanan-keamanan.'],
        ['Sejarah kebangsaan', 'Pahami garis besar pergerakan nasional, kebangkitan organisasi modern, Sumpah Pemuda 1928, pembentukan BPUPKI dan PPKI, Proklamasi 17 Agustus 1945, pengesahan UUD 1945, serta perjalanan mempertahankan kemerdekaan.'],
        ['Wawasan kebangsaan', 'Nasionalisme yang sehat menghargai identitas daerah, menolak diskriminasi, menjaga persatuan, mendahulukan kepentingan umum, serta mampu menyaring informasi yang mengancam kohesi sosial.']
      ],
      topics: [
        ['Nasionalisme','Memahami identitas bangsa, cinta tanah air, kepentingan nasional, dan kontribusi warga negara dalam menjaga persatuan.'],
        ['Integritas','Kejujuran, konsistensi antara perkataan dan tindakan, tanggung jawab, antikorupsi, serta keberanian menolak penyimpangan.'],
        ['Bela Negara','Kesadaran berbangsa, taat hukum, menjaga kedaulatan, berkontribusi sesuai profesi, dan menjaga ketahanan ruang digital.'],
        ['Pilar Negara','Pancasila, UUD 1945, NKRI, dan Bhinneka Tunggal Ika beserta fungsi dan penerapannya.'],
        ['Sejarah Indonesia','Pergerakan nasional, Sumpah Pemuda, BPUPKI, PPKI, Proklamasi, pembentukan konstitusi, dan perjalanan kebangsaan.'],
        ['Sistem Ketatanegaraan','Lembaga negara, pembagian kekuasaan, kedaulatan rakyat, negara hukum, pemilu, serta hubungan pusat dan daerah.'],
        ['Bahasa Negara','Kedudukan Bahasa Indonesia sebagai bahasa negara dan sarana pemersatu di tengah keragaman bahasa daerah.']
      ],
      strategy: ['Baca kata kunci pada soal: “paling tepat”, “sesuai”, “kecuali”, atau “tidak termasuk”.','Identifikasi prinsip konstitusi atau nilai Pancasila yang sedang diuji.','Pilih jawaban yang menjaga kepentingan umum, kesetaraan, persatuan, dan hukum.','Untuk soal kasus, hindari tindakan diskriminatif, main hakim sendiri, atau penyalahgunaan kewenangan.','Bedakan bunyi pasal, fungsi lembaga, dan contoh penerapan nilai.'],
      reminder: 'Untuk soal konstitusi, pahami fungsi dan hubungan antarlembaga; jangan hanya menghafal nama lembaganya.'
    },
    TIU: {
      name: 'Tes Intelegensia Umum', subtitle: 'Mengukur kemampuan verbal, numerik, dan penalaran figural atau analitis.',
      objective: 'TIU mengukur kemampuan berpikir logis, memahami informasi, menyelesaikan persoalan kuantitatif, dan membaca pola. Kecepatan penting, tetapi ketelitian tetap menjadi kunci.',
      keypoints: [
        ['Verbal', 'Analogi mencari hubungan yang sama antara dua pasangan kata. Sinonim adalah persamaan makna, antonim adalah pertentangan makna. Pada pemahaman bacaan, simpulkan hanya hal yang didukung informasi.'],
        ['Silogisme', 'Semua A adalah B berarti kelompok A berada di dalam B. Sebagian A adalah B berarti ada anggota A yang B. Tidak ada A yang B berarti kedua kelompok tidak beririsan. Jangan membalik implikasi tanpa dasar.'],
        ['Deret', 'Uji selisih tetap, rasio tetap, selisih bertingkat, kuadrat/kubik, pola berselang-seling, atau operasi campuran. Untuk deret huruf, ubah huruf menjadi posisi alfabet.'],
        ['Persentase dan diskon', 'x% dari N = x/100 × N. Kenaikan x% dikalikan (1 + x/100). Diskon x% dikalikan (1 − x/100). Diskon bertingkat diterapkan berurutan, bukan dijumlahkan langsung.'],
        ['Rasio dan proporsi', 'Jika A:B = m:n dan total diketahui, jumlah bagian = m+n. Nilai satu bagian = total ÷ jumlah bagian. Pada perbandingan berbalik nilai, jumlah orang × waktu dapat tetap untuk beban kerja yang sama.'],
        ['Kecepatan dan pekerjaan', 'Kecepatan = jarak ÷ waktu. Jarak = kecepatan × waktu. Laju kerja bersama dijumlahkan sebagai pecahan pekerjaan per satuan waktu. Samakan satuan sebelum menghitung.'],
        ['Figural', 'Periksa serial gambar, analogi gambar, dan matriks. Amati arah, rotasi, pencerminan, jumlah bentuk, ukuran, posisi, arsiran, serta perubahan antarbaris dan antarkolom.']
      ],
      topics: [
        ['Kemampuan Verbal','Silogisme, penalaran induktif, penalaran analitis, sinonim, antonim, analogi kata, hubungan antarkonsep, dan penarikan kesimpulan tanpa menambah asumsi.'],
        ['Silogisme','Menentukan kesimpulan yang pasti benar dari premis. Perhatikan kata semua, sebagian, tidak ada, dan hanya jika.'],
        ['Penalaran Analitis','Menyusun urutan, posisi, jadwal, perbandingan, dan relasi beberapa objek berdasarkan petunjuk.'],
        ['Aritmetika Dasar','Operasi hitung, pecahan, persen, rasio, proporsi, rata-rata, untung-rugi, dan diskon bertingkat.'],
        ['Deret Angka dan Huruf','Mengenali pola selisih, rasio, operasi berselang-seling, bilangan kuadrat, dan urutan alfabet.'],
        ['Soal Cerita dan Kecepatan','Mengubah informasi menjadi model matematika: jarak-waktu, pekerjaan bersama, kapasitas, dan perbandingan.'],
        ['Figural','Serial gambar, analogi gambar, dan penalaran matriks; amati rotasi, pencerminan, jumlah bentuk, posisi, ukuran, dan hubungan antarunsur.']
      ],
      strategy: ['Kerjakan soal yang polanya cepat terlihat terlebih dahulu; tandai soal yang memerlukan hitungan panjang.','Pada deret, hitung selisih antarangka sebelum mencoba pola perkalian atau pola campuran.','Pada persen bertingkat, hitung dari nilai terbaru, bukan menjumlahkan persentasenya.','Pada silogisme, jangan menambahkan asumsi yang tidak tertulis dalam premis.','Untuk soal analitis, tulis urutan atau tabel kecil agar hubungan tidak tertukar.','Sisihkan waktu untuk memeriksa operasi hitung dan satuan.'],
      reminder: 'Jika satu soal menghabiskan terlalu banyak waktu, tandai lalu lanjutkan. Kembali setelah soal yang lebih mudah selesai.'
    },
    TKP: {
      name: 'Tes Karakteristik Pribadi', subtitle: 'Menilai respons kerja, orientasi pelayanan, profesionalisme, dan kemampuan beradaptasi.',
      objective: 'TKP berbentuk situasi kerja. Pilihan dinilai berdasarkan kualitas respons; dalam pola skor latihan ini setiap opsi memiliki bobot 1 sampai 5, sedangkan tidak menjawab bernilai 0.',
      keypoints: [
        ['Pelayanan publik', 'Berorientasi pada kebutuhan warga, sopan, responsif, jelas, tidak diskriminatif, menjaga standar, dan menindaklanjuti keluhan berdasarkan prosedur.'],
        ['Jejaring kerja', 'Aktif berkoordinasi, menghargai peran, berbagi informasi yang relevan, menyepakati PIC dan tenggat, serta mengelola konflik dengan fokus pada solusi.'],
        ['Sosial budaya', 'Menghormati perbedaan, menggunakan komunikasi inklusif, peka terhadap hambatan akses, menghindari stereotip, dan memberi akomodasi yang wajar.'],
        ['Teknologi informasi', 'Menggunakan aplikasi untuk meningkatkan produktivitas, menjaga kata sandi, membatasi akses data, memverifikasi tautan, dan melindungi informasi pribadi.'],
        ['Profesionalisme', 'Bekerja berdasarkan kompetensi dan SOP, disiplin, teliti, mengelola prioritas, berani mengakui kesalahan, dan memperbaiki proses secara terukur.'],
        ['Antiradikalisme', 'Menolak kekerasan, intoleransi, ajakan kebencian, dan diskriminasi; mengedepankan dialog aman serta melapor melalui kanal resmi bila terdapat ancaman.'],
        ['Pola respons unggul', 'Respons yang kuat umumnya proaktif, berorientasi solusi, etis, proporsional, sesuai kewenangan, menjaga keselamatan dan privasi, serta dapat dipertanggungjawabkan.']
      ],
      topics: [
        ['Pelayanan Publik','Ramah, responsif, solutif, adil, transparan, tidak diskriminatif, dan berorientasi pada kebutuhan masyarakat.'],
        ['Jejaring Kerja','Kolaborasi lintas unit, komunikasi efektif, berbagi informasi, koordinasi, dan penyelesaian konflik secara profesional.'],
        ['Sosial Budaya','Menghargai perbedaan, inklusif, empatik, mampu menyesuaikan komunikasi, serta menjaga harmoni sosial.'],
        ['Teknologi Informasi dan Komunikasi','Memanfaatkan teknologi secara produktif, menjaga keamanan informasi, melindungi data pribadi, dan adaptif terhadap sistem baru.'],
        ['Profesionalisme','Disiplin, kompeten, akuntabel, teliti, berintegritas, mengelola prioritas, serta terus meningkatkan kualitas kerja.'],
        ['Antiradikalisme','Menolak kekerasan dan kebencian, menjaga persatuan, bersikap toleran, serta melaporkan ancaman melalui jalur yang tepat.']
      ],
      strategy: ['Pahami masalah utama dan pihak yang terdampak sebelum memilih respons.','Utamakan tindakan proaktif, solutif, terukur, dan sesuai kewenangan atau SOP.','Pilih respons yang menjaga integritas, keamanan, kerahasiaan, dan kepentingan publik.','Hindari sikap pasif, emosional, diskriminatif, menyalahkan pihak lain, atau mengambil jalan pintas.','Respons terbaik biasanya menyelesaikan masalah sekaligus mencegah masalah serupa terulang.'],
      reminder: 'Jangan mencari jawaban yang sekadar terdengar baik. Pilih tindakan paling nyata, etis, proporsional, dan dapat dipertanggungjawabkan.'
    }
  };

  function persist() {
    const data = {
      activeExam: state.exam,
      lastResult: state.lastResult,
      history: state.history.slice(0, 30),
      materialSeen: state.materialSeen,
      practiceCount: state.practiceCount,
      practiceCorrect: state.practiceCorrect,
      usedQuestionIds: state.usedQuestionIds.slice(-1100),
      examSessionsStarted: state.examSessionsStarted
    };
    try { localStorage.setItem(STORE_KEY, JSON.stringify(data)); } catch { showToast('Penyimpanan perangkat penuh. Riwayat mungkin tidak tersimpan.'); }
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  }

  function ensureFiguralStyles() {
    if (document.getElementById('ruangasn-figural-styles')) return;
    const style = document.createElement('style');
    style.id = 'ruangasn-figural-styles';
    style.textContent = `
      .ra-figural-board{margin:14px 0 18px;padding:14px;border:1px solid #dce5ee;border-radius:14px;background:linear-gradient(145deg,#f8fbff,#f1f5fa);}
      .ra-figural-board-title{font-size:10px;font-weight:800;letter-spacing:.12em;color:#66809b;margin-bottom:10px;text-transform:uppercase;}
      .ra-figural-sequence{display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;}
      .ra-figural-tile{width:66px;height:64px;display:flex;align-items:center;justify-content:center;background:#fff;border:1px solid #d7e0e9;border-radius:9px;box-shadow:0 2px 5px rgba(25,45,65,.04);}
      .ra-figural-tile svg{width:100%;height:100%;}
      .ra-figural-arrow{font-size:18px;font-weight:700;color:#8b9bad;padding:0 1px;}
      .ra-figural-missing{font-size:27px;font-weight:800;color:#537da4;background:#e8f1fa;border:1px dashed #8eabc7;}
      .ra-figural-matrix{display:grid;grid-template-columns:repeat(3,minmax(0,66px));justify-content:center;gap:7px;}
      .ra-figural-matrix .ra-figural-tile{width:66px;height:64px;}
      .ra-figural-caption{font-size:10px;line-height:1.5;color:#718196;text-align:center;margin-top:10px;}
      .option-list.ra-figural-option-list{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;}
      .option-btn.ra-figural-option{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:5px;min-width:0;min-height:105px;padding:8px 5px;text-align:center;}
      .option-btn.ra-figural-option .option-key{align-self:flex-start;flex:0 0 auto;}
      .ra-figural-option-visual{display:flex;align-items:center;justify-content:center;width:100%;min-height:62px;}
      .ra-figural-option-visual svg{width:78px;height:64px;max-width:100%;}
      .ra-figural-review-options{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:10px 0;}
      .ra-figural-review-choice{display:flex;flex-direction:column;align-items:center;gap:4px;border:1px solid #dce5ee;border-radius:9px;padding:6px;background:#fff;font-size:10px;color:#536579;}
      .ra-figural-review-choice.selected{border:2px solid #4e85b5;background:#f1f7fc;}
      .ra-figural-review-choice.correct{box-shadow:inset 0 0 0 1px #31936f;}
      .ra-figural-review-choice svg{width:72px;height:60px;}
      @media(max-width:600px){.ra-figural-tile,.ra-figural-matrix .ra-figural-tile{width:55px;height:54px}.ra-figural-matrix{grid-template-columns:repeat(3,55px)}.option-list.ra-figural-option-list,.ra-figural-review-options{grid-template-columns:repeat(2,minmax(0,1fr))}.option-btn.ra-figural-option{min-height:94px}.ra-figural-option-visual svg{width:70px;height:58px}}
    `;
    document.head.appendChild(style);
  }

  function figuralPolygonPoints(sides, radius = 19) {
    const points = [];
    for (let i = 0; i < sides; i++) {
      const angle = (-90 + (360 / sides) * i) * Math.PI / 180;
      points.push(`${(Math.cos(angle) * radius).toFixed(1)},${(Math.sin(angle) * radius).toFixed(1)}`);
    }
    return points.join(' ');
  }

  function figuralBaseShape(shape, filled, sides = 5) {
    const fill = filled === false ? 'none' : '#2f465d';
    const common = `fill="${fill}" stroke="#2f465d" stroke-width="2.5" stroke-linejoin="round"`;
    if (shape === 'circle') return `<circle cx="0" cy="0" r="18" ${common}/>`;
    if (shape === 'polygon') return `<polygon points="${figuralPolygonPoints(Math.max(3,Math.min(12,Number(sides)||5)),21)}" ${common}/>`;
    if (shape === 'square') return `<rect x="-17" y="-17" width="34" height="34" rx="1" ${common}/>`;
    if (shape === 'triangle') return `<polygon points="0,-21 20,17 -20,17" ${common}/>`;
    if (shape === 'diamond') return `<polygon points="0,-23 18,0 0,23 -18,0" ${common}/>`;
    if (shape === 'pentagon') return `<polygon points="${figuralPolygonPoints(5,21)}" ${common}/>`;
    if (shape === 'hexagon') return `<polygon points="${figuralPolygonPoints(6,21)}" ${common}/>`;
    if (shape === 'heptagon') return `<polygon points="${figuralPolygonPoints(7,21)}" ${common}/>`;
    if (shape === 'star') return `<polygon points="${Array.from({length:10},(_,i)=>{const a=(-90+i*36)*Math.PI/180;const r=i%2?9:21;return `${(Math.cos(a)*r).toFixed(1)},${(Math.sin(a)*r).toFixed(1)}`;}).join(' ')}" ${common}/>`;
    if (shape === 'arrow') return `<path d="M0 -25 L10 -7 L4 -7 L4 23 L-4 23 L-4 -7 L-10 -7 Z" ${common}/>`;
    return `<circle cx="0" cy="0" r="18" ${common}/>`;
  }

  function renderFiguralSvg(item) {
    const figure = item || { shape: 'circle' };
    if (figure.shape === 'dots') {
      const count = Math.max(1, Math.min(9, Number(figure.count || 1)));
      const positions = {
        1:[[50,39]],2:[[34,39],[66,39]],3:[[50,20],[34,57],[66,57]],
        4:[[34,22],[66,22],[34,56],[66,56]],5:[[34,22],[66,22],[50,39],[34,56],[66,56]],
        6:[[30,21],[50,21],[70,21],[30,57],[50,57],[70,57]],
        7:[[30,20],[50,20],[70,20],[30,40],[50,40],[70,40],[50,60]],
        8:[[30,20],[50,20],[70,20],[30,40],[70,40],[30,60],[50,60],[70,60]],
        9:[[30,20],[50,20],[70,20],[30,40],[50,40],[70,40],[30,60],[50,60],[70,60]]
      }[count];
      return `<svg viewBox="0 0 100 80" role="img" aria-label="Pola ${count} titik">${positions.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5.5" fill="#2f465d"/>`).join('')}</svg>`;
    }
    if (figure.shape === 'frameMark') {
      const coords = {top:[50,17],right:[82,40],bottom:[50,63],left:[18,40]};
      const [x,y] = coords[figure.position] || coords.top;
      return `<svg viewBox="0 0 100 80" role="img" aria-label="Titik di posisi ${figure.position || 'atas'}"><rect x="19" y="9" width="62" height="62" rx="3" fill="none" stroke="#2f465d" stroke-width="3"/><circle cx="${x}" cy="${y}" r="7" fill="#e07a32" stroke="#2f465d" stroke-width="1.5"/></svg>`;
    }
    const count = Math.max(1, Math.min(6, Number(figure.count || 1)));
    const locations = {
      1:[[50,40]],2:[[35,40],[65,40]],3:[[50,23],[35,54],[65,54]],
      4:[[35,23],[65,23],[35,55],[65,55]],5:[[50,18],[30,34],[70,34],[38,59],[62,59]],
      6:[[30,22],[50,22],[70,22],[30,56],[50,56],[70,56]]
    }[count];
    const base = figuralBaseShape(figure.shape, figure.filled, figure.sides);
    const scale = Number(figure.scale || 1) * (count > 1 ? 0.48 : 1);
    const drawings = locations.map(([x,y])=>`<g transform="translate(${x} ${y}) rotate(${Number(figure.rotation || 0)}) scale(${scale})">${base}</g>`).join('');
    return `<svg viewBox="0 0 100 80" role="img" aria-label="Bentuk ${figure.shape}">${drawings}</svg>`;
  }

  function renderFiguralPrompt(question) {
    if (!question?.isFigural || !question.figural) return '';
    ensureFiguralStyles();
    if (Array.isArray(question.figural.matrix)) {
      const cells = question.figural.matrix.map(item => item
        ? `<div class="ra-figural-tile">${renderFiguralSvg(item)}</div>`
        : `<div class="ra-figural-tile ra-figural-missing">?</div>`).join('');
      return `<div class="ra-figural-board"><div class="ra-figural-board-title">Matriks gambar</div><div class="ra-figural-matrix">${cells}</div><div class="ra-figural-caption">Amati perubahan bentuk, jumlah, arah, dan isian pada baris serta kolom.</div></div>`;
    }
    const sequence = (question.figural.sequence || []).map((item, index) => `${index ? '<span class="ra-figural-arrow">→</span>' : ''}<div class="ra-figural-tile">${renderFiguralSvg(item)}</div>`).join('');
    return `<div class="ra-figural-board"><div class="ra-figural-board-title">Urutan gambar</div><div class="ra-figural-sequence">${sequence}<span class="ra-figural-arrow">→</span><div class="ra-figural-tile ra-figural-missing">?</div></div><div class="ra-figural-caption">Perhatikan pola perubahan dari satu gambar ke gambar berikutnya.</div></div>`;
  }

  function renderFiguralChoiceList(question, selectedIndex, reveal = false) {
    if (!question?.isFigural) return '';
    ensureFiguralStyles();
    return `<div class="ra-figural-review-options">${question.choices.map((choice, index) => {
      const classes = ['ra-figural-review-choice'];
      if (selectedIndex === index) classes.push('selected');
      if (reveal && index === question.answer) classes.push('correct');
      return `<div class="${classes.join(' ')}"><strong>${String.fromCharCode(65 + index)}</strong>${renderFiguralSvg(choice.visual)}</div>`;
    }).join('')}</div>`;
  }

  function renderChoiceMarkup(question, index, selectedIndex, answered = false) {
    const choice = question.choices[index];
    let className = 'option-btn';
    if (question.isFigural) className += ' ra-figural-option';
    if (answered && selectedIndex === index) className += ' selected';
    if (answered && question.type === 'mc' && index === question.answer) className += ' correct';
    if (answered && question.type === 'mc' && selectedIndex === index && selectedIndex !== question.answer) className += ' wrong';
    const content = question.isFigural
      ? `<span class="option-key">${String.fromCharCode(65 + index)}</span><span class="ra-figural-option-visual">${renderFiguralSvg(choice.visual)}</span>`
      : `<span class="option-key">${String.fromCharCode(65 + index)}</span><span>${escapeHtml(choice.text)}</span>`;
    return `<button class="${className}" data-${question.isFigural && question._practice ? 'practice-answer' : question._exam ? 'exam-answer' : 'choice-placeholder'}="${index}" ${answered ? 'disabled' : ''}>${content}</button>`;
  }

  function shuffle(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function showToast(message) {
    const toast = $('#toast'); toast.textContent = message; toast.classList.add('show');
    clearTimeout(state.toastHandle); state.toastHandle = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  function formatDate(dateValue) {
    return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(dateValue));
  }

  function setSidebarOpen(open) {
    const isOpen = Boolean(open);
    const sidebar = $('#sidebar');
    const menuButton = $('#mobileMenu');
    const backdrop = $('#sidebarBackdrop');
    sidebar?.classList.toggle('open', isOpen);
    document.body.classList.toggle('sidebar-open', isOpen);
    menuButton?.setAttribute('aria-expanded', String(isOpen));
    backdrop?.setAttribute('aria-hidden', String(!isOpen));
  }

  function closeSidebar() {
    setSidebarOpen(false);
  }

  function go(page) {
    if (!$('#page-' + page)) return;
    $$('.page').forEach(section => section.classList.toggle('active', section.id === 'page-' + page));
    $$('.nav-item').forEach(button => button.classList.toggle('active', button.dataset.page === page));
    state.page = page;
    const headings = { home: 'Beranda', materi: 'Materi SKD', latihan: 'Latihan Soal', tryout: 'Tryout SKD', riwayat: 'Riwayat Nilai', player: 'Ruang Ujian', result: 'Hasil Tryout' };
    $('#pageHeading').textContent = headings[page] || 'RuangASN';
    closeSidebar();
    if (page === 'home') updateDashboard();
    if (page === 'riwayat') renderHistory();
    if (page === 'tryout') renderExamPreview();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Modul pendalaman materi RuangASN.
  const MATERIAL_LESSONS = {
    TWK: [
      { title: 'Pancasila sebagai dasar negara dan ideologi', overview: 'Pancasila menjadi dasar penyelenggaraan negara sekaligus pedoman nilai dalam kehidupan bersama. Dalam soal, yang diuji bukan hanya hafalan bunyi sila, tetapi kemampuan mengenali nilai yang paling sesuai dengan suatu tindakan.', concepts: ['Sila pertama menekankan Ketuhanan, kebebasan menjalankan ibadah, dan sikap saling menghormati.', 'Sila kedua menekankan martabat manusia, persamaan, empati, dan penolakan perlakuan tidak adil.', 'Sila ketiga menekankan persatuan di tengah perbedaan serta kepentingan bangsa di atas kepentingan kelompok.', 'Sila keempat menekankan musyawarah, perwakilan, kebijaksanaan, dan penghormatan terhadap pendapat.', 'Sila kelima menekankan keadilan, kesempatan yang layak, keseimbangan hak, dan pemerataan kesejahteraan.'], example: 'Dalam rapat warga, dua kelompok berbeda pendapat. Ketua rapat memberi kesempatan bicara secara seimbang dan mengarahkan peserta mencari keputusan bersama. Perilaku ini paling dekat dengan sila keempat.', approach: 'Temukan inti tindakan pada kasus, lalu hubungkan dengan nilai sila. Jangan memilih jawaban hanya karena memuat kata “adil”, “persatuan”, atau “musyawarah” tanpa melihat konteks.' },
      { title: 'Pembukaan UUD Negara Republik Indonesia Tahun 1945', overview: 'Pembukaan UUD 1945 terdiri atas empat alinea yang memuat dasar filosofis kemerdekaan, cita-cita nasional, pengakuan terhadap rahmat Tuhan, dan tujuan negara.', concepts: ['Alinea pertama menyatakan bahwa kemerdekaan adalah hak segala bangsa dan penjajahan harus dihapuskan.', 'Alinea kedua menggambarkan perjuangan bangsa menuju negara yang merdeka, bersatu, berdaulat, adil, dan makmur.', 'Alinea ketiga menegaskan kemerdekaan atas berkat rahmat Tuhan Yang Maha Kuasa dan didorong keinginan luhur.', 'Alinea keempat memuat tujuan negara, bentuk negara republik yang berkedaulatan rakyat, serta dasar negara Pancasila.'], example: 'Pernyataan “ikut melaksanakan ketertiban dunia berdasarkan kemerdekaan, perdamaian abadi, dan keadilan sosial” merupakan bagian tujuan negara dalam alinea keempat.', approach: 'Petakan kata kunci setiap alinea. Soal sering menukar isi alinea kedua, ketiga, dan keempat; perhatikan apakah kalimat berbicara tentang perjuangan, rahmat Tuhan, atau tujuan negara.' },
      { title: 'Bentuk negara, kedaulatan, dan NKRI', overview: 'Indonesia adalah negara kesatuan berbentuk republik. Prinsip negara kesatuan berarti kedaulatan negara tidak terbagi menjadi negara-negara bagian yang berdiri sendiri.', concepts: ['Negara kesatuan memiliki satu konstitusi dan satu pemerintahan nasional.', 'Otonomi daerah memberi ruang bagi daerah mengatur urusan tertentu sesuai peraturan, tanpa mengubah bentuk negara kesatuan.', 'Kedaulatan rakyat dilaksanakan menurut ketentuan UUD dan mekanisme ketatanegaraan.', 'Keutuhan wilayah dan persatuan nasional merupakan tanggung jawab negara dan warga negara.'], example: 'Pemerintah daerah mengelola layanan publik sesuai kewenangannya, tetapi tidak dapat menyatakan diri sebagai negara berdaulat yang terpisah dari Indonesia.', approach: 'Bedakan desentralisasi atau otonomi daerah dari federalisme. Kewenangan daerah bukan berarti kedaulatan negara terpecah.' },
      { title: 'Bhinneka Tunggal Ika dan persatuan dalam keberagaman', overview: 'Semboyan Bhinneka Tunggal Ika menegaskan bahwa perbedaan suku, agama, bahasa, budaya, dan latar belakang dapat hidup dalam satu identitas kebangsaan.', concepts: ['Kesetaraan berarti setiap warga memperoleh penghormatan dan perlakuan yang adil.', 'Toleransi bukan berarti harus menyetujui semua pandangan, melainkan menghormati hak orang lain.', 'Persatuan dibangun melalui dialog, kerja sama, dan penolakan diskriminasi.', 'Kebijakan yang inklusif memperhatikan hambatan akses kelompok yang berbeda.'], example: 'Panitia kegiatan menyediakan informasi dalam format yang mudah dipahami oleh peserta dari latar bahasa dan kemampuan yang beragam.', approach: 'Pilih tindakan yang menghormati martabat semua pihak, mengurangi sekat, dan tetap menjaga aturan bersama. Hindari stereotip dan generalisasi terhadap kelompok.' },
      { title: 'Nasionalisme dan cinta tanah air', overview: 'Nasionalisme adalah kesadaran sebagai bagian dari bangsa yang mendorong kepedulian terhadap kepentingan bersama, bukan sikap merendahkan bangsa atau kelompok lain.', concepts: ['Mengutamakan kepentingan umum ketika kepentingan pribadi bertentangan dengan tugas publik.', 'Menghargai produk, budaya, bahasa, dan potensi bangsa secara kritis dan konstruktif.', 'Menjaga persatuan serta menyampaikan kritik melalui cara yang bertanggung jawab.', 'Berpartisipasi dalam pembangunan sesuai profesi, kemampuan, dan lingkungan.'], example: 'Seorang ASN menemukan informasi yang belum terverifikasi tentang kelompok tertentu. Ia memeriksa sumber resmi dan tidak ikut menyebarkan kabar yang berpotensi memecah persatuan.', approach: 'Nasionalisme yang tepat bersifat inklusif, taat hukum, dan berorientasi kontribusi. Hindari jawaban yang mengandung fanatisme sempit atau diskriminasi.' },
      { title: 'Integritas, kejujuran, dan antikorupsi', overview: 'Integritas adalah kesesuaian antara nilai, perkataan, dan tindakan. Dalam pelayanan publik, integritas tampak melalui kejujuran, objektivitas, tanggung jawab, serta penolakan terhadap penyalahgunaan jabatan.', concepts: ['Tidak menerima hadiah atau keuntungan yang dapat memengaruhi keputusan jabatan.', 'Mencatat dan melaporkan pekerjaan berdasarkan fakta, bukan memanipulasi hasil.', 'Mengungkap potensi konflik kepentingan dan mengikuti prosedur penanganannya.', 'Berani menolak perintah yang melanggar aturan melalui mekanisme yang tepat.'], example: 'Rekan meminta Anda mengubah tanggal dokumen agar terlihat memenuhi tenggat. Tindakan berintegritas adalah menolak perubahan yang tidak benar, menyimpan bukti, dan meminta arahan melalui jalur resmi.', approach: 'Utamakan fakta, aturan, dokumentasi, dan pelaporan yang proporsional. Jangan memilih jalan pintas demi menjaga hubungan atau mempercepat proses.' },
      { title: 'Bela negara dan tanggung jawab warga negara', overview: 'Bela negara merupakan sikap dan perilaku warga yang dilandasi kecintaan kepada NKRI dan kesadaran berbangsa. Pelaksanaannya tidak terbatas pada angkat senjata.', concepts: ['Memiliki kesadaran berbangsa dan bernegara.', 'Setia pada Pancasila sebagai ideologi negara.', 'Menghargai hukum serta bersedia berkontribusi sesuai peran.', 'Menjaga ketahanan sosial dan ruang digital, termasuk tidak menyebarkan disinformasi.'], example: 'Pegawai menjaga keamanan data layanan publik, melaporkan upaya penipuan digital, dan tetap memberikan pelayanan sesuai prosedur.', approach: 'Kenali bentuk bela negara dalam kehidupan sehari-hari: disiplin, taat hukum, menjaga persatuan, dan bekerja secara bertanggung jawab.' },
      { title: 'Sejarah pergerakan nasional', overview: 'Pergerakan nasional berkembang dari perlawanan yang bersifat lokal menuju perjuangan modern yang mengutamakan organisasi, pendidikan, persatuan, dan kesadaran kebangsaan.', concepts: ['Budi Utomo (1908) sering dipelajari sebagai tonggak kebangkitan organisasi modern.', 'Sarekat Islam memperluas gerakan sosial dan ekonomi masyarakat.', 'Perhimpunan Indonesia mengembangkan gagasan kemerdekaan di luar negeri.', 'Sumpah Pemuda 28 Oktober 1928 menegaskan satu tanah air, satu bangsa, dan satu bahasa persatuan.'], example: 'Pertanyaan tentang makna Sumpah Pemuda mengarah pada penguatan identitas bersama, bukan penghapusan keragaman budaya daerah.', approach: 'Buat garis waktu sederhana: organisasi, tokoh atau peristiwa, tahun, dan kontribusinya. Pahami makna peristiwa, bukan hanya menghafal tanggal.' },
      { title: 'BPUPKI, PPKI, dan proses kemerdekaan', overview: 'BPUPKI dan PPKI memiliki peran berbeda dalam proses persiapan kemerdekaan dan pembentukan dasar konstitusional negara.', concepts: ['BPUPKI membahas dasar negara dan rancangan konstitusi dalam masa persiapan kemerdekaan.', 'Panitia Sembilan merumuskan Piagam Jakarta sebagai salah satu dokumen penting dalam proses perumusan dasar negara.', 'PPKI mempersiapkan langkah konstitusional setelah Proklamasi.', 'Pada 18 Agustus 1945, PPKI mengesahkan UUD 1945 serta menetapkan Presiden dan Wakil Presiden pertama.'], example: 'Jika soal menanyakan lembaga yang mengesahkan UUD 1945 pada 18 Agustus 1945, jawabannya adalah PPKI.', approach: 'Bedakan tugas BPUPKI yang membahas dan merancang dengan PPKI yang mengambil keputusan persiapan setelah Proklamasi.' },
      { title: 'UUD 1945, konstitusi, dan perubahan UUD', overview: 'Konstitusi menjadi hukum dasar dalam penyelenggaraan negara. UUD 1945 mengatur bentuk negara, lembaga negara, hak warga negara, serta pembatasan kekuasaan.', concepts: ['Konstitusi menjadi dasar pembagian dan pembatasan kewenangan lembaga negara.', 'Perubahan UUD dilakukan melalui mekanisme yang ditentukan oleh UUD.', 'Prinsip negara hukum mengharuskan tindakan pemerintah memiliki dasar hukum.', 'Peraturan yang lebih rendah tidak boleh bertentangan dengan peraturan yang lebih tinggi.'], example: 'Keputusan pejabat yang membatasi hak warga harus memiliki dasar hukum dan dapat diuji sesuai mekanisme yang berlaku.', approach: 'Saat mengerjakan soal konstitusi, identifikasi apakah yang ditanyakan adalah isi norma, lembaga yang berwenang, atau prinsip negara hukum.' },
      { title: 'Lembaga negara dan pembagian kekuasaan', overview: 'Lembaga negara menjalankan fungsi yang berbeda agar kekuasaan tidak terpusat pada satu pihak. Hubungan antarlembaga mencakup pembagian tugas dan mekanisme saling mengawasi.', concepts: ['MPR berwenang mengubah dan menetapkan UUD serta melantik Presiden dan/atau Wakil Presiden sesuai ketentuan.', 'DPR memiliki fungsi legislasi, anggaran, dan pengawasan.', 'DPD membawa kepentingan daerah dalam bidang yang ditentukan UUD.', 'Presiden menjalankan kekuasaan pemerintahan.', 'MA dan MK memiliki kewenangan kehakiman yang berbeda; BPK memeriksa pengelolaan dan tanggung jawab keuangan negara.'], example: 'Pemeriksaan pengelolaan keuangan negara merupakan ranah BPK, sedangkan pengujian undang-undang terhadap UUD merupakan kewenangan MK.', approach: 'Buat tabel nama lembaga, fungsi utama, dan contoh kewenangan. Waspadai pilihan yang menukar fungsi MA, MK, DPR, DPD, dan BPK.' },
      { title: 'Hak asasi manusia, hak, dan kewajiban warga negara', overview: 'Hak asasi melekat pada manusia, sedangkan hak dan kewajiban warga negara diatur dalam konstitusi dan peraturan. Pelaksanaan hak harus menghormati hak orang lain serta batasan yang sah.', concepts: ['Persamaan di hadapan hukum menolak perlakuan sewenang-wenang.', 'Hak memperoleh pendidikan, bekerja, beragama, dan menyampaikan pendapat dilindungi sesuai ketentuan.', 'Kewajiban warga meliputi menaati hukum dan menghormati hak orang lain.', 'Pembatasan hak harus memiliki dasar hukum dan tujuan yang dapat dibenarkan.'], example: 'Kebebasan menyampaikan pendapat tidak membenarkan ancaman atau penyebaran fitnah terhadap orang lain.', approach: 'Periksa keseimbangan hak dan kewajiban. Hindari pilihan yang menganggap suatu hak dapat digunakan tanpa batas atau dihapus tanpa dasar hukum.' },
      { title: 'Demokrasi, pemilu, dan kedaulatan rakyat', overview: 'Demokrasi menempatkan rakyat sebagai pemegang kedaulatan yang pelaksanaannya diatur melalui konstitusi, pemilu, perwakilan, partisipasi, dan pengawasan publik.', concepts: ['Pemilu menjadi sarana memilih wakil dan pemimpin sesuai ketentuan.', 'Partisipasi politik dapat dilakukan melalui pemilu, diskusi publik, pengawasan, dan penyampaian aspirasi.', 'Demokrasi membutuhkan kebebasan, kesetaraan, aturan, dan penghormatan terhadap hasil proses yang sah.', 'Mayoritas tetap wajib menghormati hak kelompok minoritas.'], example: 'Warga yang berbeda pilihan tetap menghormati hasil pemilihan yang ditetapkan melalui proses resmi dan menggunakan mekanisme hukum jika ada keberatan.', approach: 'Pilih jawaban yang mendukung partisipasi damai, transparansi, akuntabilitas, dan aturan; bukan tekanan, politik uang, atau kekerasan.' },
      { title: 'Bahasa Indonesia sebagai bahasa negara dan pemersatu', overview: 'Bahasa Indonesia berfungsi sebagai bahasa negara dan bahasa persatuan. Penggunaannya mendukung komunikasi lintas daerah serta penyelenggaraan pemerintahan.', concepts: ['Bahasa Indonesia digunakan dalam urusan resmi kenegaraan sesuai ketentuan.', 'Bahasa daerah tetap dihormati dan menjadi bagian kekayaan budaya.', 'Penggunaan bahasa yang jelas membantu pelayanan publik dan mengurangi salah paham.', 'Kaidah ejaan dan pilihan kata perlu disesuaikan dengan konteks formal.'], example: 'Surat dinas menggunakan Bahasa Indonesia yang baku, jelas, dan tidak bermakna ganda.', approach: 'Pada soal bahasa, perhatikan konteks penggunaan, ketepatan kata, kehematan kalimat, dan fungsi bahasa sebagai pemersatu.' }
    ],
    TIU: [
      { title: 'Sinonim dan ketepatan makna kata', overview: 'Sinonim adalah kata yang memiliki makna sama atau hampir sama. Dalam soal verbal, konteks kalimat menentukan apakah dua kata benar-benar dapat saling menggantikan.', concepts: ['Perhatikan makna denotatif dan konotatif.', 'Cermati kelas kata: nomina, verba, adjektiva, atau adverbia.', 'Gunakan konteks kalimat untuk menguji kesepadanan makna.', 'Hindari memilih kata yang hanya berkaitan tema tetapi tidak setara maknanya.'], example: '“Cermat” paling dekat dengan “teliti”, bukan “cepat”, karena keduanya menggambarkan ketelitian dalam memperhatikan sesuatu.', approach: 'Ganti kata dalam kalimat dengan pilihan jawaban. Jika makna kalimat tetap sesuai, pilihan tersebut berpeluang menjadi sinonim.' },
      { title: 'Antonim dan hubungan pertentangan', overview: 'Antonim adalah kata yang memiliki makna berlawanan. Pertentangan dapat bersifat mutlak, bertingkat, atau relasional.', concepts: ['Antonim mutlak: hidup–mati.', 'Antonim bertingkat: panas–dingin, dengan rentang suhu di antaranya.', 'Antonim relasional: membeli–menjual, yang saling terkait dari sudut berbeda.', 'Pastikan pilihan merupakan lawan makna, bukan sekadar kata yang tidak berhubungan.'], example: 'Lawan kata “optimistis” adalah “pesimistis”, bukan “ragu” yang hanya menggambarkan keadaan tidak yakin.', approach: 'Tentukan dahulu makna kata dalam konteks. Lalu cari pilihan yang benar-benar berlawanan pada dimensi makna yang sama.' },
      { title: 'Analogi kata dan hubungan antarkonsep', overview: 'Analogi menguji kemampuan mengenali hubungan antara dua kata dan menerapkan pola hubungan yang sama pada pasangan lain.', concepts: ['Hubungan fungsi: pisau : memotong.', 'Hubungan tempat: dokter : rumah sakit.', 'Hubungan sebab-akibat: hujan : genangan.', 'Hubungan bagian-keseluruhan: halaman : buku.', 'Hubungan profesi-alat atau objek yang dikerjakan.'], example: 'Kompas : arah memiliki hubungan alat dan fungsi. Pasangan yang sepadan adalah termometer : suhu.', approach: 'Ucapkan hubungan pasangan pertama dalam kalimat singkat. Terapkan kalimat yang sama pada setiap opsi, lalu pilih yang paling konsisten.' },
      { title: 'Pemahaman bacaan dan kesimpulan', overview: 'Soal pemahaman bacaan menguji kemampuan menemukan gagasan utama, informasi tersurat, makna kata, dan simpulan yang didukung teks.', concepts: ['Gagasan utama mencakup inti paragraf, sedangkan kalimat penjelas memberi rincian.', 'Simpulan harus mengikuti informasi yang tersedia.', 'Bedakan fakta dalam teks dari opini atau asumsi pembaca.', 'Kata rujukan seperti “hal tersebut” perlu dilacak ke kalimat sebelumnya.'], example: 'Jika teks hanya menyatakan penggunaan layanan digital meningkat, kita tidak boleh menyimpulkan bahwa seluruh warga sudah memiliki akses internet.', approach: 'Baca pertanyaan terlebih dahulu, tandai kata kunci, temukan bagian teks yang relevan, dan singkirkan pilihan yang terlalu luas atau menambahkan informasi.' },
      { title: 'Silogisme dan penalaran deduktif', overview: 'Silogisme menarik kesimpulan dari dua atau lebih premis. Kesimpulan yang benar harus mengikuti premis, bukan pengetahuan umum di luar soal.', concepts: ['Semua A adalah B: setiap anggota A termasuk kelompok B.', 'Sebagian A adalah B: setidaknya ada anggota A yang termasuk B.', 'Tidak ada A yang B: kedua kelompok tidak beririsan.', '“Semua A adalah B” tidak berarti “semua B adalah A”.', '“Sebagian” tidak dapat diubah menjadi “semua”.'], example: 'Semua arsip digital tersimpan dalam sistem. Sebagian dokumen kantor adalah arsip digital. Maka sebagian dokumen kantor tersimpan dalam sistem.', approach: 'Ubah premis menjadi diagram kelompok atau simbol sederhana. Cari kesimpulan yang pasti benar dan jangan menambah asumsi.' },
      { title: 'Penalaran analitis dan pengurutan', overview: 'Penalaran analitis meminta peserta menyusun urutan, posisi, jadwal, atau hubungan beberapa unsur berdasarkan petunjuk.', concepts: ['Petunjuk langsung menentukan satu posisi atau relasi.', 'Petunjuk negatif menyatakan kondisi yang tidak mungkin.', 'Petunjuk bersyarat berlaku hanya ketika syarat tertentu terpenuhi.', 'Tabel atau garis posisi membantu memvisualisasikan relasi.', 'Periksa semua petunjuk sebelum memilih kesimpulan.'], example: 'Jika R harus sebelum S, S sebelum T, dan U setelah T, urutan relatifnya adalah R–S–T–U.', approach: 'Tuliskan simbol singkat untuk setiap orang atau objek. Susun batasan pasti lebih dahulu, kemudian uji opsi satu per satu.' },
      { title: 'Deret angka: selisih, rasio, dan pola bertingkat', overview: 'Deret angka meminta peserta menemukan aturan pembentukan suku berikutnya. Pola paling umum mencakup penjumlahan, pengurangan, perkalian, pembagian, dan kombinasi.', concepts: ['Selisih tetap: 4, 7, 10, 13, … bertambah 3.', 'Rasio tetap: 3, 6, 12, 24, … dikali 2.', 'Selisih bertingkat: selisih pertama atau kedua membentuk pola.', 'Pola berselang-seling: posisi ganjil dan genap memiliki aturan berbeda.', 'Pola khusus dapat melibatkan kuadrat, kubik, atau bilangan prima.'], example: '2, 5, 10, 17, 26, … memiliki selisih 3, 5, 7, 9; selisih berikutnya 11 sehingga suku berikutnya 37.', approach: 'Hitung selisih berurutan. Jika belum terlihat, periksa rasio, selisih kedua, dan pola ganjil-genap. Jangan langsung menebak.' },
      { title: 'Deret huruf dan posisi alfabet', overview: 'Deret huruf menggunakan urutan alfabet atau perpindahan posisi huruf. Polanya dapat maju, mundur, berselang-seling, atau menggabungkan dua pola.', concepts: ['Ubah huruf menjadi nomor: A=1, B=2, …, Z=26.', 'Periksa jarak antarhuruf.', 'Periksa posisi ganjil dan genap secara terpisah.', 'Perhatikan kemungkinan pola berulang dan batas alfabet.'], example: 'A, C, F, J, O, … bergerak +2, +3, +4, +5, sehingga berikutnya +6 dari O.', approach: 'Catat nomor setiap huruf, bukan hanya bentuk hurufnya. Setelah pola angka ditemukan, ubah kembali ke huruf.' },
      { title: 'Operasi hitung, pecahan, dan bilangan', overview: 'Kemampuan numerik dasar mencakup operasi bilangan bulat, pecahan, desimal, pembulatan, dan urutan pengerjaan operasi.', concepts: ['Dahulukan operasi dalam kurung, pangkat/akar, perkalian/pembagian, lalu penjumlahan/pengurangan.', 'Samakan penyebut sebelum menjumlahkan atau mengurangkan pecahan.', 'Perkalian pecahan dilakukan dengan mengalikan pembilang dan penyebut.', 'Pembagian pecahan dilakukan dengan mengalikan bilangan pertama dengan kebalikan bilangan kedua.', 'Periksa apakah hasil masuk akal melalui estimasi.'], example: '1/2 + 1/3 = 3/6 + 2/6 = 5/6.', approach: 'Tuliskan langkah hitung secara berurutan, samakan satuan, dan lakukan estimasi untuk menemukan kesalahan hitung.' },
      { title: 'Persentase, kenaikan, dan diskon bertingkat', overview: 'Persentase menyatakan bagian per seratus. Soal sering menguji kenaikan, penurunan, keuntungan, pajak, dan diskon berurutan.', concepts: ['x% dari N = x/100 × N.', 'Setelah kenaikan x%, nilai baru = nilai awal × (1 + x/100).', 'Setelah diskon x%, nilai baru = nilai awal × (1 − x/100).', 'Diskon bertingkat dihitung dari harga setelah diskon sebelumnya.', 'Persentase perubahan = perubahan ÷ nilai awal × 100%.'], example: 'Harga Rp200.000 mendapat diskon 20% lalu 10%. Harga akhir = 200.000 × 0,8 × 0,9 = Rp144.000; total penurunan 28%, bukan 30%.', approach: 'Ubah persen menjadi faktor pengali. Setiap perubahan diterapkan pada nilai terakhir, bukan selalu pada harga awal.' },
      { title: 'Rasio, proporsi, dan perbandingan', overview: 'Rasio membandingkan dua atau lebih besaran. Proporsi digunakan ketika hubungan perbandingan tetap dipertahankan.', concepts: ['Jika A:B = m:n dan total diketahui, jumlah bagian adalah m+n.', 'Nilai satu bagian = total ÷ jumlah bagian.', 'Perbandingan senilai: satu besaran naik, besaran lain naik dengan faktor sama.', 'Perbandingan berbalik nilai: satu besaran naik, besaran lain turun dengan hasil kali tetap pada kondisi yang sama.'], example: 'Perbandingan A:B = 2:3 dan total 50. Jumlah bagian 5, satu bagian 10, sehingga A=20 dan B=30.', approach: 'Identifikasi apakah perbandingan senilai atau berbalik nilai. Setelah itu tentukan jumlah bagian atau faktor pengalinya.' },
      { title: 'Rata-rata, median, dan data', overview: 'Statistik dasar membantu membaca data dan menyelesaikan soal nilai rata-rata, nilai tengah, frekuensi, serta rata-rata gabungan.', concepts: ['Rata-rata = jumlah seluruh data ÷ banyak data.', 'Median adalah nilai tengah setelah data diurutkan.', 'Modus adalah nilai yang paling sering muncul.', 'Rata-rata gabungan dihitung dari total nilai semua kelompok dibagi total anggota.', 'Perubahan satu data memengaruhi jumlah total sebesar selisih koreksinya.'], example: 'Kelompok 1: 10 orang rata-rata 70. Kelompok 2: 20 orang rata-rata 80. Rata-rata gabungan = (700+1.600)/30 = 76,67.', approach: 'Jangan merata-ratakan dua rata-rata secara langsung jika jumlah anggota kelompok berbeda. Hitung total nilai setiap kelompok terlebih dahulu.' },
      { title: 'Jarak, waktu, dan kecepatan', overview: 'Soal gerak menghubungkan jarak, waktu, dan kecepatan. Kesalahan umum adalah tidak menyamakan satuan.', concepts: ['Kecepatan = jarak ÷ waktu.', 'Jarak = kecepatan × waktu.', 'Waktu = jarak ÷ kecepatan.', 'Konversi km/jam ke m/detik dengan mengalikan 5/18; sebaliknya mengalikan 18/5.', 'Untuk perjalanan beberapa tahap, jumlahkan jarak dan waktu masing-masing tahap sebelum mencari kecepatan rata-rata.'], example: 'Kendaraan menempuh 120 km dalam 2 jam. Kecepatan rata-rata = 120 ÷ 2 = 60 km/jam.', approach: 'Tuliskan besaran yang diketahui dan ditanyakan, samakan satuan, lalu pilih rumus. Kecepatan rata-rata bukan selalu rata-rata aritmetika dua kecepatan.' },
      { title: 'Perbandingan pekerjaan dan laju kerja', overview: 'Soal kerja bersama menghitung bagian pekerjaan yang diselesaikan tiap pekerja dalam satu satuan waktu.', concepts: ['Jika A menyelesaikan pekerjaan dalam a hari, laju A adalah 1/a pekerjaan per hari.', 'Jika A dan B bekerja bersama, lajunya dijumlahkan: 1/a + 1/b.', 'Waktu penyelesaian bersama = 1 dibagi jumlah laju kerja.', 'Rumus berlaku dengan asumsi produktivitas konstan dan pekerjaan dapat dibagi.'], example: 'A menyelesaikan pekerjaan 6 hari dan B 3 hari. Laju bersama = 1/6 + 1/3 = 1/2 pekerjaan per hari, jadi selesai dalam 2 hari.', approach: 'Ubah waktu menjadi laju kerja terlebih dahulu. Jangan langsung menjumlahkan jumlah hari.' },
      { title: 'Peluang, kombinasi, dan permutasi', overview: 'Peluang membandingkan kejadian yang diinginkan dengan seluruh kemungkinan. Kombinasi dan permutasi dibedakan berdasarkan apakah urutan diperhatikan.', concepts: ['Peluang kejadian = banyak hasil yang mendukung ÷ banyak seluruh hasil yang mungkin.', 'Komplemen kejadian: P(A tidak terjadi) = 1 − P(A).', 'Kombinasi digunakan saat urutan tidak penting: C(n,r)=n!/[r!(n−r)!].', 'Permutasi digunakan saat urutan atau jabatan penting: P(n,r)=n!/(n−r)!.'], example: 'Memilih 2 anggota dari 5 orang tanpa jabatan menggunakan kombinasi C(5,2)=10. Menentukan ketua dan sekretaris menggunakan permutasi P(5,2)=20.', approach: 'Tanyakan apakah susunan yang berbeda dianggap hasil berbeda. Jika tidak, gunakan kombinasi; jika ya, gunakan permutasi.' },
      { title: 'Penalaran figural dan pola visual', overview: 'Penalaran figural menuntut pengamatan perubahan bentuk, arah, posisi, jumlah, ukuran, dan arsiran pada rangkaian gambar.', concepts: ['Rotasi mengubah arah objek dengan sudut tertentu.', 'Pencerminan membalik objek terhadap sumbu.', 'Translasi memindahkan posisi tanpa mengubah bentuk.', 'Perubahan dapat terjadi pada jumlah elemen, arsiran, ukuran, atau posisi.', 'Pada matriks, periksa aturan horizontal dan vertikal.'], example: 'Jika setiap gambar berikutnya memutar panah 90 derajat searah jarum jam dan menambah satu titik, gambar berikutnya harus mengikuti kedua perubahan.', approach: 'Amati satu unsur pada satu waktu: bentuk, arah, jumlah, posisi, dan arsiran. Hindari menilai gambar hanya berdasarkan kesan umum.' }
    ],
    TKP: [
      { title: 'Pelayanan publik yang responsif dan adil', overview: 'Pelayanan publik berorientasi pada kebutuhan masyarakat, kepastian prosedur, akses yang setara, dan penyelesaian keluhan secara profesional.', concepts: ['Dengarkan kebutuhan pemohon tanpa menghakimi.', 'Jelaskan persyaratan, alur, biaya, dan waktu sesuai informasi resmi.', 'Berikan perlakuan setara tanpa diskriminasi atau pungutan tidak sah.', 'Catat keluhan dan pastikan ada tindak lanjut yang jelas.', 'Jaga kerahasiaan data pemohon.'], example: 'Warga mengeluhkan berkas yang tertunda. Respons kuat adalah memeriksa status, menjelaskan penyebab berdasarkan data, memberi langkah penyelesaian, dan menyampaikan estimasi yang dapat dipertanggungjawabkan.', approach: 'Pilih opsi yang paling cepat membantu secara sah, jelas, sopan, dan tuntas. Hindari sekadar menyuruh menunggu atau melempar tanggung jawab.' },
      { title: 'Jejaring kerja dan kolaborasi lintas unit', overview: 'Kerja sama membutuhkan komunikasi terbuka, pembagian peran, pertukaran informasi, dan komitmen terhadap tujuan bersama.', concepts: ['Pahami tujuan bersama sebelum membagi tugas.', 'Tentukan penanggung jawab, keluaran, dan tenggat.', 'Sampaikan informasi yang dibutuhkan pihak lain secara tepat.', 'Kelola perbedaan pendapat berdasarkan data dan kepentingan pekerjaan.', 'Evaluasi hasil bersama dan tindak lanjuti hambatan.'], example: 'Dua unit memiliki data berbeda. Anda mengajak keduanya memeriksa sumber data, menyepakati definisi indikator, dan menetapkan satu versi data yang terdokumentasi.', approach: 'Pilih tindakan yang menghubungkan pihak terkait dan memperjelas tanggung jawab. Hindari menyalahkan unit lain atau bekerja sendiri tanpa koordinasi.' },
      { title: 'Sosial budaya dan sikap inklusif', overview: 'Kompetensi sosial budaya tampak pada kemampuan menghormati perbedaan, memahami konteks masyarakat, dan berkomunikasi tanpa stereotip.', concepts: ['Jangan menggeneralisasi perilaku seseorang berdasarkan suku, agama, gender, usia, atau kondisi tertentu.', 'Gunakan bahasa yang sopan dan mudah dimengerti.', 'Perhatikan aksesibilitas dan kebutuhan kelompok yang berbeda.', 'Berikan ruang dialog dan dengarkan pengalaman masyarakat.', 'Sesuaikan pendekatan tanpa mengurangi standar pelayanan.'], example: 'Peserta sosialisasi kesulitan memahami istilah teknis. Anda menjelaskan ulang dengan contoh sederhana dan memastikan peserta dapat mengajukan pertanyaan.', approach: 'Cari opsi yang menunjukkan empati sekaligus tindakan nyata. Menghargai perbedaan harus diikuti penyesuaian komunikasi atau layanan yang wajar.' },
      { title: 'Teknologi informasi dan keamanan data', overview: 'Penggunaan teknologi perlu meningkatkan produktivitas sekaligus menjaga kerahasiaan, keutuhan, dan ketersediaan informasi.', concepts: ['Gunakan akun dan perangkat resmi sesuai kebijakan organisasi.', 'Jangan membagikan kata sandi atau kode autentikasi.', 'Verifikasi tautan, lampiran, dan identitas pengirim.', 'Berikan akses data berdasarkan kebutuhan tugas.', 'Laporkan insiden keamanan melalui kanal yang ditetapkan.'], example: 'Anda menerima tautan yang meminta login ulang melalui pesan tidak dikenal. Jangan memasukkan kredensial; verifikasi melalui kanal resmi dan laporkan bila mencurigakan.', approach: 'Kecepatan kerja tidak boleh mengalahkan keamanan data. Pilih tindakan yang menghentikan risiko, memverifikasi sumber, dan mengikuti prosedur.' },
      { title: 'Profesionalisme dan standar kerja', overview: 'Profesionalisme menggabungkan kompetensi, disiplin, kualitas hasil, etika, dan tanggung jawab terhadap pekerjaan.', concepts: ['Pahami standar hasil sebelum mulai bekerja.', 'Kelola waktu dan prioritas berdasarkan urgensi serta dampak.', 'Periksa mutu hasil sebelum diserahkan.', 'Akui dan perbaiki kesalahan secara terbuka.', 'Tingkatkan kemampuan melalui evaluasi dan pembelajaran.'], example: 'Anda menemukan kesalahan pada laporan yang hampir dikirim. Anda memperbaiki data, memberi tahu pihak yang berkepentingan, dan menjelaskan dampaknya.', approach: 'Respons terbaik tidak menyembunyikan kesalahan. Tunjukkan tanggung jawab, koreksi, komunikasi, dan pencegahan pengulangan.' },
      { title: 'Antiradikalisme dan menjaga persatuan', overview: 'Sikap antiradikalisme dalam konteks kerja menolak kekerasan, intimidasi, ajakan kebencian, dan diskriminasi, sambil menjaga ruang dialog yang aman.', concepts: ['Bedakan kritik kebijakan dari ajakan melakukan kekerasan.', 'Jangan menyebarluaskan konten provokatif yang belum diverifikasi.', 'Tegakkan aturan secara konsisten tanpa merendahkan kelompok.', 'Utamakan keselamatan dan gunakan kanal pelaporan resmi untuk ancaman.', 'Jaga komunikasi agar tidak memperkeruh konflik.'], example: 'Dalam grup kerja muncul pesan yang mengajak menyerang kelompok tertentu. Anda tidak meneruskannya, menyimpan bukti secara wajar, mengingatkan aturan, dan melapor melalui jalur resmi.', approach: 'Pilih respons yang aman, proporsional, berbasis fakta, serta tidak membalas kebencian dengan kebencian.' },
      { title: 'Integritas dan konflik kepentingan', overview: 'Konflik kepentingan muncul ketika kepentingan pribadi, keluarga, atau relasi dapat memengaruhi objektivitas pelaksanaan tugas publik.', concepts: ['Kenali hubungan pribadi yang relevan dengan keputusan jabatan.', 'Ungkapkan potensi konflik melalui mekanisme yang berlaku.', 'Hindari mengakses atau memengaruhi proses yang menimbulkan konflik.', 'Jangan menerima hadiah atau fasilitas yang terkait jabatan.', 'Dokumentasikan keputusan dan dasar pertimbangannya.'], example: 'Berkas milik kerabat masuk ke meja verifikasi Anda. Anda menyampaikan potensi konflik dan meminta penanganan sesuai prosedur agar pemeriksaan tetap objektif.', approach: 'Jangan menyamarkan konflik atau memutuskan sendiri bahwa Anda tetap netral. Transparansi dan mekanisme pengendalian adalah langkah utama.' },
      { title: 'Adaptabilitas dan pembelajaran berkelanjutan', overview: 'Adaptabilitas adalah kemampuan menyesuaikan diri dengan perubahan aturan, teknologi, kebutuhan masyarakat, dan cara kerja tanpa mengabaikan standar.', concepts: ['Pelajari alasan dan tujuan perubahan.', 'Cari pedoman atau sumber informasi yang resmi.', 'Uji cara kerja baru sesuai kewenangan.', 'Bantu rekan yang membutuhkan dukungan.', 'Berikan umpan balik berdasarkan pengalaman dan data.'], example: 'Aplikasi kerja baru diterapkan. Anda membaca panduan, mencoba fitur pada kasus yang aman, mencatat kendala, lalu berbagi langkah yang benar kepada rekan.', approach: 'Pilih tindakan proaktif dan terbuka belajar. Hindari menolak perubahan hanya karena terbiasa dengan cara lama.' },
      { title: 'Orientasi hasil dan pencapaian target', overview: 'Orientasi hasil berarti berfokus pada keluaran yang bermutu, terukur, dan bermanfaat, bukan sekadar terlihat sibuk atau menyelesaikan aktivitas.', concepts: ['Pahami indikator keberhasilan dan tenggat.', 'Pecah target besar menjadi langkah yang dapat dipantau.', 'Gunakan data untuk melihat kemajuan.', 'Identifikasi hambatan sejak dini.', 'Evaluasi mutu dan manfaat hasil, bukan hanya jumlah kegiatan.'], example: 'Target penyelesaian layanan tertinggal. Anda mengurai titik antrean, menyusun prioritas, berkoordinasi menambah dukungan yang tersedia, dan memantau waktu penyelesaian.', approach: 'Pilih langkah yang mengatasi penyebab dan mengukur dampak. Hindari memanipulasi indikator atau mengorbankan kualitas demi angka.' },
      { title: 'Komunikasi efektif dan penyelesaian keluhan', overview: 'Komunikasi yang efektif menyampaikan pesan secara jelas, mendengarkan aktif, mengonfirmasi pemahaman, dan menyesuaikan bahasa dengan lawan bicara.', concepts: ['Dengarkan tanpa memotong pembicaraan.', 'Gunakan fakta dan kalimat yang tidak menyalahkan.', 'Konfirmasi kebutuhan atau kesepahaman.', 'Sampaikan keputusan dan tindak lanjut secara spesifik.', 'Pilih kanal komunikasi sesuai urgensi dan kerahasiaan.'], example: 'Warga marah karena tidak memahami alasan penolakan berkas. Anda mendengarkan, memeriksa alasan tertulis, menjelaskan kekurangan, dan menunjukkan cara memperbaikinya.', approach: 'Pilih respons tenang, jelas, empatik, dan berorientasi solusi. Hindari berdebat, mempermalukan, atau memberi janji di luar kewenangan.' },
      { title: 'Pengendalian diri dan empati', overview: 'Pengendalian diri membantu pegawai merespons tekanan secara tenang dan profesional. Empati berarti memahami perspektif orang lain tanpa kehilangan objektivitas.', concepts: ['Kenali emosi sebelum mengambil keputusan.', 'Jangan membalas provokasi dengan tindakan impulsif.', 'Pisahkan fakta dari penilaian pribadi.', 'Akui perasaan pihak lain tanpa harus menyetujui perilaku yang salah.', 'Ambil jeda atau minta bantuan bila situasi berisiko.'], example: 'Pemohon berbicara keras karena layanan terlambat. Anda tetap tenang, memastikan keamanan, mendengarkan inti keluhan, dan mengarahkan percakapan pada penyelesaian.', approach: 'Respons paling baik tetap tegas pada aturan tetapi tidak merendahkan orang. Hindari membalas dengan emosi atau mengabaikan keluhan.' },
      { title: 'Kepemimpinan dan pemberdayaan tim', overview: 'Kepemimpinan dalam pekerjaan tidak selalu bergantung pada jabatan. Sikap memimpin tampak dalam kemampuan memberi arah, membagi tanggung jawab, mendukung tim, dan menjadi teladan.', concepts: ['Tetapkan tujuan dan standar yang dipahami bersama.', 'Delegasikan tugas sesuai kompetensi dan kapasitas.', 'Berikan umpan balik yang spesifik dan membangun.', 'Dukung rekan yang mengalami hambatan.', 'Bertanggung jawab atas hasil tim dan lakukan evaluasi.'], example: 'Anggota tim baru kesulitan menggunakan sistem. Anda memberi contoh, menyediakan panduan singkat, dan memeriksa pemahamannya tanpa mengambil alih seluruh tugas.', approach: 'Pilih tindakan yang memberdayakan dan menjaga akuntabilitas. Hindari dominasi, menyalahkan bawahan, atau membiarkan masalah tanpa arahan.' },
      { title: 'Pengambilan keputusan dan pemecahan masalah', overview: 'Keputusan yang baik didasarkan pada fakta, alternatif, risiko, kewenangan, serta dampaknya bagi masyarakat dan organisasi.', concepts: ['Definisikan masalah secara spesifik.', 'Kumpulkan informasi yang relevan dan dapat dipercaya.', 'Bandingkan alternatif berdasarkan manfaat, risiko, dan aturan.', 'Tentukan langkah dalam batas kewenangan.', 'Pantau hasil dan koreksi bila diperlukan.'], example: 'Dua pilihan penyelesaian sama-sama mungkin, tetapi satu melanggar prosedur. Anda memilih alternatif yang sesuai aturan, menjelaskan alasannya, dan mengupayakan cara sah agar tujuan tetap tercapai.', approach: 'Jangan memilih solusi tercepat bila melanggar aturan. Cari solusi yang efektif, aman, dapat dipertanggungjawabkan, dan dapat dievaluasi.' },
      { title: 'Manajemen waktu, disiplin, dan prioritas', overview: 'Manajemen waktu membantu menyelesaikan tugas secara terencana ketika beberapa pekerjaan memiliki tenggat dan dampak berbeda.', concepts: ['Bedakan tugas mendesak dan tugas penting.', 'Susun urutan berdasarkan tenggat, dampak, dan ketergantungan pekerjaan.', 'Perkirakan kapasitas realistis.', 'Komunikasikan risiko keterlambatan sejak dini.', 'Tinjau progres dan sesuaikan rencana bila kondisi berubah.'], example: 'Tiga pekerjaan datang bersamaan. Anda memetakan tenggat dan dampak, menyelesaikan tugas kritis lebih dahulu, serta memberi tahu atasan tentang kebutuhan penyesuaian prioritas.', approach: 'Pilih tindakan terencana dan transparan. Hindari menunda tanpa alasan, mengerjakan tugas termudah saja, atau menyembunyikan keterlambatan.' }
    ]
  };

  const TIU_FORMULAS = [
    ['Persentase', 'x% dari N = (x/100) × N'],
    ['Kenaikan', 'Nilai baru = nilai awal × (1 + x/100)'],
    ['Diskon', 'Harga akhir = harga awal × (1 − x/100)'],
    ['Rata-rata', 'Jumlah seluruh data ÷ banyak data'],
    ['Rasio', 'Nilai satu bagian = total ÷ jumlah bagian'],
    ['Kecepatan', 'v = s/t; jarak s = v×t; waktu t = s/v'],
    ['Kerja bersama', 'Laju gabungan = 1/a + 1/b'],
    ['Peluang', 'P(A) = hasil yang mendukung ÷ seluruh hasil'],
    ['Kombinasi', 'C(n,r) = n! / [r!(n−r)!]'],
    ['Permutasi', 'P(n,r) = n! / (n−r)!']
  ];

  function renderMaterial(category) {
    state.material = category;
    if (!state.materialSeen.includes(category)) state.materialSeen.push(category);
    persist(); updateDashboard();
    $$('.study-tab').forEach(tab => tab.classList.toggle('active', tab.dataset.material === category));
    const data = MATERIALS[category];
    const className = category.toLowerCase();
    const lessonData = MATERIAL_LESSONS[category] || [];
    const topicHtml = lessonData.map((lesson, index) => `<article class="topic-item"><strong>${index + 1}. ${escapeHtml(lesson.title)}</strong><p>${escapeHtml(lesson.overview)}</p></article>`).join('');
    const strategyHtml = data.strategy.map(item => `<li>${escapeHtml(item)}</li>`).join('');
    const lessonHtml = lessonData.map((lesson, index) => {
      const concepts = lesson.concepts.map(item => `<li>${escapeHtml(item)}</li>`).join('');
      return `<article class="material-block"><h3>${index + 1}. ${escapeHtml(lesson.title)}</h3><p>${escapeHtml(lesson.overview)}</p><div class="topic-item"><strong>Konsep penting</strong><ul>${concepts}</ul></div><div class="topic-item" style="margin-top:9px"><strong>Contoh dan pembahasan</strong><p>${escapeHtml(lesson.example)}</p></div><div class="strategy-box"><h3>Strategi menjawab</h3><p>${escapeHtml(lesson.approach)}</p></div></article>`;
    }).join('');
    const formulaHtml = category === 'TIU' ? `<div class="material-block"><h3>Lembar rumus cepat TIU</h3><div class="topic-grid">${TIU_FORMULAS.map(([name, formula]) => `<article class="topic-item"><strong>${escapeHtml(name)}</strong><p>${escapeHtml(formula)}</p></article>`).join('')}</div></div>` : '';
    $('#studyContent').innerHTML = `
      <div class="material-title-row"><b class="tab-code ${className}">${category}</b><div><h2>${escapeHtml(data.name)}</h2><p>${escapeHtml(data.subtitle)}</p></div></div>
      <div class="material-block"><h3>Tujuan pembelajaran</h3><p>${escapeHtml(data.objective)}</p></div>
      <div class="material-block"><h3>Peta materi (${lessonData.length} submateri)</h3><div class="topic-grid">${topicHtml}</div></div>
      ${formulaHtml}
      <div class="material-block"><h3>Materi dan pembahasan mendalam</h3>${lessonHtml}</div>
      <div class="material-block"><h3>Ringkasan inti</h3><div class="topic-grid">${data.keypoints.map(([title, desc]) => `<article class="topic-item"><strong>${escapeHtml(title)}</strong><p>${escapeHtml(desc)}</p></article>`).join('')}</div></div>
      <div class="material-block"><h3>Strategi umum menjawab</h3><div class="strategy-box"><ol>${strategyHtml}</ol></div></div>
      <div class="strategy-box"><h3>Catatan penting</h3><p>${escapeHtml(data.reminder)}</p></div>
      <div class="material-cta"><span>Sudah mempelajari materi ini? Lanjutkan dengan latihan soal.</span><button class="btn btn-primary" data-practice-category="${category}">Latihan ${category} →</button></div>`;
  }

  function updateDashboard() {
    $('#statMaterials').innerHTML = `${state.materialSeen.length}<span>/3</span>`;
    $('#statPractice').innerHTML = `${state.practiceCount}<span> soal</span>`;
    $('#statTryout').innerHTML = `${state.history.length}<span> kali</span>`;
    const best = state.history.reduce((max, item) => Math.max(max, Number(item.total || 0)), 0);
    $('#statBest').innerHTML = `${state.history.length ? best : '—'}<span>/550</span>`;
  }

  function shuffle(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function showToast(message) {
    const toast = $('#toast'); toast.textContent = message; toast.classList.add('show');
    clearTimeout(state.toastHandle); state.toastHandle = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  function formatDate(dateValue) {
    return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(dateValue));
  }

  function go(page) {
    if (!$('#page-' + page)) return;
    $$('.page').forEach(section => section.classList.toggle('active', section.id === 'page-' + page));
    $$('.nav-item').forEach(button => button.classList.toggle('active', button.dataset.page === page));
    state.page = page;
    const headings = { home: 'Beranda', materi: 'Materi SKD', latihan: 'Latihan Soal', tryout: 'Tryout SKD', riwayat: 'Riwayat Nilai', player: 'Ruang Ujian', result: 'Hasil Tryout' };
    $('#pageHeading').textContent = headings[page] || 'RuangASN';
    closeSidebar();
    if (page === 'home') updateDashboard();
    if (page === 'riwayat') renderHistory();
    if (page === 'tryout') renderExamPreview();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }



  function renderMaterial(category) {
    state.material = category;
    if (!state.materialSeen.includes(category)) state.materialSeen.push(category);
    persist(); updateDashboard();
    $$('.study-tab').forEach(tab => tab.classList.toggle('active', tab.dataset.material === category));
    const data = MATERIALS[category];
    const className = category.toLowerCase();
    const lessonData = MATERIAL_LESSONS[category] || [];
    const topicHtml = lessonData.map((lesson, index) => `<article class="topic-item"><strong>${index + 1}. ${escapeHtml(lesson.title)}</strong><p>${escapeHtml(lesson.overview)}</p></article>`).join('');
    const strategyHtml = data.strategy.map(item => `<li>${escapeHtml(item)}</li>`).join('');
    const lessonHtml = lessonData.map((lesson, index) => {
      const concepts = lesson.concepts.map(item => `<li>${escapeHtml(item)}</li>`).join('');
      return `<article class="material-block"><h3>${index + 1}. ${escapeHtml(lesson.title)}</h3><p>${escapeHtml(lesson.overview)}</p><div class="topic-item"><strong>Konsep penting</strong><ul>${concepts}</ul></div><div class="topic-item" style="margin-top:9px"><strong>Contoh dan pembahasan</strong><p>${escapeHtml(lesson.example)}</p></div><div class="strategy-box"><h3>Strategi menjawab</h3><p>${escapeHtml(lesson.approach)}</p></div></article>`;
    }).join('');
    const formulaHtml = category === 'TIU' ? `<div class="material-block"><h3>Lembar rumus cepat TIU</h3><div class="topic-grid">${TIU_FORMULAS.map(([name, formula]) => `<article class="topic-item"><strong>${escapeHtml(name)}</strong><p>${escapeHtml(formula)}</p></article>`).join('')}</div></div>` : '';
    $('#studyContent').innerHTML = `
      <div class="material-title-row"><b class="tab-code ${className}">${category}</b><div><h2>${escapeHtml(data.name)}</h2><p>${escapeHtml(data.subtitle)}</p></div></div>
      <div class="material-block"><h3>Tujuan pembelajaran</h3><p>${escapeHtml(data.objective)}</p></div>
      <div class="material-block"><h3>Peta materi (${lessonData.length} submateri)</h3><div class="topic-grid">${topicHtml}</div></div>
      ${formulaHtml}
      <div class="material-block"><h3>Materi dan pembahasan mendalam</h3>${lessonHtml}</div>
      <div class="material-block"><h3>Ringkasan inti</h3><div class="topic-grid">${data.keypoints.map(([title, desc]) => `<article class="topic-item"><strong>${escapeHtml(title)}</strong><p>${escapeHtml(desc)}</p></article>`).join('')}</div></div>
      <div class="material-block"><h3>Strategi umum menjawab</h3><div class="strategy-box"><ol>${strategyHtml}</ol></div></div>
      <div class="strategy-box"><h3>Catatan penting</h3><p>${escapeHtml(data.reminder)}</p></div>
      <div class="material-cta"><span>Sudah mempelajari materi ini? Lanjutkan dengan latihan soal.</span><button class="btn btn-primary" data-practice-category="${category}">Latihan ${category} →</button></div>`;
  }

  function updateDashboard() {
    $('#statMaterials').innerHTML = `${state.materialSeen.length}<span>/3</span>`;
    $('#statPractice').innerHTML = `${state.practiceCount}<span> soal</span>`;
    $('#statTryout').innerHTML = `${state.history.length}<span> kali</span>`;
    const best = state.history.reduce((max, item) => Math.max(max, Number(item.total || 0)), 0);
    $('#statBest').innerHTML = `${state.history.length ? best : '—'}<span>/550</span>`;
  }

  function startPractice(category, level, count, durationMode) {
    let pool = BANK.filter(question => (!category || category === 'ALL' || question.category === category) && (!level || level === 'ALL' || question.level === level));
    if (!pool.length) { showToast('Belum ada soal untuk kombinasi pilihan tersebut.'); return; }

    clearInterval(state.practiceTimerHandle);
    const requested = Math.min(count, pool.length);
    const mixedPool = shuffle(pool);
    const questions = [];
    const practiceGroups = new Set();
    for (const question of mixedPool) {
      if (question.variantGroup && practiceGroups.has(question.variantGroup)) continue;
      questions.push(question);
      if (question.variantGroup) practiceGroups.add(question.variantGroup);
      if (questions.length >= requested) break;
    }
    if (questions.length < requested) {
      const selectedIds = new Set(questions.map(question => question.id));
      for (const question of mixedPool) {
        if (!selectedIds.has(question.id)) questions.push(question);
        if (questions.length >= requested) break;
      }
    }

    const selectedDuration = durationMode || $('#practiceDuration')?.value || 'auto';
    const durationSeconds = selectedDuration === 'auto'
      ? questions.length * 60
      : Math.max(60, Number(selectedDuration) * 60 || questions.length * 60);
    const startedAt = Date.now();
    state.practice = {
      questions, index: 0, answers: {}, completed: false, points: 0, max: 0,
      startedAt, durationSeconds, deadline: startedAt + durationSeconds * 1000,
      timedOut: false, endedAt: null
    };
    renderPracticeQuestion();
    startPracticeTimer();
    $('#practiceArea').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function remainingPracticeSeconds() {
    if (!state.practice || !state.practice.deadline) return 0;
    return Math.max(0, Math.ceil((state.practice.deadline - Date.now()) / 1000));
  }

  function startPracticeTimer() {
    clearInterval(state.practiceTimerHandle);
    const tick = () => {
      const practice = state.practice;
      if (!practice || practice.completed) {
        clearInterval(state.practiceTimerHandle);
        state.practiceTimerHandle = null;
        return;
      }
      const remaining = remainingPracticeSeconds();
      $$('[data-practice-time]').forEach(element => { element.textContent = formatTimer(remaining); });
      const timer = $('#practiceTimer');
      if (timer) {
        timer.classList.toggle('warning', remaining <= 60);
        timer.setAttribute('aria-label', `Sisa waktu ${formatTimer(remaining)}`);
      }
      if (remaining <= 0) {
        clearInterval(state.practiceTimerHandle);
        state.practiceTimerHandle = null;
        finishPractice(true);
      }
    };
    tick();
    state.practiceTimerHandle = setInterval(tick, 1000);
  }

  function practiceScore(question, choiceIndex) {
    const choice = question.choices[choiceIndex];
    return question.type === 'tkp' ? choice.score : (choiceIndex === question.answer ? 5 : 0);
  }

  function renderPracticeQuestion() {
    const practice = state.practice;
    if (!practice) { $('#practiceArea').innerHTML = ''; return; }
    if (practice.completed) { renderPracticeFinish(); return; }
    const question = practice.questions[practice.index];
    const answered = Object.prototype.hasOwnProperty.call(practice.answers, question.id);
    const selectedIndex = practice.answers[question.id];
    const options = question.choices.map((choice, index) => {
      const className = question.isFigural ? 'option-btn ra-figural-option' : 'option-btn';
      const selectedClass = answered && selectedIndex === index ? ' selected' : '';
      const correctClass = answered && question.type === 'mc' && index === question.answer ? ' correct' : '';
      const wrongClass = answered && question.type === 'mc' && selectedIndex === index && selectedIndex !== question.answer ? ' wrong' : '';
      const content = question.isFigural
        ? `<span class="option-key">${String.fromCharCode(65 + index)}</span><span class="ra-figural-option-visual">${renderFiguralSvg(choice.visual)}</span>`
        : `<span class="option-key">${String.fromCharCode(65 + index)}</span><span>${escapeHtml(choice.text)}</span>`;
      return `<button class="${className}${selectedClass}${correctClass}${wrongClass}" data-practice-answer="${index}" ${answered ? 'disabled' : ''}>${content}</button>`;
    }).join('');
    const selectedScore = answered ? practiceScore(question, selectedIndex) : 0;
    const feedback = answered ? `<div class="answer-feedback"><strong>${question.type === 'tkp' ? `Bobot respons: ${selectedScore}/5` : (selectedIndex === question.answer ? 'Jawaban benar · +5 poin' : 'Belum tepat · 0 poin')}</strong><p>${escapeHtml(question.explanation)}</p></div>` : '';
    const previousDisabled = practice.index === 0 ? 'disabled' : '';
    const nextLabel = practice.index === practice.questions.length - 1 ? 'Lihat hasil' : 'Soal berikutnya';
    $('#practiceArea').innerHTML = `<div class="practice-active"><div class="panel practice-question"><div class="practice-session-topline"><div><span class="practice-live-dot"></span><span class="practice-session-label">LATIHAN BERWAKTU</span><span class="practice-session-count">${practice.index + 1} dari ${practice.questions.length} soal</span></div><div class="timer-box practice-timer-box" id="practiceTimer" role="timer" aria-live="off" data-practice-time>${formatTimer(remainingPracticeSeconds())}</div></div><div class="question-meta"><span class="question-tag">${question.category} · ${escapeHtml(question.topic)}</span><span class="level-tag">LEVEL ${question.level.toUpperCase()} · ${practice.index + 1}/${practice.questions.length}</span></div><p class="question-text">${escapeHtml(question.question)}</p>${renderFiguralPrompt(question)}<div class="option-list ${question.isFigural ? 'ra-figural-option-list' : ''}">${options}</div>${feedback}<div class="practice-controls"><button class="btn btn-outline" id="practicePrev" ${previousDisabled}>← Sebelumnya</button><button class="btn btn-primary" id="practiceNext" ${answered ? '' : 'disabled'}>${nextLabel} →</button></div></div><aside class="panel practice-side"><h4>Ringkasan sesi</h4><p>Waktu berjalan sejak soal pertama ditampilkan. Selesaikan sebelum hitung mundur berakhir.</p><div class="practice-mini-stat"><span>Sisa waktu</span><strong data-practice-time>${formatTimer(remainingPracticeSeconds())}</strong></div><div class="practice-mini-stat"><span>Nomor soal</span><strong>${practice.index + 1}/${practice.questions.length}</strong></div><div class="practice-mini-stat"><span>Status</span><strong>${answered ? 'Terjawab' : 'Belum dijawab'}</strong></div><div class="practice-mini-stat"><span>Kelompok</span><strong>${question.category}</strong></div><div class="practice-mini-stat"><span>Level</span><strong>${question.level}</strong></div></aside></div>`;
  }

  function finishPractice(auto = false) {
    const practice = state.practice;
    if (!practice || practice.completed) return;
    clearInterval(state.practiceTimerHandle);
    state.practiceTimerHandle = null;
    practice.completed = true;
    practice.timedOut = Boolean(auto);
    practice.endedAt = Date.now();
    practice.points = 0; practice.max = 0;
    for (const question of practice.questions) {
      practice.max += 5;
      const index = practice.answers[question.id];
      if (index !== undefined) practice.points += practiceScore(question, index);
    }
    state.practiceCount += practice.questions.length;
    state.practiceCorrect += practice.questions.filter(question => {
      const index = practice.answers[question.id];
      return index !== undefined && (question.type === 'tkp' ? practiceScore(question, index) >= 4 : index === question.answer);
    }).length;
    persist(); updateDashboard(); renderPracticeFinish();
  }

  function renderPracticeFinish() {
    const practice = state.practice;
    const percentage = Math.round((practice.points / practice.max) * 100);
    const elapsed = Math.max(0, Math.floor(((practice.endedAt || Date.now()) - practice.startedAt) / 1000));
    const heading = practice.timedOut ? 'Waktu latihan habis.' : 'Bagus, satu langkah sudah selesai.';
    const status = practice.timedOut ? 'WAKTU HABIS · JAWABAN DIKUMPULKAN OTOMATIS' : 'SESI LATIHAN SELESAI';
    const timing = `Waktu digunakan: ${formatTimer(elapsed)}`;
    $('#practiceArea').innerHTML = `<div class="panel practice-finish"><div class="finish-mark">${practice.timedOut ? '⌛' : '✓'}</div><div class="eyebrow">${status}</div><h3>${heading}</h3><div class="practice-score">${practice.points} <span style="font-size:13px;color:#9aa4b0">/ ${practice.max}</span></div><p>Pencapaian sesi: ${percentage}% · ${practice.questions.length} soal · ${timing}</p><button class="btn btn-primary" id="practiceReview">Tinjau pembahasan</button> <button class="btn btn-outline" id="practiceAgain">Latihan lagi</button><div id="practiceReviewList" class="review-content" hidden></div></div>`;
    if (practice.timedOut) showToast('Waktu latihan habis. Jawaban dikumpulkan otomatis.');
  }

  function renderPracticeReview() {
    const practice = state.practice;
    const el = $('#practiceReviewList');
    el.hidden = false;
    el.innerHTML = practice.questions.map((question, i) => {
      const selected = practice.answers[question.id];
      const chosen = selected === undefined ? 'Tidak dijawab' : question.choices[selected].text;
      const good = selected !== undefined && (question.type === 'tkp' ? practiceScore(question, selected) >= 4 : selected === question.answer);
      const detail = question.type === 'tkp' ? `Bobot ${selected === undefined ? 0 : practiceScore(question, selected)}/5` : (selected === question.answer ? 'Benar' : 'Belum tepat');
      return `<article class="panel review-item"><div class="question-meta"><span class="question-tag">${question.category} · ${escapeHtml(question.topic)}</span><span class="level-tag">Soal ${i + 1}</span></div><h4>${escapeHtml(question.question)}</h4>${renderFiguralPrompt(question)}${renderFiguralChoiceList(question, selected, true)}<div class="review-answer ${good ? 'good' : 'bad'}"><b>Jawabanmu:</b> ${escapeHtml(chosen)} · ${detail}</div>${question.type === 'mc' ? `<div class="review-answer good"><b>Kunci:</b> ${escapeHtml(question.choices[question.answer].text)}</div>` : ''}<p style="font-size:9px;line-height:1.7;color:#788697">${escapeHtml(question.explanation)}</p></article>`;
    }).join('');
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function examLevelBlueprint(sessionIndex) {
    const firstPattern = sessionIndex % 2 === 0;
    return {
      TWK: { Mudah: 9, Sedang: 12, Sulit: 9 },
      TIU: firstPattern ? { Mudah: 11, Sedang: 14, Sulit: 10 } : { Mudah: 10, Sedang: 14, Sulit: 11 },
      TKP: firstPattern ? { Mudah: 14, Sedang: 18, Sulit: 13 } : { Mudah: 13, Sedang: 18, Sulit: 14 }
    };
  }

  function questionGroupKey(question) {
    return question.variantGroup || `QUESTION-${question.id}`;
  }

  function selectLevelQuestions(categoryBank, level, amount, selectedGroups, figuralOnly = false, nonFiguralOnly = false) {
    const used = new Set(state.usedQuestionIds);
    const buckets = new Map();
    categoryBank.filter(question => question.level === level && (!figuralOnly || question.isFigural === true) && (!nonFiguralOnly || question.isFigural !== true)).forEach(question => {
      const key = questionGroupKey(question);
      if (!buckets.has(key)) buckets.set(key, { key, usedCount: 0, available: [] });
      const bucket = buckets.get(key);
      if (used.has(question.id)) bucket.usedCount++;
      else bucket.available.push(question);
    });
    const rankedGroups = shuffle([...buckets.values()])
      .filter(bucket => bucket.available.length && !selectedGroups.has(bucket.key))
      .sort((a, b) => a.usedCount - b.usedCount);
    const picked = [];
    for (const bucket of rankedGroups) {
      const question = shuffle(bucket.available)[0];
      picked.push(question);
      selectedGroups.add(bucket.key);
      if (picked.length === amount) break;
    }
    return picked;
  }

  function selectFreshExamQuestions(sessionIndex) {
    const blueprint = examLevelBlueprint(sessionIndex);
    const selected = [];
    const selectedGroups = new Set();
    const categories = ['TWK', 'TIU', 'TKP'];
    for (const category of categories) {
      const categoryBank = BANK.filter(question => question.category === category);
      const quota = blueprint[category];
      const figuralQuota = { Mudah: 2, Sedang: 2, Sulit: 1 };
      const groupCapacityIsEnough = () => Object.entries(quota).every(([level, amount]) => {
        const used = new Set(state.usedQuestionIds);
        const available = categoryBank.filter(question => question.level === level && !used.has(question.id));
        const remainingGroups = new Set(available.map(questionGroupKey));
        const remainingFiguralGroups = new Set(available.filter(question => question.isFigural === true).map(questionGroupKey));
        return remainingGroups.size >= amount && (category !== 'TIU' || remainingFiguralGroups.size >= (figuralQuota[level] || 0));
      });

      if (!groupCapacityIsEnough()) {
        state.usedQuestionIds = state.usedQuestionIds.filter(id => !String(id).startsWith(category));
      }

      for (const [level, amount] of Object.entries(quota)) {
        let picked = [];
        if (category === 'TIU') {
          const visualCount = { Mudah: 2, Sedang: 2, Sulit: 1 }[level] || 0;
          picked.push(...selectLevelQuestions(categoryBank, level, visualCount, selectedGroups, true, false));
        }
        picked.push(...selectLevelQuestions(categoryBank, level, amount - picked.length, selectedGroups, false, category === 'TIU'));
        if (picked.length < amount) {
          showToast(`Bank soal ${category} belum mencukupi untuk membuat sesi baru.`);
          return null;
        }
        selected.push(...picked);
        picked.forEach(question => state.usedQuestionIds.push(question.id));
      }
    }
    state.usedQuestionIds = [...new Set(state.usedQuestionIds)];
    return shuffle(selected);
  }

  function startExam() {
    if (state.exam) {
      const elapsed = Math.floor((Date.now() - state.exam.startedAt) / 1000);
      if (elapsed < state.exam.duration) {
        if (confirm('Kamu masih memiliki sesi tryout yang belum selesai. Lanjutkan sesi sebelumnya?')) { go('player'); startTimer(); renderExam(); return; }
        if (!confirm('Hapus sesi sebelumnya dan mulai tryout baru?')) return;
        state.exam = null;
      } else {
        submitExam(true); return;
      }
    }
    if (BANK.length < 110) { showToast('Bank soal belum lengkap. Periksa pemuatan questions.js.'); return; }
    const sessionIndex = state.examSessionsStarted;
    const questions = selectFreshExamQuestions(sessionIndex);
    if (!questions || questions.length !== 110) return;
    state.examSessionsStarted += 1;
    const chosenDuration = Number($('#examDuration')?.value || DURATION);
    state.exam = {
      questions, answers: {}, flags: [], currentIndex: 0,
      startedAt: Date.now(),
      duration: [DURATION, 130 * 60].includes(chosenDuration) ? chosenDuration : DURATION,
      bankVersion: Number(window.CPNS_BANK_META?.version || 1),
      sessionNumber: state.examSessionsStarted
    };
    persist(); go('player'); renderExam(); startTimer();
  }

  function remainingSeconds() {
    if (!state.exam) return DURATION;
    return Math.max(0, state.exam.duration - Math.floor((Date.now() - state.exam.startedAt) / 1000));
  }

  function formatTimer(seconds) {
    const mm = Math.floor(seconds / 60).toString().padStart(2, '0');
    const ss = (seconds % 60).toString().padStart(2, '0');
    return `${mm}:${ss}`;
  }

  function startTimer() {
    clearInterval(state.timerHandle);
    const tick = () => {
      if (!state.exam) { clearInterval(state.timerHandle); return; }
      const remaining = remainingSeconds();
      const timer = $('#examTimer');
      if (timer) { timer.textContent = formatTimer(remaining); timer.classList.toggle('warning', remaining <= 300); }
      if (remaining <= 0) { clearInterval(state.timerHandle); submitExam(true); }
    };
    tick(); state.timerHandle = setInterval(tick, 1000);
  }

  function examAnsweredCount() {
    return state.exam ? Object.keys(state.exam.answers).length : 0;
  }

  function renderExam() {
    if (!state.exam) { go('tryout'); return; }
    const exam = state.exam;
    const current = exam.currentIndex || 0;
    const question = exam.questions[current];
    const selected = exam.answers[question.id];
    const flagged = exam.flags.includes(question.id);
    const answeredCount = examAnsweredCount();

    $('#examProgressText').textContent = `Soal ${current + 1} dari ${exam.questions.length}`;
    $('#examAnsweredText').textContent = `${answeredCount} dijawab`;
    $('#navAnswered').textContent = `${answeredCount} dari ${exam.questions.length} terjawab`;
    $('#examProgressBar').style.width = `${(answeredCount / exam.questions.length) * 100}%`;

    const sectionNumber = current < 30 ? `TWK ${current + 1}/30` : current < 65 ? `TIU ${current - 29}/35` : `TKP ${current - 64}/45`;
    const choices = question.choices.map((choice, index) => question.isFigural
      ? `<button class="option-btn ra-figural-option ${selected === index ? 'selected' : ''}" data-exam-answer="${index}"><span class="option-key">${String.fromCharCode(65 + index)}</span><span class="ra-figural-option-visual">${renderFiguralSvg(choice.visual)}</span></button>`
      : `<button class="option-btn ${selected === index ? 'selected' : ''}" data-exam-answer="${index}"><span class="option-key">${String.fromCharCode(65 + index)}</span><span>${escapeHtml(choice.text)}</span></button>`).join('');

    $('#questionPanel').innerHTML = `<div class="question-header"><div class="question-number"><strong>${String(current + 1).padStart(2, '0')}</strong> / ${exam.questions.length} <span style="margin-left:8px;color:#c17b4a">${sectionNumber}</span></div><button class="flag-btn ${flagged ? 'active' : ''}" id="toggleFlag">${flagged ? '⚑ Ditandai' : '⚐ Tandai soal'}</button></div><div class="question-meta"><span class="question-tag">${question.category} · ${escapeHtml(question.topic)}</span><span class="level-tag">LEVEL ${question.level.toUpperCase()}</span></div><p class="question-text">${escapeHtml(question.question)}</p>${renderFiguralPrompt(question)}<div class="option-list ${question.isFigural ? 'ra-figural-option-list' : ''}">${choices}</div><div class="question-footer"><button class="btn btn-outline" id="examPrev" ${current === 0 ? 'disabled' : ''}>← Sebelumnya</button><button class="btn btn-primary" id="examNext">${current === exam.questions.length - 1 ? 'Periksa jawaban' : 'Selanjutnya'} →</button></div>`;
    $('#questionGrid').innerHTML = exam.questions.map((q, i) => `<button class="qnum ${i === current ? 'current' : ''} ${exam.answers[q.id] !== undefined ? 'answered' : ''} ${exam.flags.includes(q.id) ? 'flagged' : ''}" data-jump="${i}" aria-label="Soal ${i + 1}">${i + 1}</button>`).join('');
    const newTime = remainingSeconds();
    $('#examTimer').textContent = formatTimer(newTime);
    $('#examTimer').classList.toggle('warning', newTime <= 300);
    persist();
  }

  function submitExam(auto = false) {
    if (!state.exam) return;
    const unanswered = state.exam.questions.length - examAnsweredCount();
    if (!auto && unanswered > 0 && !confirm(`Masih ada ${unanswered} soal belum dijawab. Tetap selesaikan ujian?`)) return;
    if (!auto && !confirm('Kumpulkan jawaban dan lihat hasil tryout sekarang?')) return;
    clearInterval(state.timerHandle);
    const exam = state.exam;
    const result = calculateResult(exam, auto);
    state.history.unshift(result);
    state.history = state.history.slice(0, 30);
    state.lastResult = result;
    state.exam = null;
    state.reviewOpen = false;
    persist(); renderResult(); go('result');
    if (auto) showToast('Waktu habis. Jawaban dikumpulkan otomatis.');
  }

  function calculateResult(exam, auto) {
    const details = {
      TWK: { score: 0, max: 150, correct: 0, answered: 0 },
      TIU: { score: 0, max: 175, correct: 0, answered: 0 },
      TKP: { score: 0, max: 225, correct: 0, answered: 0 }
    };
    let total = 0;
    for (const question of exam.questions) {
      const selected = exam.answers[question.id];
      if (selected === undefined) continue;
      const earned = question.type === 'tkp' ? question.choices[selected].score : (selected === question.answer ? 5 : 0);
      details[question.category].score += earned;
      details[question.category].answered += 1;
      if (question.type === 'mc' && selected === question.answer) details[question.category].correct += 1;
      if (question.type === 'tkp' && earned === 5) details[question.category].correct += 1;
      total += earned;
    }
    const elapsed = Math.min(exam.duration, Math.floor((Date.now() - exam.startedAt) / 1000));
    return { id: `${Date.now()}`, date: new Date().toISOString(), total, details, answered: Object.keys(exam.answers).length, totalQuestions: exam.questions.length, elapsed, auto, questions: exam.questions, answers: exam.answers };
  }

  // Dashboard hasil simulasi CAT SKD
  function ensureResultDashboardStyles() {
    if (document.getElementById('ruangasn-result-dashboard-styles')) return;
    const style = document.createElement('style');
    style.id = 'ruangasn-result-dashboard-styles';
    style.textContent = `
      #page-result>.result-header,#page-result>.result-actions{display:none!important}
      .ra-result-toolbar{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;padding:0 0 18px;margin-bottom:20px;border-bottom:1px solid #e2e9f0}
      .ra-result-heading{flex:1;min-width:260px}.ra-result-breadcrumb{font-size:12px;font-weight:700;color:#708093;margin-bottom:9px;display:flex;gap:9px;align-items:center}
      .ra-result-breadcrumb button{border:0;background:none;padding:0;color:#52677e;font:inherit;cursor:pointer}
      .ra-result-heading h1{font:800 clamp(22px,2.5vw,34px)/1.2 Manrope,'DM Sans',sans-serif;letter-spacing:-1px;color:#172337;margin:0 0 12px}
      .ra-pass-badge{display:inline-flex;padding:6px 13px;border-radius:999px;background:#e8faf2;border:1px solid #b9ecd6;color:#167653;font-size:12px;font-weight:800}.ra-pass-badge.fail{background:#fff1ef;border-color:#f3c7c1;color:#ad4c42}
      .ra-result-actions,.ra-result-bottom-actions{display:flex;gap:9px;align-items:center;flex-wrap:wrap}
      .ra-result-btn{min-height:43px;padding:0 14px;border:1px solid #dce3eb;border-radius:999px;background:#fff;color:#4b5c70;font:700 12px 'DM Sans',sans-serif;display:inline-flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;box-shadow:0 2px 5px #1529410a}
      .ra-result-btn.primary{background:#121b2d;color:#fff;border-color:#121b2d}.ra-result-btn.certificate{background:#fffdf5;color:#8d6334;border-color:#ead9a2}
      .ra-result-grid{display:grid;grid-template-columns:minmax(300px,2fr) repeat(3,minmax(165px,1fr));gap:15px;align-items:stretch}
      .ra-result-card{position:relative;overflow:hidden;border:1px solid #e0e7ee;border-radius:20px;background:rgba(255,255,255,.96);box-shadow:0 7px 24px #1e3b590d;min-width:0}
      .ra-result-card:before{content:'';position:absolute;left:0;right:0;top:0;height:7px;background:var(--ra-accent,#178d70)}
      .ra-total-card{padding:25px 23px 18px;display:flex;flex-direction:column;min-height:355px}.ra-total-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
      .ra-kicker{font-size:12px;letter-spacing:.06em;text-transform:uppercase;font-weight:800;color:#91a0b1}.ra-trophy{width:62px;height:62px;border-radius:19px;display:grid;place-items:center;background:#edfbf5;border:1px solid #c6edde;color:#18815f;font-size:29px}
      .ra-total-score{font:800 clamp(48px,5vw,68px)/1 Manrope,'DM Sans',sans-serif;letter-spacing:-3px;color:#111b2d;margin:10px 0}.ra-total-score small{font:800 19px 'DM Sans',sans-serif;color:#98a5b4;letter-spacing:0}
      .ra-total-desc{font-size:13px;line-height:1.65;color:#526174;margin:0 0 21px}.ra-total-progress-meta{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:11px;color:#728092;font-weight:700;margin-bottom:8px}.ra-total-progress-meta strong{color:#172337}
      .ra-progress-track,.ra-subject-track,.ra-analysis-bar{height:10px;background:#edf1f5;border-radius:99px;overflow:hidden}.ra-progress-fill{height:100%;background:#15966e;border-radius:99px}
      .ra-total-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;margin-top:21px}.ra-total-stat{min-width:0;padding:11px 4px;border:1px solid #e7edf2;border-radius:14px;background:#fbfcfe;text-align:center}.ra-total-stat strong{display:block;font:800 20px Manrope,'DM Sans',sans-serif;color:#243448;white-space:nowrap}.ra-total-stat span{display:block;font-size:9px;font-weight:700;color:#778699;margin-top:4px}.ra-total-stat.good{background:#f0fbf6;border-color:#ccefe0}.ra-total-stat.good strong{color:#197b5b}.ra-total-stat.bad{background:#fff5f5;border-color:#f4dddd}.ra-total-stat.bad strong{color:#bd5265}
      .ra-subject-card{padding:25px 15px 15px;display:flex;flex-direction:column;min-height:355px}.ra-subject-top{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}.ra-subject-pill{border:1px solid color-mix(in srgb,var(--ra-accent) 28%,white);background:color-mix(in srgb,var(--ra-accent) 7%,white);border-radius:999px;padding:5px 11px;color:var(--ra-accent);font-size:12px;font-weight:800}.ra-pg-pill{background:#effbf5;color:#21805e;border-radius:999px;padding:5px 7px;font-size:9px;font-weight:800;white-space:nowrap}.ra-pg-pill.fail{background:#fff1ef;color:#b3544b}
      .ra-subject-name{font-size:13px;font-weight:800;line-height:1.35;color:#354357;margin:11px 0 21px;min-height:36px}.ra-subject-scoreline{display:flex;align-items:baseline;gap:5px;flex-wrap:wrap;margin-bottom:19px}.ra-subject-score{font:800 clamp(30px,3vw,40px)/1 Manrope,'DM Sans',sans-serif;letter-spacing:-1.5px;color:#152238}.ra-subject-max{font-size:13px;color:#9aa6b5;font-weight:800}.ra-pg-min{font-size:9px;color:#788697;font-weight:800;margin-left:auto}
      .ra-subject-progress-labels{display:flex;justify-content:space-between;gap:4px;color:#9aa6b5;font-size:9px;font-weight:700;margin-bottom:7px}.ra-subject-track{height:11px;position:relative}.ra-subject-fill{height:100%;border-radius:99px;background:var(--ra-accent)}.ra-pg-marker{position:absolute;top:-2px;bottom:-2px;width:2px;background:#172338;z-index:2}
      .ra-subject-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;border-top:1px solid #edf0f3;padding-top:13px;margin-top:auto}.ra-subject-stat{background:#f8fafc;border-radius:10px;padding:8px 2px;text-align:center}.ra-subject-stat strong{display:block;font:800 15px Manrope,'DM Sans',sans-serif;color:#3b4b5d}.ra-subject-stat span{font-size:8px;color:#7a8898;font-weight:700;display:block;margin-top:3px}.ra-subject-stat.good strong{color:#228464}.ra-subject-stat.bad strong{color:#c15e71}
      .ra-analysis-card{margin-top:16px;padding:21px 22px;border:1px solid #e0e7ee;border-radius:20px;background:rgba(255,255,255,.96);box-shadow:0 7px 24px #1e3b590a}.ra-analysis-heading{display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:18px}.ra-analysis-heading h2{font:800 17px/1.35 Manrope,'DM Sans',sans-serif;color:#172337;margin:0}.ra-analysis-heading p{font-size:10px;color:#8190a0;margin:0}.ra-analysis-rows{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:13px}.ra-analysis-item{border:1px solid #edf1f4;background:#fbfcfe;padding:13px;border-radius:14px}.ra-analysis-item-head{display:flex;justify-content:space-between;gap:8px;font-size:11px;font-weight:800;color:#435469;margin-bottom:10px}.ra-analysis-value{font:800 19px Manrope,'DM Sans',sans-serif;color:#1e3047}.ra-analysis-bar{height:8px;margin:7px 0 9px}.ra-analysis-bar i{display:block;height:100%;background:var(--ra-accent);border-radius:99px}.ra-analysis-note{font-size:9px;color:#7f8d9e;line-height:1.5}.ra-result-bottom-actions{margin:16px 0 8px}.ra-reference-note{font-size:10px;line-height:1.7;color:#8391a1;margin:13px 2px}.ra-result-alert{margin-top:13px;padding:14px 16px;border-radius:14px;background:#f3f8fd;border:1px solid #dceaf5;color:#5d7186;font-size:11px;line-height:1.65}
      #raCertificatePrint{display:none}
      #raCertificatePrint.ra-cert-overlay{position:fixed;inset:0;z-index:1000000;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(10,24,43,.76);backdrop-filter:blur(5px)}
      .ra-cert-modal{width:min(1120px,100%);max-height:calc(100dvh - 36px);display:flex;flex-direction:column;overflow:hidden;border-radius:18px;background:#eef2f6;box-shadow:0 24px 80px rgba(0,0,0,.28)}
      .ra-cert-toolbar{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:14px 17px;background:#fff;border-bottom:1px solid #e1e7ed}
      .ra-cert-toolbar-title{display:grid;gap:3px;color:#182b43}.ra-cert-toolbar-title strong{font:800 14px Manrope,'DM Sans',sans-serif}.ra-cert-toolbar-title span{font-size:10px;color:#78879a}
      .ra-cert-name-control{display:grid;gap:5px;min-width:190px;max-width:245px;flex:1;color:#52657b;font:700 10px 'DM Sans',sans-serif}
      .ra-cert-name-control input{width:100%;height:37px;box-sizing:border-box;border:1px solid #d8e1ea;border-radius:9px;padding:0 10px;background:#fff;color:#1d3149;font:600 12px 'DM Sans',sans-serif;outline:none}
      .ra-cert-name-control input:focus{border-color:#4389bb;box-shadow:0 0 0 3px rgba(67,137,187,.13)}
      .ra-cert-toolbar-actions{display:flex;align-items:center;justify-content:flex-end;gap:7px;flex-wrap:wrap}
      .ra-cert-tool-btn{min-height:37px;padding:0 12px;border:1px solid #d8e1ea;border-radius:9px;background:#fff;color:#40536a;font:700 11px 'DM Sans',sans-serif;cursor:pointer}
      .ra-cert-tool-btn.save-name{background:#edf8f3;border-color:#c5e8d8;color:#187452}
      .ra-cert-tool-btn.active{background:#eaf4fc;border-color:#8cbce0;color:#145c91}.ra-cert-tool-btn.print{background:#174c78;border-color:#174c78;color:#fff}.ra-cert-tool-btn.close{width:38px;padding:0;font-size:23px;line-height:1}
      .ra-cert-stage{min-height:0;overflow:auto;padding:24px;display:flex;align-items:flex-start;justify-content:center;background:#e8edf2}
      .ra-certificate-sheet{position:relative;isolation:isolate;overflow:hidden;flex:0 0 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;box-sizing:border-box;background:#fff;border:7px double #174c78;box-shadow:0 8px 30px rgba(21,42,65,.14);padding:clamp(22px,4vw,52px);text-align:center;color:#18304b;font-family:Georgia,serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
      .ra-cert-batik{position:absolute;inset:0;z-index:0;width:100%;height:100%;object-fit:cover;object-position:center;opacity:.19;pointer-events:none}
      .ra-cert-wash{position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(135deg,rgba(255,255,255,.18) 0%,rgba(231,241,253,.34) 48%,rgba(255,255,255,.22) 100%)}
      .ra-cert-content{position:relative;z-index:2;width:100%;display:flex;flex-direction:column;align-items:center;justify-content:center}
      .ra-cert-logo{display:block;width:clamp(112px,15vw,168px);height:52px;object-fit:contain;object-position:center;margin:0 auto 5px}
      .ra-cert-issued-label{font:800 9px Arial,sans-serif;letter-spacing:.19em;color:#607993;margin:11px 0 6px}
      .ra-cert-participant-name{display:inline-block;max-width:92%;min-width:min(340px,75%);margin:0 0 9px;padding:0 12px 7px;border-bottom:1px solid rgba(166,132,66,.62);color:#173d61;font:700 clamp(20px,2.6vw,29px)/1.18 Georgia,serif;overflow-wrap:anywhere}
      .ra-cert-avatar{display:block;width:clamp(48px,5.3vw,66px);height:clamp(48px,5.3vw,66px);margin:5px auto 7px;border-radius:50%;object-fit:cover;border:3px solid #fff;outline:1px solid rgba(35,91,132,.32);box-shadow:0 3px 12px rgba(24,55,82,.16);-webkit-print-color-adjust:exact;print-color-adjust:exact}.ra-cert-avatar[hidden]{display:none!important}.ra-cert-username{font:700 9px Arial,sans-serif;letter-spacing:.08em;color:#68819a;margin:-3px 0 8px}
      .ra-certificate-sheet.is-landscape{width:min(920px,calc(100vw - 90px));aspect-ratio:297/210}
      .ra-certificate-sheet.is-portrait{width:min(620px,calc(100vw - 58px));aspect-ratio:210/297;padding:clamp(24px,4vw,48px)}
      .ra-cert-brand{font:800 12px Arial,sans-serif;letter-spacing:4px;color:#2677ad;margin-bottom:13px}
      .ra-cert-title{font-size:clamp(22px,3.2vw,38px);line-height:1.15;font-weight:700;margin:0 0 7px;color:#18304b}
      .ra-cert-subtitle{font:700 11px Arial,sans-serif;letter-spacing:.04em;color:#718398}
      .ra-cert-divider{width:72%;height:1px;background:#c9d7e4;margin:18px 0}
      .ra-cert-message{font-size:14px;line-height:1.5;margin:0;color:#334b65}
      .ra-cert-score{font:800 clamp(42px,5vw,62px)/1 Arial,sans-serif;color:#165f99;margin:10px 0}
      .ra-cert-score small{font-size:19px;color:#74869a}
      .ra-cert-status{font:800 12px Arial,sans-serif;letter-spacing:.035em}
      .ra-cert-breakdown{display:flex;justify-content:center;gap:22px;flex-wrap:wrap;margin:18px 0;font:700 12px Arial,sans-serif;color:#304963}
      .ra-cert-date{font:11px Arial,sans-serif;color:#75869a;margin:5px 0 8px}
      .ra-cert-disclaimer{max-width:760px;font:10px/1.5 Arial,sans-serif;color:#91a0af;margin:0}
      .ra-certificate-sheet.is-portrait .ra-cert-logo{width:142px;height:46px;margin-bottom:3px}
      .ra-certificate-sheet.is-portrait .ra-cert-brand{font-size:10px;letter-spacing:3px;margin-bottom:12px}
      .ra-certificate-sheet.is-portrait .ra-cert-issued-label{margin:13px 0 6px;font-size:8px}
      .ra-certificate-sheet.is-portrait .ra-cert-participant-name{font-size:23px;margin-bottom:8px;min-width:min(280px,78%)}
      .ra-certificate-sheet.is-portrait .ra-cert-title{font-size:clamp(24px,4vw,34px);max-width:100%;margin-bottom:12px}
      .ra-certificate-sheet.is-portrait .ra-cert-subtitle{font-size:10px}
      .ra-certificate-sheet.is-portrait .ra-cert-divider{margin:27px 0}
      .ra-certificate-sheet.is-portrait .ra-cert-message{max-width:390px;font-size:14px}
      .ra-certificate-sheet.is-portrait .ra-cert-score{font-size:64px;margin:22px 0}
      .ra-certificate-sheet.is-portrait .ra-cert-status{max-width:330px;line-height:1.5}
      .ra-certificate-sheet.is-portrait .ra-cert-breakdown{display:grid;gap:11px;margin:28px 0;font-size:12px}
      .ra-certificate-sheet.is-portrait .ra-cert-date{margin-top:17px}
      @media(max-width:1150px){.ra-result-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.ra-total-card{grid-column:1/-1;min-height:0}.ra-subject-card{min-height:315px}}
      @media(max-width:700px){.ra-result-grid{grid-template-columns:1fr}.ra-total-card{grid-column:auto;padding:22px 17px}.ra-subject-card{min-height:0}.ra-result-actions{width:100%;justify-content:flex-start}.ra-result-btn{font-size:10px;min-height:39px;padding:0 10px}.ra-total-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.ra-analysis-rows{grid-template-columns:1fr}.ra-analysis-card{padding:17px 14px}.ra-subject-name{min-height:0;margin-bottom:14px}
        #raCertificatePrint.ra-cert-overlay{padding:0}.ra-cert-modal{height:100dvh;max-height:100dvh;border-radius:0}.ra-cert-toolbar{align-items:flex-start;padding:11px 12px}.ra-cert-name-control{width:100%;max-width:none;flex-basis:100%}.ra-cert-toolbar-actions{justify-content:flex-start;width:100%}.ra-cert-tool-btn{min-height:35px;padding:0 9px;font-size:10px}.ra-cert-tool-btn.close{margin-left:auto;width:35px}.ra-cert-stage{padding:14px}.ra-certificate-sheet.is-landscape{width:min(760px,calc(100vw - 28px))}.ra-certificate-sheet.is-portrait{width:min(500px,calc(100vw - 28px))}.ra-cert-logo{width:122px;height:42px}.ra-cert-brand{font-size:9px;letter-spacing:2px}.ra-cert-title{font-size:clamp(18px,5vw,27px)}.ra-cert-subtitle{font-size:9px}.ra-cert-divider{margin:10px 0}.ra-cert-issued-label{font-size:8px;margin:9px 0 5px}.ra-cert-participant-name{font-size:clamp(17px,4.2vw,23px);min-width:min(220px,75%);margin-bottom:7px}.ra-cert-message{font-size:11px}.ra-cert-score{font-size:42px}.ra-cert-status{font-size:9px}.ra-cert-breakdown{gap:9px;font-size:9px;margin:12px 0}.ra-cert-date,.ra-cert-disclaimer{font-size:8px}}
      @media print{
        html,body{width:100%!important;height:100%!important;margin:0!important;padding:0!important;overflow:hidden!important;background:#fff!important}
        body.ra-print-certificate *{visibility:hidden!important}
        body.ra-print-certificate #raCertificatePrint,body.ra-print-certificate #raCertificatePrint *{visibility:visible!important}
        body.ra-print-certificate #raCertificatePrint{display:block!important;position:fixed!important;inset:0!important;width:100%!important;height:100%!important;margin:0!important;padding:0!important;overflow:hidden!important;background:#fff!important;z-index:9999999!important}
        body.ra-print-certificate .ra-cert-modal{display:block!important;width:100%!important;height:100%!important;max-height:none!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;overflow:hidden!important;background:#fff!important}
        body.ra-print-certificate .ra-cert-toolbar{display:none!important}
        body.ra-print-certificate .ra-cert-stage{display:block!important;width:100%!important;height:100%!important;min-height:0!important;margin:0!important;padding:0!important;overflow:hidden!important;background:#fff!important}
        body.ra-print-certificate .ra-certificate-sheet{width:calc(100% - 18mm)!important;height:calc(100% - 18mm)!important;max-width:none!important;max-height:none!important;aspect-ratio:auto!important;margin:9mm!important;padding:12mm!important;box-shadow:none!important;overflow:hidden!important;break-inside:avoid!important;page-break-inside:avoid!important}
        body.ra-print-certificate .ra-certificate-sheet.is-portrait{padding:15mm 14mm!important}
        body.ra-print-certificate .ra-certificate-sheet.is-landscape{padding:11mm 14mm!important}
        body.ra-print-certificate .ra-cert-brand{font-size:11pt!important;margin-bottom:8mm!important}
        body.ra-print-certificate .ra-cert-title{font-size:27pt!important;line-height:1.12!important;margin:0 0 3mm!important}
        body.ra-print-certificate .ra-cert-subtitle{font-size:9pt!important}
        body.ra-print-certificate .ra-cert-divider{margin:7mm 0!important}
        body.ra-print-certificate .ra-cert-message{font-size:11pt!important}
        body.ra-print-certificate .ra-cert-score{font-size:49pt!important;margin:5mm 0!important}
        body.ra-print-certificate .ra-cert-status{font-size:10pt!important}
        body.ra-print-certificate .ra-cert-breakdown{gap:12mm!important;margin:7mm 0!important;font-size:10pt!important}
        body.ra-print-certificate .ra-cert-date{font-size:9pt!important;margin:3mm 0!important}
        body.ra-print-certificate .ra-cert-disclaimer{font-size:8pt!important;max-width:100%!important}
        body.ra-print-certificate .ra-cert-batik{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;object-fit:cover!important;opacity:.19!important}
        body.ra-print-certificate .ra-cert-wash{position:absolute!important;inset:0!important;background:linear-gradient(135deg,rgba(255,255,255,.18),rgba(231,241,253,.34),rgba(255,255,255,.22))!important}
        body.ra-print-certificate .ra-cert-content{position:relative!important;z-index:2!important;width:100%!important}
        body.ra-print-certificate .ra-cert-logo{width:42mm!important;height:14mm!important;object-fit:contain!important;margin:0 auto 1mm!important}
        body.ra-print-certificate .ra-cert-issued-label{font-size:8pt!important;margin:3mm 0 1.5mm!important}
        body.ra-print-certificate .ra-cert-participant-name{font-size:21pt!important;line-height:1.15!important;min-width:70%!important;max-width:92%!important;margin:0 0 2mm!important;padding:0 4mm 1.5mm!important}
        body.ra-print-certificate .ra-cert-avatar{width:18mm!important;height:18mm!important;margin:1mm auto 1.5mm!important;border-width:1mm!important}
        body.ra-print-certificate .ra-cert-username{font-size:7pt!important;margin:-.5mm 0 2mm!important}
        body.ra-print-certificate .ra-certificate-sheet.is-portrait .ra-cert-logo{width:39mm!important;height:13mm!important}
        body.ra-print-certificate .ra-certificate-sheet.is-portrait .ra-cert-issued-label{margin:3mm 0 1.5mm!important}
        body.ra-print-certificate .ra-certificate-sheet.is-portrait .ra-cert-participant-name{font-size:18pt!important;margin-bottom:1.5mm!important}
        body.ra-print-certificate .ra-certificate-sheet.is-portrait .ra-cert-avatar{width:16mm!important;height:16mm!important}
        body.ra-print-certificate .ra-certificate-sheet.is-portrait .ra-cert-title{font-size:24pt!important}
        body.ra-print-certificate .ra-certificate-sheet.is-portrait .ra-cert-divider{margin:10mm 0!important}
        body.ra-print-certificate .ra-certificate-sheet.is-portrait .ra-cert-score{font-size:53pt!important;margin:9mm 0!important}
        body.ra-print-certificate .ra-certificate-sheet.is-portrait .ra-cert-breakdown{display:grid!important;gap:4mm!important;margin:10mm 0!important}
      }
    `;
    document.head.appendChild(style);
  }

  function setCertificateOrientation(orientation) {
    const mode = orientation === 'portrait' ? 'portrait' : 'landscape';
    const overlay = document.getElementById('raCertificatePrint');
    const sheet = overlay?.querySelector('.ra-certificate-sheet');
    if (!overlay || !sheet) return;
    overlay.dataset.orientation = mode;
    sheet.classList.toggle('is-portrait', mode === 'portrait');
    sheet.classList.toggle('is-landscape', mode === 'landscape');
    overlay.querySelectorAll('[data-cert-orientation]').forEach(button => {
      const active = button.dataset.certOrientation === mode;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  function closeResultCertificate() {
    document.body.classList.remove('ra-print-certificate');
    document.getElementById('raCertificatePageRule')?.remove();
    document.getElementById('raCertificatePrint')?.remove();
  }

  function getCertificateParticipantName() {
    return String(window.RUANGASN_AUTH?.getFullName?.() || '').trim().replace(/\s+/g, ' ');
  }

  async function saveCertificateParticipantName(name, quiet = false) {
    const cleanName = String(name || '').trim().replace(/\s+/g, ' ').slice(0, 100);
    if (!cleanName) {
      showToast('Isi nama lengkap peserta terlebih dahulu.');
      return false;
    }
    try {
      if (!window.RUANGASN_AUTH?.saveFullName) throw new Error('Layanan profil akun belum siap. Muat ulang halaman.');
      const result = await window.RUANGASN_AUTH.saveFullName(cleanName);
      const nameNode = document.getElementById('raCertParticipantName');
      if (nameNode) nameNode.textContent = cleanName;
      const input = document.getElementById('raCertificateParticipantName');
      if (input) input.value = cleanName;
      if (!quiet) showToast(result?.savedToAccount ? 'Nama sertifikat tersimpan pada profil akun.' : 'Nama belum tersimpan pada akun.');
      return Boolean(result?.savedToAccount);
    } catch (error) {
      console.warn('[RuangASN certificate name]', error);
      if (!quiet) showToast(error?.message || 'Nama belum dapat disimpan. Periksa koneksi dan profil akun.');
      return false;
    }
  }

  function printResultCertificate() {
    const overlay = document.getElementById('raCertificatePrint');
    if (!overlay) return;
    const nameInput = overlay.querySelector('#raCertificateParticipantName');
    const participantName = String(nameInput?.value || '').trim().replace(/\s+/g, ' ');
    if (!participantName) {
      showToast('Masukkan nama peserta sebelum mencetak sertifikat.');
      nameInput?.focus();
      return;
    }
    // Sinkronkan nama sertifikat ke profil akun sebelum/selama dialog cetak.
    saveCertificateParticipantName(participantName, true);
    const orientation = overlay.dataset.orientation === 'portrait' ? 'portrait' : 'landscape';
    let pageRule = document.getElementById('raCertificatePageRule');
    if (!pageRule) {
      pageRule = document.createElement('style');
      pageRule.id = 'raCertificatePageRule';
      document.head.appendChild(pageRule);
    }
    pageRule.textContent = `@page { size: A4 ${orientation}; margin: 0; }`;
    document.body.classList.add('ra-print-certificate');
    window.print();
  }

  async function openResultCertificate(result) {
    ensureResultDashboardStyles();
    closeResultCertificate();
    let profile = null;
    try { profile = await window.RUANGASN_AUTH?.getProfileForCertificate?.(); }
    catch (error) { console.warn('[RuangASN certificate profile]', error); }
    const participantName = String(profile?.full_name || getCertificateParticipantName() || '').trim();
    const participantUsername = String(profile?.username || '').trim();
    const avatarUrl = String(profile?.avatar_url || '').trim();
    const node = document.createElement('section');
    node.id = 'raCertificatePrint';
    node.className = 'ra-cert-overlay';
    node.dataset.orientation = 'landscape';
    node.setAttribute('role', 'dialog');
    node.setAttribute('aria-modal', 'true');
    node.setAttribute('aria-label', 'Pratinjau sertifikat hasil simulasi');

    const pass = ['TWK','TIU','TKP'].every(key => result.details[key].score >= ({TWK:65,TIU:80,TKP:166}[key]));
    node.innerHTML = `
      <div class="ra-cert-modal">
        <header class="ra-cert-toolbar">
          <div class="ra-cert-toolbar-title">
            <strong>Pratinjau sertifikat</strong>
            <span>Pilih orientasi kertas A4 sebelum mencetak atau menyimpan PDF.</span>
          </div>
          <label class="ra-cert-name-control" for="raCertificateParticipantName">
            <span>Nama peserta pada sertifikat</span>
            <input id="raCertificateParticipantName" type="text" maxlength="100" autocomplete="name" placeholder="Masukkan nama lengkap" value="${escapeHtml(participantName)}">
          </label>
          <div class="ra-cert-toolbar-actions">
            <button type="button" class="ra-cert-tool-btn save-name" data-cert-action="save-name">Simpan nama</button>
            <button type="button" class="ra-cert-tool-btn" data-cert-orientation="portrait" aria-pressed="false">A4 Portrait</button>
            <button type="button" class="ra-cert-tool-btn active" data-cert-orientation="landscape" aria-pressed="true">A4 Landscape</button>
            <button type="button" class="ra-cert-tool-btn print" data-cert-action="print">Cetak / Simpan PDF</button>
            <button type="button" class="ra-cert-tool-btn close" data-cert-action="close" aria-label="Tutup pratinjau sertifikat" title="Tutup">×</button>
          </div>
        </header>
        <div class="ra-cert-stage">
          <article class="ra-certificate-sheet is-landscape">
            <img class="ra-cert-batik" src="assets/batik-korpri-certificate.webp" alt="" aria-hidden="true">
            <div class="ra-cert-wash" aria-hidden="true"></div>
            <div class="ra-cert-content">
              <img class="ra-cert-logo" src="assets/logo-ruangasn.webp" alt="Logo RuangASN">
              <div class="ra-cert-brand">TRYOUT SKD · CPNS 2026</div>
              <h1 class="ra-cert-title">SERTIFIKAT HASIL SIMULASI</h1>
              <div class="ra-cert-subtitle">TES SELEKSI KOMPETENSI DASAR CPNS</div>
              <div class="ra-cert-divider"></div>
              <div class="ra-cert-issued-label">DIBERIKAN KEPADA</div>
              <img class="ra-cert-avatar" id="raCertAvatar" src="${escapeHtml(avatarUrl)}" alt="Foto profil peserta" ${avatarUrl ? '' : 'hidden'}>
              <h2 class="ra-cert-participant-name" id="raCertParticipantName">${escapeHtml(participantName || 'LENGKAPI NAMA PROFIL')}</h2>
              <div class="ra-cert-username" id="raCertUsername" ${participantUsername ? '' : 'hidden'}>${participantUsername ? '@' + escapeHtml(participantUsername) : ''}</div>
              <p class="ra-cert-message">Telah menyelesaikan simulasi CAT SKD CPNS dengan hasil</p>
            <div class="ra-cert-score">${result.total}<small> / 550</small></div>
            <div class="ra-cert-status" style="color:${pass ? '#18835e' : '#b65a4f'}">${pass ? 'MEMENUHI SELURUH AMBANG BATAS SIMULASI' : 'BELUM MEMENUHI SELURUH AMBANG BATAS'}</div>
            <div class="ra-cert-breakdown">
              <span>TWK ${result.details.TWK.score}/150</span>
              <span>TIU ${result.details.TIU.score}/175</span>
              <span>TKP ${result.details.TKP.score}/225</span>
            </div>
              <p class="ra-cert-date">RuangASN · ${formatDate(result.date)}</p>
              <p class="ra-cert-disclaimer">Sertifikat penyelesaian simulasi latihan, bukan sertifikat kelulusan atau dokumen resmi BKN.</p>
            </div>
          </article>
        </div>
      </div>`;

    document.body.appendChild(node);
    const participantInput = node.querySelector('#raCertificateParticipantName');
    const participantPreview = node.querySelector('#raCertParticipantName');
    const participantAvatar = node.querySelector('#raCertAvatar');
    participantAvatar?.addEventListener('error', () => { participantAvatar.hidden = true; });
    participantInput?.addEventListener('input', () => {
      if (participantPreview) participantPreview.textContent = participantInput.value.trim() || 'NAMA PESERTA';
    });
    participantInput?.addEventListener('change', () => {
      const name = participantInput.value.trim();
      if (name) saveCertificateParticipantName(name, true);
    });
    node.addEventListener('click', event => {
      if (event.target === node) closeResultCertificate();
    });
    setCertificateOrientation('landscape');
    node.querySelector('[data-cert-action="close"]')?.focus();
  }

  async function shareResult(result) {
    const text = `Hasil Simulasi CAT SKD CPNS RuangASN: ${result.total}/550. TWK ${result.details.TWK.score}/150, TIU ${result.details.TIU.score}/175, TKP ${result.details.TKP.score}/225.`;
    if (navigator.share) {
      try { await navigator.share({ title: 'Hasil Simulasi CAT SKD CPNS · RuangASN', text }); }
      catch (error) { if (error?.name !== 'AbortError') showToast('Tidak dapat membuka fitur bagikan.'); }
      return;
    }
    try { await navigator.clipboard.writeText(text); showToast('Ringkasan hasil berhasil disalin.'); }
    catch { window.prompt('Salin ringkasan hasil:', text); }
  }

  function renderResult() {
    const result = state.lastResult;
    if (!result) return;
    ensureResultDashboardStyles();
    const thresholds = { TWK: 65, TIU: 80, TKP: 166 };
    const maximums = { TWK: 150, TIU: 175, TKP: 225 };
    const labels = { TWK: 'Tes Wawasan Kebangsaan', TIU: 'Tes Intelegensia Umum', TKP: 'Tes Karakteristik Pribadi' };
    const accents = { TWK: '#326be4', TIU: '#1295a8', TKP: '#e8a018' };
    const passed = Object.keys(thresholds).every(key => result.details[key].score >= thresholds[key]);
    const foundIndex = state.history.findIndex(item => String(item.id) === String(result.id));
    const resultNumber = foundIndex >= 0 ? foundIndex + 1 : state.history.length || 1;
    const totalPercent = Math.round(result.total / 550 * 100);

    const categoryCard = key => {
      const item = result.details[key], min = thresholds[key], max = maximums[key];
      const score = item.score, isPassed = score >= min;
      const extra = score - min, ratio = Math.min(100, Math.max(0, score / max * 100));
      const marker = min / max * 100;
      const totalQuestions = { TWK: 30, TIU: 35, TKP: 45 }[key];
      const blank = Math.max(0, totalQuestions - item.answered);
      const statA = key === 'TKP' ? item.correct : item.correct;
      const statB = Math.max(0, item.answered - item.correct);
      const statALabel = key === 'TKP' ? 'Bobot 5' : 'Benar';
      const statBLabel = key === 'TKP' ? 'Bobot 1–4' : 'Salah';

      return `<article class="ra-result-card ra-subject-card" style="--ra-accent:${accents[key]}">
        <div class="ra-subject-top"><span class="ra-subject-pill">${key}</span><span class="ra-pg-pill ${isPassed?'':'fail'}">${isPassed?`✓ +${extra} PG`:`Kurang ${Math.abs(extra)} PG`}</span></div>
        <h2 class="ra-subject-name">${labels[key]}</h2>
        <div class="ra-subject-scoreline"><strong class="ra-subject-score">${score}</strong><span class="ra-subject-max">/ ${max}</span><span class="ra-pg-min">Min. PG: ${min}</span></div>
        <div class="ra-subject-progress-labels"><span>0</span><span>PG ${min}</span><span>Maks ${max}</span></div>
        <div class="ra-subject-track"><div class="ra-subject-fill" style="width:${ratio}%"></div><i class="ra-pg-marker" style="left:${marker}%"></i></div>
        <div class="ra-subject-stats"><div class="ra-subject-stat good"><strong>${statA}</strong><span>${statALabel}</span></div><div class="ra-subject-stat ${statB?'bad':''}"><strong>${statB}</strong><span>${statBLabel}</span></div><div class="ra-subject-stat"><strong>${blank}</strong><span>Kosong</span></div></div>
      </article>`;
    };

    const categories = ['TWK','TIU','TKP'];
    const correctOrResponded = result.details.TWK.correct + result.details.TIU.correct + result.details.TKP.answered;
    const wrong = (result.details.TWK.answered - result.details.TWK.correct) + (result.details.TIU.answered - result.details.TIU.correct);
    const blank = Math.max(0, result.totalQuestions - result.answered);

    const scoreBars = categories.map(key => {
      const item = result.details[key], max = maximums[key];
      const percent = Math.round(item.score / max * 100);
      const note = key === 'TKP'
        ? `Bobot rata-rata ${(item.answered ? item.score / item.answered : 0).toFixed(2)} dari 5 · ${item.answered}/45 respons`
        : `Ketepatan ${item.answered ? Math.round(item.correct / item.answered * 100) : 0}% · ${item.correct}/${item.answered} benar`;
      return `<div class="ra-analysis-item" style="--ra-accent:${accents[key]}"><div class="ra-analysis-item-head"><span>${key}</span><span class="ra-analysis-value">${percent}%</span></div><div class="ra-analysis-bar"><i style="width:${percent}%"></i></div><div class="ra-analysis-note">${note}</div></div>`;
    }).join('');

    const summary = passed
      ? 'Selamat! Ketiga subtes telah memenuhi nilai ambang batas simulasi SKD CPNS.'
      : 'Masih ada subtes yang belum mencapai ambang batas. Periksa nilai per bagian dan gunakan pembahasan untuk menentukan fokus belajar berikutnya.';

    $('#resultContent').innerHTML = `
      <header class="ra-result-toolbar"><div class="ra-result-heading">
        <div class="ra-result-breadcrumb"><button data-result-action="retry">‹ Tryout SKD</button><span>/</span><span>Hasil &amp; Evaluasi #${resultNumber}</span></div>
        <h1>Laporan Hasil Simulasi CAT SKD CPNS</h1>
        <span class="ra-pass-badge ${passed?'':'fail'}">${passed?'✓ LULUS PASSING GRADE':'! BELUM LULUS PASSING GRADE'}</span>
      </div><div class="ra-result-actions">
        <button class="ra-result-btn primary" data-result-action="review">▤ Lihat Pembahasan Soal</button>
        <button class="ra-result-btn certificate" data-result-action="certificate">♙ Sertifikat</button>
        <button class="ra-result-btn" data-result-action="share">↗ Bagikan</button>
        <button class="ra-result-btn" data-result-action="retry">↻ Coba Lagi</button>
      </div></header>

      <section class="ra-result-grid" aria-label="Ringkasan hasil tryout">
        <article class="ra-result-card ra-total-card" style="--ra-accent:#14936d">
          <div class="ra-total-head"><div><div class="ra-kicker">Skor Kumulatif SKD CPNS</div><div class="ra-total-score">${result.total}<small> / 550</small></div></div><div class="ra-trophy">🏆</div></div>
          <p class="ra-total-desc">${summary}</p>
          <div class="ra-total-progress-meta"><span>Persentase Capaian Skor Total</span><strong>${totalPercent}% · ${passed?'3/3 Subtes Lulus PG':'Perlu Evaluasi Passing Grade'}</strong></div>
          <div class="ra-progress-track"><div class="ra-progress-fill" style="width:${totalPercent}%"></div></div>
          <div class="ra-total-stats"><div class="ra-total-stat good"><strong>${correctOrResponded}</strong><span>Benar / Respons TKP</span></div><div class="ra-total-stat bad"><strong>${wrong}</strong><span>Salah</span></div><div class="ra-total-stat"><strong>${blank}</strong><span>Kosong</span></div><div class="ra-total-stat"><strong>${formatTimer(result.elapsed)}</strong><span>Durasi</span></div></div>
        </article>${categoryCard('TWK')}${categoryCard('TIU')}${categoryCard('TKP')}
      </section>

      <section class="ra-analysis-card" id="raResultAnalysis"><div class="ra-analysis-heading"><h2>⌁ Analisis Rasio Capaian Skor &amp; Ketepatan per Subtes</h2><p>TWK &amp; TIU: benar +5 · TKP: skala bobot 1–5 poin</p></div><div class="ra-analysis-rows">${scoreBars}</div></section>
      <div class="ra-result-bottom-actions"><button class="ra-result-btn" data-result-action="review">▤ Tinjau semua pembahasan</button><button class="ra-result-btn" data-result-action="analysis">▥ Analitik hasil</button><button class="ra-result-btn" data-result-action="dashboard">⌂ Dashboard</button></div>
      <p class="ra-reference-note"><b>Ambang batas simulasi kebutuhan umum:</b> TWK 65, TIU 80, dan TKP 166. Hasil ini merupakan evaluasi dari bank soal latihan RuangASN, bukan dokumen hasil resmi BKN. Ketentuan seleksi, ambang batas, serta kelulusan akhir tetap mengikuti pengumuman dan peraturan resmi untuk formasi yang dilamar.</p>
      <div class="ra-result-alert">${passed?'Ketiga skor telah melewati ambang batas. Tetap tingkatkan konsistensi dan ketepatan agar posisi kompetitif saat seleksi.':'Fokuskan latihan pada subtes yang belum mencapai passing grade. Pelajari pembahasan, catat pola kesalahan, kemudian ulangi latihan dengan variasi soal.'}</div>`;
    $('#reviewContent').innerHTML = '';
  }

  function renderFullReview() {
    const result = state.lastResult;
    const html = result.questions.map((question, i) => {
      const selected = result.answers[question.id];
      const hasAnswer = selected !== undefined;
      const earned = hasAnswer ? (question.type === 'tkp' ? question.choices[selected].score : (selected === question.answer ? 5 : 0)) : 0;
      const right = question.type === 'tkp' ? earned >= 4 : hasAnswer && selected === question.answer;
      const chosen = hasAnswer ? question.choices[selected].text : 'Tidak dijawab';
      return `<article class="panel review-item"><div class="question-meta"><span class="question-tag">${question.category} · ${escapeHtml(question.topic)}</span><span class="level-tag">Soal ${i + 1} · ${earned} poin</span></div><h4>${escapeHtml(question.question)}</h4>${renderFiguralPrompt(question)}${renderFiguralChoiceList(question, selected, true)}<div class="review-answer ${right ? 'good' : 'bad'}"><b>Jawabanmu:</b> ${escapeHtml(chosen)}</div>${question.type === 'mc' ? `<div class="review-answer good"><b>Kunci jawaban:</b> ${escapeHtml(question.choices[question.answer].text)}</div>` : `<div class="review-answer good"><b>Bobot tertinggi:</b> ${escapeHtml(question.choices.reduce((best, choice) => choice.score > best.score ? choice : best, question.choices[0]).text)}</div>`}<p style="font-size:9px;line-height:1.7;color:#788697">${escapeHtml(question.explanation)}</p></article>`;
    }).join('');
    $('#reviewContent').innerHTML = `<div class="section-heading"><div><div class="eyebrow">EVALUASI JAWABAN</div><h2>Pembahasan seluruh soal</h2></div><span class="muted small">${result.questions.length} soal</span></div><div class="review-content">${html}</div>`;
    $('#reviewContent').scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('#reviewAnswers').textContent = 'Pembahasan terbuka';
  }

  function renderExamPreview() {
    const latest = state.history[0];
    $('#examHistoryPreview').innerHTML = latest ? `<div class="panel" style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 17px"><div><div class="eyebrow">TRYOUT TERAKHIR</div><strong style="font-family:Manrope,sans-serif;font-size:15px">Skor ${latest.total}/550</strong><div style="font-size:8px;color:#929dab;margin-top:3px">${formatDate(latest.date)}</div></div><button class="btn btn-outline" data-page="riwayat">Lihat riwayat →</button></div>` : '';
  }

  function renderHistory() {
    const history = state.history;
    const best = history.reduce((max, item) => Math.max(max, item.total), 0);
    const average = history.length ? Math.round(history.reduce((sum, item) => sum + item.total, 0) / history.length) : 0;
    $('#historySummary').innerHTML = `<div class="panel"><strong>${history.length}</strong><span>Total tryout selesai</span></div><div class="panel"><strong>${history.length ? best : '—'}</strong><span>Skor tertinggi</span></div><div class="panel"><strong>${history.length ? average : '—'}</strong><span>Rata-rata skor</span></div>`;
    if (!history.length) {
      $('#historyList').innerHTML = `<div class="history-empty"><strong>Belum ada riwayat tryout</strong>Kerjakan simulasi 110 soal untuk mulai merekam hasil belajarmu.<br><br><button class="btn btn-primary" data-page="tryout">Mulai tryout →</button></div>`;
      return;
    }
    $('#historyList').innerHTML = history.map((item, index) => `<div class="history-row"><div class="history-date"><strong>${index === 0 ? 'Tryout terbaru' : `Tryout #${history.length - index}`}</strong><small>${formatDate(item.date)}</small></div><div class="history-data"><span>Total skor</span><strong>${item.total}/550</strong></div><div class="history-data"><span>TWK</span><strong>${item.details.TWK.score}/150</strong></div><div class="history-data"><span>TIU · TKP</span><strong>${item.details.TIU.score} · ${item.details.TKP.score}</strong></div><button class="btn btn-outline" data-history-review="${item.id}">Lihat hasil</button></div>`).join('');
  }

  // Delegasi event agar seluruh elemen dinamis tetap interaktif
  document.addEventListener('click', event => {
    const resultAction = event.target.closest('[data-result-action]');
    if (resultAction) {
      const action = resultAction.dataset.resultAction;
      if (action === 'review') { renderFullReview(); return; }
      if (action === 'certificate' && state.lastResult) { openResultCertificate(state.lastResult).catch(error => showToast(error?.message || 'Sertifikat belum dapat dibuka.')); return; }
      if (action === 'share' && state.lastResult) { shareResult(state.lastResult); return; }
      if (action === 'retry') { go('tryout'); return; }
      if (action === 'analysis') { $('#raResultAnalysis')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      if (action === 'dashboard') { go('home'); return; }
    }

    const pageButton = event.target.closest('[data-page]');
    if (pageButton) { event.preventDefault(); go(pageButton.dataset.page); return; }
    const navButton = event.target.closest('.nav-item');
    if (navButton) { go(navButton.dataset.page); return; }
    const materialButton = event.target.closest('[data-material]');
    if (materialButton) { go('materi'); renderMaterial(materialButton.dataset.material); return; }
    const practiceCategory = event.target.closest('[data-practice-category]');
    if (practiceCategory) { go('latihan'); $('#practiceCategory').value = practiceCategory.dataset.practiceCategory; startPractice(practiceCategory.dataset.practiceCategory, 'ALL', 10, $('#practiceDuration')?.value); return; }

    const answerButton = event.target.closest('[data-practice-answer]');
    if (answerButton && state.practice) {
      const question = state.practice.questions[state.practice.index];
      if (state.practice.answers[question.id] === undefined) {
        state.practice.answers[question.id] = Number(answerButton.dataset.practiceAnswer);
        renderPracticeQuestion();
      }
      return;
    }

    if (event.target.closest('#practicePrev') && state.practice) { state.practice.index = Math.max(0, state.practice.index - 1); renderPracticeQuestion(); return; }
    if (event.target.closest('#practiceNext') && state.practice) {
      if (state.practice.answers[state.practice.questions[state.practice.index].id] === undefined) return;
      if (state.practice.index === state.practice.questions.length - 1) finishPractice();
      else { state.practice.index++; renderPracticeQuestion(); }
      return;
    }
    if (event.target.closest('#practiceReview')) { renderPracticeReview(); return; }
    if (event.target.closest('#practiceAgain')) {
      clearInterval(state.practiceTimerHandle);
      state.practiceTimerHandle = null;
      state.practice = null;
      $('#practiceArea').innerHTML = '';
      $('#practiceCategory').focus();
      return;
    }

    if (event.target.closest('#beginExam')) { startExam(); return; }
    if (event.target.closest('#toggleFlag') && state.exam) {
      const id = state.exam.questions[state.exam.currentIndex || 0].id;
      state.exam.flags = state.exam.flags.includes(id) ? state.exam.flags.filter(x => x !== id) : [...state.exam.flags, id];
      renderExam();
      return;
    }

    const examAnswer = event.target.closest('[data-exam-answer]');
    if (examAnswer && state.exam) {
      const q = state.exam.questions[state.exam.currentIndex || 0];
      state.exam.answers[q.id] = Number(examAnswer.dataset.examAnswer);
      renderExam();
      return;
    }

    const jump = event.target.closest('[data-jump]');
    if (jump && state.exam) { state.exam.currentIndex = Number(jump.dataset.jump); renderExam(); return; }
    if (event.target.closest('#examPrev') && state.exam) { state.exam.currentIndex = Math.max(0, (state.exam.currentIndex || 0) - 1); renderExam(); return; }
    if (event.target.closest('#examNext') && state.exam) { state.exam.currentIndex = Math.min(state.exam.questions.length - 1, (state.exam.currentIndex || 0) + 1); renderExam(); return; }
    if (event.target.closest('#submitExam')) { submitExam(false); return; }

    if (event.target.closest('#exitExam')) {
      if (confirm('Keluar dan membatalkan sesi tryout yang sedang berjalan? Jawaban sesi ini tidak akan dihitung.')) {
        clearInterval(state.timerHandle);
        state.exam = null;
        persist();
        go('tryout');
      }
      return;
    }

    if (event.target.closest('#reviewAnswers')) { renderFullReview(); return; }
    if (event.target.closest('#clearHistory')) {
      if (confirm('Hapus seluruh riwayat tryout yang tersimpan di perangkat ini?')) {
        state.history = [];
        state.lastResult = null;
        persist();
        renderHistory();
        updateDashboard();
        showToast('Riwayat tryout dihapus.');
      }
      return;
    }

    const historyButton = event.target.closest('[data-history-review]');
    if (historyButton) {
      const item = state.history.find(row => String(row.id) === String(historyButton.dataset.historyReview));
      if (item) {
        state.lastResult = item;
        persist();
        renderResult();
        go('result');
      }
      return;
    }
  });

  $('#startPractice').addEventListener('click', () => startPractice($('#practiceCategory').value, $('#practiceLevel').value, Number($('#practiceCount').value), $('#practiceDuration').value));
  $('#mobileMenu').addEventListener('click', () => setSidebarOpen(!$('#sidebar').classList.contains('open')));
  $('#sidebarClose')?.addEventListener('click', closeSidebar);
  $('#sidebarBackdrop')?.addEventListener('click', closeSidebar);

  document.addEventListener('click', event => {
    const orientationButton = event.target.closest('[data-cert-orientation]');
    if (orientationButton) {
      setCertificateOrientation(orientationButton.dataset.certOrientation);
      return;
    }
    const certificateAction = event.target.closest('[data-cert-action]');
    if (!certificateAction) return;
    if (certificateAction.dataset.certAction === 'close') closeResultCertificate();
    if (certificateAction.dataset.certAction === 'save-name') {
      const name = document.getElementById('raCertificateParticipantName')?.value || '';
      saveCertificateParticipantName(name, false);
      const preview = document.getElementById('raCertParticipantName');
      if (preview) preview.textContent = String(name).trim() || 'NAMA PESERTA';
    }
    if (certificateAction.dataset.certAction === 'print') printResultCertificate();
  });

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (document.getElementById('raCertificatePrint')) {
      closeResultCertificate();
      return;
    }
    if ($('#sidebar')?.classList.contains('open')) closeSidebar();
  });

  window.addEventListener('afterprint', () => {
    document.body.classList.remove('ra-print-certificate');
    document.getElementById('raCertificatePageRule')?.remove();
  });
  $('#todayLabel').textContent = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()).toUpperCase();

  window.addEventListener('beforeunload', persist);

  if (state.exam) {
    if (remainingSeconds() <= 0) submitExam(true);
    else { renderExam(); startTimer(); }
  }

  renderMaterial('TWK');
  updateDashboard();
  renderHistory();
  renderExamPreview();
  // Terima progres hasil gabungan dari Supabase tanpa memuat ulang halaman.
  window.addEventListener('ruangasn:progress-hydrated', (event) => {
    const data = event.detail && typeof event.detail === 'object'
      ? event.detail
      : safeParse(localStorage.getItem(STORE_KEY), {});

    state.exam = data.activeExam || null;
    state.lastResult = data.lastResult || null;
    state.history = Array.isArray(data.history) ? data.history : [];
    state.materialSeen = Array.isArray(data.materialSeen) ? data.materialSeen : [];
    state.practiceCount = Number(data.practiceCount || 0);
    state.practiceCorrect = Number(data.practiceCorrect || 0);
    state.usedQuestionIds = Array.isArray(data.usedQuestionIds) ? data.usedQuestionIds : [];
    state.examSessionsStarted = Number(data.examSessionsStarted || 0);

    updateDashboard();
    renderHistory();
    renderExamPreview();
    if (state.page === 'result' && state.lastResult) renderResult();
    if (state.page === 'player' && state.exam) renderExam();
    if (state.page === 'player' && !state.exam) go('tryout');
  });
})();
