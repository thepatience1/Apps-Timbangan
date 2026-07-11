export type ViewState = 'dashboard' | 'input' | 'history';

export interface WeighingRecord {
  id: string;
  tanggalMasuk: string;
  tanggalKeluar?: string;
  kualitas: 'high' | 'medium' | 'low';
  berat: number;
  karung: number;
  hargaPerKg: number;
  estimasiUsd: number;
  kurs: number;
  catatan?: string;
}

export interface SummaryStats {
  jumlahTimbangan: number;
  totalBerat: number;
  totalKarung: number;
  totalNilaiRp: number;
  totalSpread: number;
}
