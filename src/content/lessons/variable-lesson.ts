import { CppDataType, VariableSlotId } from '@/types/learning';

export interface LessonConceptCard {
  id: string;
  stepNumber: string;
  title: string;
  subtitle: string;
  focusSlotId: VariableSlotId;
  explanation: string;
  analogy: string;
  cppCode: string;
  keyTakeaway: string;
}

export const VARIABLE_LESSON_CARDS: LessonConceptCard[] = [
  {
    id: 'concept-what-is-variable',
    stepNumber: '01',
    title: 'Apa Itu Variabel?',
    subtitle: 'Wahana Berlabel Tempat Menyimpan Data di Memori',
    focusSlotId: 'score',
    explanation:
      'Bayangkan memori komputer seperti taman bermain yang memiliki beberapa wahana penyimpanan. Agar kita bisa memeriksa atau mengubah nilai di wahana tersebut lewat kode program, setiap wahana diberi papan nama. Di pemrograman C++, wadah berlabel ini disebut Variabel.',
    analogy:
      'Wahana Menara = Alamat Memori | Papan Nama = Identifier (score) | Tinggi Tiang Kuning = Nilai Data (25)',
    cppCode: 'int score = 25;\n// Tipe: int | Nama: score | Nilai: 25',
    keyTakeaway:
      'Variabel menghubungkan sebuah nama yang mudah kita ingat dengan nilai data yang disimpan di memori komputer.',
  },
  {
    id: 'concept-data-types',
    stepNumber: '02',
    title: 'Mengapa Harus Ada Tipe Data?',
    subtitle: 'Menentukan Jenis Wahana: int, float, string, dan bool',
    focusSlotId: 'speed',
    explanation:
      'Setiap wahana di taman dirancang untuk satu jenis permainan. Di C++, kita wajib menentukan apakah sebuah variabel berisi angka bulat (int), kecepatan putar desimal (float), papan nama huruf (string), atau palang gerbang buka/tutup (bool). Aturan ini disebut Tipe Data.',
    analogy:
      'Menara perosotan skor (int) hanya menghitung angka bulat, sedangkan komidi putar (float) bisa berputar dengan kecepatan desimal seperti 2.5 putaran/detik.',
    cppCode:
      'int score = 25;             // Bilangan bulat\nfloat thrusterSpeed = 2.5f; // Angka desimal\nstring pilotName = "RPL";   // Teks karakter\nbool isPortalReady = true;  // Logika Buka/Tutup',
    keyTakeaway:
      'Tipe data menentukan ukuran memori dan bagaimana nilai tersebut diolah di dalam C++.',
  },
  {
    id: 'concept-assignment-mutation',
    stepNumber: '03',
    title: 'Mengubah Nilai (Assignment)',
    subtitle: 'Bagaimana Nilai Baru Menggantikan Nilai Lama',
    focusSlotId: 'isPortalReady',
    explanation:
      'Tanda sama dengan (=) di C++ adalah perintah Assignment: "masukkan nilai di sebelah kanan ke dalam variabel di sebelah kiri". Saat nilai baru dimasukkan, nilai lama otomatis digantikan dan wahana 3D langsung berubah mengikuti nilai terbaru.',
    analogy:
      'Saat kamu mengubah score = 100;, tinggi tiang kuning pada menara perosotan langsung naik penuh menggantikan posisi angka 25 yang lama.',
    cppCode:
      'int score = 10; // Nilai awal adalah 10\nscore = 25;     // Nilai lama (10) diganti menjadi 25',
    keyTakeaway:
      'Sebuah variabel hanya menyimpan satu nilai terbaru pada satu waktu. Saat diubah, nilai sebelumnya digantikan.',
  },
];

export const DATA_TYPE_REFERENCE: Record<
  CppDataType,
  { badge: string; syntaxExample: string; summary: string; visualRule: string }
> = {
  int: {
    badge: 'int (Bilangan Bulat)',
    syntaxExample: 'int score = 100;',
    summary: 'Angka bulat positif, negatif, atau nol tanpa koma.',
    visualRule: 'Menara Perosotan: tiang kuning naik-turun sesuai angka bulat.',
  },
  float: {
    badge: 'float (Desimal)',
    syntaxExample: 'float thrusterSpeed = 3.75f;',
    summary: 'Angka pecahan/koma untuk pengukuran presisi.',
    visualRule: 'Komidi Putar Teal: berputar semakin cepat saat nilai desimal naik.',
  },
  string: {
    badge: 'string (Teks)',
    syntaxExample: 'string pilotName = "Budi_RPL";',
    summary: 'Kumpulan huruf atau kata di dalam tanda kutip ganda.',
    visualRule: 'Totem Balok Kayu: ukuran balok huruf mengikuti panjang teks.',
  },
  bool: {
    badge: 'bool (Logika)',
    syntaxExample: 'bool isPortalReady = true;',
    summary: 'Saklar logika yang hanya bernilai true atau false.',
    visualRule: 'Gerbang Taman: palang terbuka hijau saat true, tertutup merah saat false.',
  },
};
