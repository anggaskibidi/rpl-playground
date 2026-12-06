import { ChallengeMission } from '@/types/learning';

export const VARIABLE_CHALLENGE_MISSIONS: ChallengeMission[] = [
  {
    id: 'mission-1-int-score',
    order: 1,
    title: 'Misi 01: Kalibrasi Energi Utama (int)',
    targetSlotId: 'score',
    targetType: 'int',
    prompt: 'Ubah nilai variabel bilangan bulat score menjadi tepat 100.',
    scenario:
      'Reaktor utama Variable Lab membutuhkan daya penuh sebesar 100 poin bulat agar sistem eksperimen stabil.',
    hint: 'Pilih kapsul int score, lalu geser pengatur nilai atau klik tombol +5 hingga nilainya mencapai 100.',
    targetDescription: 'score == 100 (tipe int)',
    successExplanation:
      'Tepat sekali! Pernyataan assignment score = 100; menggantikan nilai lama di alamat memori 0x7FF01A dengan bilangan bulat 100. Perhatikan kolom energi biru pada kapsul 3D kini terisi penuh 100%.',
  },
  {
    id: 'mission-2-string-identity',
    order: 2,
    title: 'Misi 02: Registrasi Identitas Pilot (string)',
    targetSlotId: 'playerName',
    targetType: 'string',
    prompt:
      'Ubah nilai variabel string pada kapsul ke-3 menjadi nama panggilanmu sendiri (minimal 3 karakter dan berbeda dari nilai awal "Kadet_RPL").',
    scenario:
      'Setiap siswa RPL harus mendaftarkan tag identitas unik pada kapsul string sebelum mengaktifkan portal.',
    hint: 'Pilih kapsul string (kapsul ke-3 berwarna amber), ketik nama baru misalnya "Andi_RPL" atau "Siti_X1", lalu terapkan perubahan.',
    targetDescription: 'Nilai string baru (panjang >= 3, bukan "Kadet_RPL")',
    successExplanation:
      'Luar biasa! Di C++, tipe data string menyimpan teks di dalam tanda kutip ganda. Saat kamu mengubah nilainya, kapsul memperbarui teks yang tersimpan tanpa mengubah tipe datanya.',
  },
  {
    id: 'mission-3-bool-portal',
    order: 3,
    title: 'Misi 03: Aktivasi Kunci Portal (bool)',
    targetSlotId: 'isPortalReady',
    targetType: 'bool',
    prompt: 'Ubah status variabel boolean isPortalReady dari false menjadi true.',
    scenario:
      'Setelah daya mencapai 100 dan identitas pilot terdaftar, saklar logika gerbang utama harus diaktifkan.',
    hint: 'Pilih kapsul ke-4 (bool isPortalReady) lalu alihkan saklar status logikanya menjadi true.',
    targetDescription: 'isPortalReady == true (tipe bool)',
    successExplanation:
      'Sempurna! Variabel bertipe bool hanya mengenal dua kondisi: false (0) dan true (1). Mengubah isPortalReady = true; mengirimkan sinyal aktif yang membuka kunci energi kapsul ke-4!',
  },
];
