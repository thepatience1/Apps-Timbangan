import React, { useState, useMemo } from 'react';
import { Download, Search, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { exportToExcel } from '../utils/exportExcel';
import { WeighingRecord } from '../types';

export const HistoryView: React.FC<{
  dateFilter: string;
  setDateFilter: (date: string) => void;
  records: WeighingRecord[];
}> = ({ dateFilter, setDateFilter, records }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredData = useMemo(() => {
    return records.filter(row => {
      let matchesSearch = true;
      if (searchQuery) {
        matchesSearch = row.catatan.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        row.kualitas.toLowerCase().includes(searchQuery.toLowerCase());
      }
      
      let matchesDate = true;
      if (dateFilter) {
        // dateFilter format is YYYY-MM-DD
        const [year, month, day] = dateFilter.split('-');
        const formattedFilterDate = `${day}-${month}-${year}`; // e.g., 10-08-2026
        matchesDate = row.tanggalMasuk.includes(formattedFilterDate);
      }
      
      return matchesSearch && matchesDate;
    });
  }, [searchQuery, dateFilter]);

  const summary = useMemo(() => {
    return filteredData.reduce((acc, row) => {
      const estRupiah = row.berat * row.hargaPerKg;
      const konversiRupiah = row.berat * row.estimasiUsd * row.kurs;
      const spread = konversiRupiah - estRupiah;

      acc.totalTransaksi += 1;
      acc.totalVolume += row.berat;
      acc.totalEstimasiRp += estRupiah;
      acc.totalNilaiKonversi += konversiRupiah;
      acc.totalNilaiSelisih += spread;

      return acc;
    }, { totalTransaksi: 0, totalVolume: 0, totalEstimasiRp: 0, totalNilaiKonversi: 0, totalNilaiSelisih: 0 });
  }, [filteredData]);

  const handleExport = () => {
    exportToExcel(filteredData, 'Laporan_Timbangan_Royal_Cap.xlsx');
  };

  return (
    <div className="px-4 md:px-8 py-6 max-w-7xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl md:text-4xl font-bold text-on-surface tracking-tight">Riwayat Timbangan</h2>
          <p className="text-lg text-on-surface-variant mt-1">Kelola dan pantau data transaksi harian.</p>
        </div>
        <button 
          onClick={handleExport}
          className="h-12 px-6 bg-primary text-white rounded-xl flex items-center justify-center gap-2 font-semibold shadow-sm hover:bg-primary-container active:scale-95 transition-all w-full md:w-auto"
        >
          <Download className="w-5 h-5" />
          Export Excel
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-xl p-1 shadow-sm flex items-center">
          <div className="pl-4 text-on-surface-variant">
            <Search className="w-5 h-5" />
          </div>
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari berdasarkan catatan atau kualitas..." 
            className="w-full bg-transparent border-none focus:outline-none text-base text-on-surface h-10 px-3" 
          />
        </div>
        <div className="md:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-xl p-1 shadow-sm flex items-center">
          <div className="pl-4 text-on-surface-variant">
            <Calendar className="w-5 h-5" />
          </div>
          <input 
            type="date" 
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="w-full bg-transparent border-none focus:outline-none text-base text-on-surface h-10 px-3 cursor-pointer" 
          />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-surface-container-highest border border-outline-variant rounded-xl p-5 flex flex-col justify-between h-32">
          <span className="text-sm font-semibold text-on-surface-variant">Total Input Data</span>
          <span className="text-2xl font-bold text-on-surface">{new Intl.NumberFormat('id-ID').format(summary.totalTransaksi)}</span>
        </div>
        <div className="bg-surface-container-highest border border-outline-variant rounded-xl p-5 flex flex-col justify-between h-32">
          <span className="text-sm font-semibold text-on-surface-variant">Total Volume (Kg)</span>
          <span className="text-2xl font-bold text-on-surface">{new Intl.NumberFormat('id-ID').format(summary.totalVolume)}</span>
        </div>
        <div className="bg-[#2c322e] text-white rounded-xl p-5 flex flex-col justify-between h-32 shadow-md">
          <span className="text-sm font-semibold opacity-80">Estimasi Total (Rp)</span>
          <span className="text-2xl font-bold">Rp {new Intl.NumberFormat('id-ID').format(summary.totalEstimasiRp)}</span>
        </div>
        <div className="bg-[#2c322e] text-white rounded-xl p-5 flex flex-col justify-between h-32 shadow-md">
          <span className="text-sm font-semibold opacity-80">Nilai Konversi</span>
          <span className="text-2xl font-bold">Rp {new Intl.NumberFormat('id-ID').format(summary.totalNilaiKonversi)}</span>
        </div>
        <div className="bg-[#171d19] text-white rounded-xl p-5 flex flex-col justify-between h-32 shadow-md">
          <span className="text-sm font-semibold opacity-80">Nilai Selisih</span>
          <span className={`text-2xl font-bold ${summary.totalNilaiSelisih < 0 ? 'text-red-400' : 'text-[#68dba9]'}`}>Rp {new Intl.NumberFormat('id-ID').format(summary.totalNilaiSelisih)}</span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead>
              <tr className="bg-surface-container-low text-sm font-semibold text-on-surface border-b border-outline-variant">
                <th className="py-3 px-4 h-12">Tanggal</th>
                <th className="py-3 px-4 h-12">Kualitas</th>
                <th className="py-3 px-4 h-12 text-right">Kg</th>
                <th className="py-3 px-4 h-12 text-right">Karung</th>
                <th className="py-3 px-4 h-12 text-right">Harga</th>
                <th className="py-3 px-4 h-12 text-right">Est. Rupiah</th>
                <th className="py-3 px-4 h-12 text-right">USD</th>
                <th className="py-3 px-4 h-12 text-right">Kurs</th>
                <th className="py-3 px-4 h-12 text-right">Konv. Rupiah</th>
                <th className="py-3 px-4 h-12 text-right">Spread</th>
                <th className="py-3 px-4 h-12">Catatan</th>
              </tr>
            </thead>
            <tbody className="text-sm text-on-surface divide-y divide-outline-variant/50">
              {filteredData.length > 0 ? filteredData.map((row, idx) => {
                const estimasiNilai = row.berat * row.hargaPerKg;
                const estimasiNilaiUsd = row.berat * row.estimasiUsd;
                const convertKurs = estimasiNilaiUsd * row.kurs;
                const spread = convertKurs - estimasiNilai;
                const isSpreadError = spread < 0;
                
                let gradeLabel = 'Grade A';
                let gradeType = 'primary';
                if (row.kualitas === 'medium') { gradeLabel = 'Grade B'; gradeType = 'tertiary'; }
                if (row.kualitas === 'low') { gradeLabel = 'Grade C'; gradeType = 'error'; }

                return (
                  <tr key={row.id} className={`h-10 transition-colors ${idx % 2 === 0 ? 'hover:bg-surface-bright' : 'bg-surface-container-lowest hover:bg-surface-bright'}`}>
                    <td className="py-2 px-4 whitespace-nowrap">{row.tanggalMasuk}</td>
                    <td className="py-2 px-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap
                        ${gradeType === 'primary' ? 'bg-primary-container/20 text-on-primary-fixed-variant' : 
                          gradeType === 'tertiary' ? 'bg-tertiary-container/20 text-tertiary' :
                          'bg-error-container text-on-error-container'}
                      `}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          gradeType === 'primary' ? 'bg-primary' : 
                          gradeType === 'tertiary' ? 'bg-tertiary' : 'bg-error'
                        }`}></span>
                        {gradeLabel} ({row.kualitas === 'high' ? '80%' : row.kualitas === 'medium' ? '70%' : '<60%'})
                      </span>
                    </td>
                    <td className="py-2 px-4 text-right whitespace-nowrap">{new Intl.NumberFormat('id-ID').format(row.berat)}</td>
                    <td className="py-2 px-4 text-right">{row.karung}</td>
                    <td className="py-2 px-4 text-right whitespace-nowrap">Rp {new Intl.NumberFormat('id-ID').format(row.hargaPerKg)}</td>
                    <td className="py-2 px-4 text-right font-medium whitespace-nowrap">Rp {new Intl.NumberFormat('id-ID').format(estimasiNilai)}</td>
                    <td className="py-2 px-4 text-right whitespace-nowrap">$ {row.estimasiUsd}</td>
                    <td className="py-2 px-4 text-right whitespace-nowrap">Rp {new Intl.NumberFormat('id-ID').format(row.kurs)}</td>
                    <td className="py-2 px-4 text-right whitespace-nowrap">Rp {new Intl.NumberFormat('id-ID').format(convertKurs)}</td>
                    <td className={`py-2 px-4 text-right font-medium whitespace-nowrap ${isSpreadError ? 'text-error' : 'text-primary'}`}>
                      {isSpreadError ? '-' : '+'}Rp {new Intl.NumberFormat('id-ID').format(Math.abs(spread))}
                    </td>
                    <td className="py-2 px-4 text-on-surface-variant truncate max-w-[150px]">{row.catatan}</td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan={11} className="py-8 text-center text-on-surface-variant">
                    Tidak ada data timbangan yang ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between pt-4 pb-8">
        <span className="text-sm text-on-surface-variant">Menampilkan {filteredData.length} data</span>
        <div className="flex gap-2">
          <button className="h-10 w-10 border border-outline-variant rounded-lg flex items-center justify-center text-on-surface hover:bg-surface-container-high transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button className="h-10 w-10 border border-outline-variant bg-surface-container-high rounded-lg flex items-center justify-center text-on-surface font-bold text-sm">
            1
          </button>
          <button className="h-10 w-10 border border-outline-variant rounded-lg flex items-center justify-center text-on-surface hover:bg-surface-container-high transition-colors">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

    </div>
  );
};
