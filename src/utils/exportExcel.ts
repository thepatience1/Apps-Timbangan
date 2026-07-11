import * as XLSX from 'xlsx';
import { WeighingRecord } from '../types';

export const exportToExcel = (data: WeighingRecord[], filename = 'Laporan_Timbangan.xlsx') => {
  // Format data according to the requested template
  const formattedData = data.map(row => {
    
    // Calculate derived values
    const estimasiNilai = row.berat * row.hargaPerKg;
    const estimasiNilaiUsd = row.berat * row.estimasiUsd;
    const convertKurs = estimasiNilaiUsd * row.kurs;
    const spread = convertKurs - estimasiNilai;
    
    // Map kualitas to Kadar air roughly for display if needed
    let kadarAir = '80%';
    if (row.kualitas === 'medium') kadarAir = '70%';
    if (row.kualitas === 'low') kadarAir = '<60%';
    // If it's stored as string '70%' we can just use it, but our type says 'high'|'medium'|'low'

    return {
      'tanggal masuk barang': row.tanggalMasuk,
      'tanggal keluar barang': row.tanggalKeluar || 'Load',
      'Kadar Air (sortir)': kadarAir,
      'Kilo': `${row.berat} kg`,
      'karung': row.karung,
      'harga pinang pertanggal kirim': `Rp. ${row.hargaPerKg}/kg`,
      'estimasi nilai': `Rp. ${new Intl.NumberFormat('id-ID').format(estimasiNilai)}`,
      'estimasi $/kg': `$${row.estimasiUsd}`,
      'kurs $ tanggal masuk': `Rp. ${new Intl.NumberFormat('id-ID').format(row.kurs)}`,
      'estimasi nilai $': `$${estimasiNilaiUsd.toFixed(0)}`,
      'Convert kurs': `Rp. ${new Intl.NumberFormat('id-ID').format(convertKurs)}`,
      'Selisih (Spread)': `Rp. ${new Intl.NumberFormat('id-ID').format(spread)}`
    };
  });

  const ws = XLSX.utils.json_to_sheet(formattedData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Data Timbangan");

  // Save the file
  XLSX.writeFile(wb, filename);
};
