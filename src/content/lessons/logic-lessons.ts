export interface LogicLessonCard {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  explanation: string;
  analogy: string;
  cppExample: string;
  keyTakeaway: string;
}

export const LOGIC_LESSON_CARDS: LogicLessonCard[] = [
  {
    id: 'logic-lesson-1',
    order: 1,
    title: 'Apa Itu Percabangan if / else?',
    subtitle: 'Bagaimana komputer mengambil keputusan dari kondisi true atau false',
    explanation:
      'Dalam program, komputer tidak selalu menjalankan semua baris kode dari atas ke bawah. Dengan pernyataan if-else, komputer mengecek sebuah kondisi dulu: jika benar (true) ia masuk ke jalur IF, jika salah (false) ia berbelok ke jalur ELSE.',
    analogy:
      'Bayangkan jembatan bercabang di taman bermain: di persimpangan ada petugas gerbang yang membelokkan pengunjung ke Perosotan Oranye (IF) atau Perosotan Toska (ELSE) sesuai syarat.',
    cppExample: `int tinggiBadan = 135;

if (tinggiBadan >= 120) {
    // Dijalankan jika syarat TRUE
    naikPerosotanOranye();
} else {
    // Dijalankan jika syarat FALSE
    keAreaTungguToska();
}`,
    keyTakeaway:
      'Di C++, kondisi di dalam tanda kurung if (...) selalu dievaluasi menjadi boolean: true atau false.',
  },
  {
    id: 'logic-lesson-2',
    order: 2,
    title: 'Operator Perbandingan & Logika (&&, ||, !)',
    subtitle: 'Menggabungkan lebih dari satu syarat sekaligus',
    explanation:
      'Sering kali satu syarat saja belum cukup. Operator && (AND / DAN) mewajibkan SEMUA syarat bernilai true. Operator || (OR / ATAU) cukup salah satu saja true. Sedangkan ! (NOT / BUKAN) membalik true jadi false, dan false jadi true.',
    analogy:
      'Pakai && itu seperti syarat ketat: "Harus cukup tinggi DAN punya tiket". Pakai || itu seperti syarat longgar: "Boleh cukup tinggi ATAU punya tiket VIP".',
    cppExample: `// && (DAN): keduanya harus true
bool lolosKetat = (tinggiBadan >= 120) && punyaTiket;

// || (ATAU): cukup salah satu true
bool lolosLonggar = (tinggiBadan >= 120) || punyaTiket;

// ! (BUKAN): membalik nilai boolean
bool tanpaTiket = !punyaTiket;`,
    keyTakeaway:
      'Kesalahan paling umum pemula SMK adalah tertukar antara && dan ||. Cek satu per satu kondisi kiri dan kanannya dulu!',
  },
  {
    id: 'logic-lesson-3',
    order: 3,
    title: 'Membaca Jalur Eksekusi Secara Langsung',
    subtitle: 'Amati gerbang pengarah dan bola uji di taman 3D',
    explanation:
      'Setiap kali kamu mengubah tinggiBadan, mengganti operator >= / && / ||, atau membalik punyaTiket, komputer langsung menghitung ulang kondisi kiri, kondisi kanan, lalu hasil akhirnya.',
    analogy:
      'Saat kristal sinyal di atas jembatan menyala HIJAU (true), gerbang mengarah ke Perosotan Oranye (IF). Saat menyala MERAH (false), gerbang membelok ke Perosotan Toska (ELSE).',
    cppExample: `if (tinggiBadan >= 120 && punyaTiket) {
    // Hanya dieksekusi jika KIRI true DAN KANAN true
    status = "Jalur IF (TRUE)";
} else {
    // Dieksekusi untuk semua kasus lainnya
    status = "Jalur ELSE (FALSE)";
}`,
    keyTakeaway:
      'Setelah paham alurnya, ayo pindah ke tab Experiment untuk langsung memutar tuas logika dan melihat bola meluncur!',
  },
];
