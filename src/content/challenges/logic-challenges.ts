import { LogicChallengeMission } from '@/types/learning';

export const LOGIC_CHALLENGE_MISSIONS: LogicChallengeMission[] = [
  {
    id: 'logic-m1-and-gate',
    order: 1,
    title: 'Misi 1: Buka Gerbang Ketat (&&)',
    prompt:
      'Pengunjung ingin naik wahana utama (Jalur IF / Oranye) dengan aturan ketat: tinggi minimal 120 cm DAN wajib punya tiket.',
    scenario:
      'Atur tinggiBadan minimal 120, pastikan operator perbandingan ">=" dan operator logika "&&", serta punyaTiket = true (tanpa negasi !).',
    hint: 'Geser tinggiBadan ke 120 atau lebih, pilih operator &&, lalu aktifkan punyaTiket = true dan matikan negasi (!).',
    targetDescription:
      'tinggiBadan >= 120 && punyaTiket harus bernilai TRUE (masuk Jalur IF).',
    successExplanation:
      'Mantap! Karena tinggiBadan >= 120 bernilai true DAN punyaTiket juga true, operator && menghasilkan true sehingga gerbang membuka Jalur IF (Perosotan Oranye)!',
    presetState: {
      tinggiBadan: 105,
      comparisonOp: '>=',
      logicalOp: '&&',
      punyaTiket: false,
      negateTicket: false,
    },
  },
  {
    id: 'logic-m2-or-gate',
    order: 2,
    title: 'Misi 2: Jalur Khusus Operator ATAU (||)',
    prompt:
      'Ada pengunjung bertinggi 100 cm (kurang dari 120 cm), tapi ia sudah membawa tiket khusus (punyaTiket = true). Buat kondisinya meloloskan pengunjung ini ke Jalur IF!',
    scenario:
      'Dengan tinggiBadan tetap di bawah 120 cm (misal 100 cm), operator ">=", dan punyaTiket = true, ganti operator logika menjadi || (ATAU) agar hasilnya TRUE.',
    hint: 'Biarkan tinggiBadan di bawah 120 cm dan punyaTiket = true (tanpa !), lalu klik tombol operator || (ATAU).',
    targetDescription:
      'tinggiBadan < 120, perbandingan ">=", punyaTiket = true, operator "||" -> Jalur IF (TRUE).',
    successExplanation:
      'Keren! Walaupun syarat kiri (tinggiBadan >= 120) bernilai false, operator || (ATAU) tetap menghasilkan true selama syarat kanan (punyaTiket) bernilai true!',
    presetState: {
      tinggiBadan: 100,
      comparisonOp: '>=',
      logicalOp: '&&',
      punyaTiket: true,
      negateTicket: false,
    },
  },
  {
    id: 'logic-m3-else-branch',
    order: 3,
    title: 'Misi 3: Arahkan ke Jalur ELSE dengan Negasi (!)',
    prompt:
      'Sekarang saatnya uji jalur pengaman ELSE (Perosotan Toska)! Pengunjung sudah tinggi (140 cm) dan punya tiket (true), tapi kita ingin menguji efek operator ! (NOT).',
    scenario:
      'Pertahankan tinggiBadan >= 120, operator "&&", dan punyaTiket = true, lalu aktifkan negasi "!punyaTiket" sehingga kondisi menjadi FALSE dan bola belok ke Jalur ELSE!',
    hint: 'Pastikan operator logika &&, tinggiBadan >= 120, punyaTiket = true, lalu aktifkan saklar Negasi (!punyaTiket).',
    targetDescription:
      'Operator && + tinggiBadan >= 120 + punyaTiket = true + !punyaTiket aktif -> Jalur ELSE (FALSE).',
    successExplanation:
      'Tepat sekali! Operator ! membalik punyaTiket (true) menjadi false. Di dalam operasi &&, true && false menghasilkan false, sehingga program otomatis menjalankan blok ELSE!',
    presetState: {
      tinggiBadan: 140,
      comparisonOp: '>=',
      logicalOp: '&&',
      punyaTiket: true,
      negateTicket: false,
    },
  },
];
