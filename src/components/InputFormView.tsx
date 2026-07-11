import React, { useState } from 'react';
import { ViewState, WeighingRecord } from '../types';

interface InputFormViewProps {
  onViewChange: (view: ViewState) => void;
  onAddRecord: (record: WeighingRecord) => void;
  dateFilter: string;
  setDateFilter: (date: string) => void;
  kursData: Record<string, string>;
  setKursData: (data: Record<string, string>) => void;
}

export const InputFormView: React.FC<InputFormViewProps> = ({ onViewChange, onAddRecord, dateFilter, setDateFilter, kursData, setKursData }) => {
  const [formData, setFormData] = useState({
    kualitas: 'high',
    berat: '',
    karung: '',
    harga: '',
    estimasiUsd: '',
    catatan: ''
  });

  const parseIdr = (val: string) => {
    return parseFloat(val.replace(/\./g, '').replace(/,/g, '.')) || 0;
  };

  const parseUsd = (val: string) => {
    return parseFloat(val.replace(/,/g, '.')) || 0;
  };

  const currentKursStr = kursData[dateFilter] || '15.000';

  const berat = parseUsd(formData.berat);
  const karung = parseInt(formData.karung) || 0;
  const harga = parseIdr(formData.harga);
  const estimasiUsd = parseUsd(formData.estimasiUsd);
  const kurs = parseIdr(currentKursStr);

  const estRupiah = berat * harga;
  const konversiRupiah = berat * estimasiUsd * kurs;
  const spread = konversiRupiah - estRupiah;

  const handleSave = () => {
    // Generate id and format date before saving
    const newRecord: WeighingRecord = {
      id: Math.random().toString(36).substr(2, 9),
      tanggalMasuk: dateFilter.split('-').reverse().join('-'), // YYYY-MM-DD to DD-MM-YYYY
      kualitas: formData.kualitas as 'high' | 'medium' | 'low',
      berat,
      karung,
      hargaPerKg: harga,
      estimasiUsd,
      kurs,
      catatan: formData.catatan
    };
    
    onAddRecord(newRecord);
    onViewChange('dashboard');
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(val);
  };

  return (
    <div className="max-w-3xl mx-auto mt-8 px-4 md:px-8 pb-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-on-surface mb-2">Input Data Timbangan</h2>
        <p className="text-base text-on-surface-variant">Masukkan detail penerimaan pinang ke sistem.</p>
      </div>

      <form className="bg-surface-container-lowest p-5 md:p-8 rounded-xl border border-outline-variant/30 shadow-sm space-y-6">
        
        {/* Tanggal & Kurs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-on-surface">Input Date</label>
            <input 
              type="date" 
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full h-[52px] px-4 bg-surface-bright border border-outline-variant/50 rounded focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" 
            />
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-on-surface">Set Kurs</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-on-surface-variant">Rp</div>
              <input 
                type="text" 
                value={currentKursStr}
                onChange={e => setKursData({ ...kursData, [dateFilter]: e.target.value })}
                placeholder="15.000" 
                className="w-full h-[52px] pl-12 pr-4 text-right bg-surface-bright border border-outline-variant/50 rounded focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" 
              />
            </div>
          </div>
        </div>

        {/* Kualitas */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-on-surface">Kualitas Pinang (Kadar Air)</label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button 
              type="button"
              onClick={() => setFormData({...formData, kualitas: 'high'})}
              className={`h-[52px] px-4 rounded-xl border transition-all flex items-center justify-center font-semibold text-sm ${
                formData.kualitas === 'high' 
                  ? 'bg-primary-container text-on-primary-container border-primary-container shadow-sm' 
                  : 'bg-surface-bright border-outline-variant/50 text-on-surface hover:bg-surface-container-high'
              }`}
            >
              🟢 &gt;80% (Kualitas Tinggi)
            </button>
            <button 
              type="button"
              onClick={() => setFormData({...formData, kualitas: 'medium'})}
              className={`h-[52px] px-4 rounded-xl border transition-all flex items-center justify-center font-semibold text-sm ${
                formData.kualitas === 'medium' 
                  ? 'bg-amber-100 text-amber-900 border-amber-300 shadow-sm' 
                  : 'bg-surface-bright border-outline-variant/50 text-on-surface hover:bg-surface-container-high'
              }`}
            >
              🟠 60-80% (Kualitas Menengah)
            </button>
            <button 
              type="button"
              onClick={() => setFormData({...formData, kualitas: 'low'})}
              className={`h-[52px] px-4 rounded-xl border transition-all flex items-center justify-center font-semibold text-sm ${
                formData.kualitas === 'low' 
                  ? 'bg-red-100 text-red-900 border-red-300 shadow-sm' 
                  : 'bg-surface-bright border-outline-variant/50 text-on-surface hover:bg-surface-container-high'
              }`}
            >
              🔴 &lt;60% (Kualitas Rendah)
            </button>
          </div>
        </div>

        {/* Berat & Karung */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-on-surface">Berat Timbangan (Kg)</label>
            <div className="relative">
              <input 
                type="number" 
                value={formData.berat}
                onChange={e => setFormData({...formData, berat: e.target.value})}
                placeholder="0" 
                className="w-full h-[52px] pl-4 pr-12 text-right bg-surface-bright border border-outline-variant/50 rounded focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" 
              />
              <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-on-surface-variant">kg</div>
            </div>
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-on-surface">Jumlah Karung</label>
            <div className="relative">
              <input 
                type="number" 
                value={formData.karung}
                onChange={e => setFormData({...formData, karung: e.target.value})}
                placeholder="0" 
                className="w-full h-[52px] pl-4 pr-16 text-right bg-surface-bright border border-outline-variant/50 rounded focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" 
              />
              <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-on-surface-variant">karung</div>
            </div>
          </div>
        </div>

        {/* Harga */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-on-surface">Harga Pinang per Kg</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-on-surface-variant">Rp</div>
              <input 
                type="text" 
                value={formData.harga}
                onChange={e => setFormData({...formData, harga: e.target.value})}
                placeholder="0" 
                className="w-full h-[52px] pl-12 pr-4 text-right bg-surface-bright border border-outline-variant/50 rounded focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" 
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-on-surface">Estimasi USD per Kg</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-on-surface-variant">$</div>
              <input 
                type="text" 
                value={formData.estimasiUsd}
                onChange={e => setFormData({...formData, estimasiUsd: e.target.value})}
                placeholder="0.00" 
                className="w-full h-[52px] pl-12 pr-4 text-right bg-surface-bright border border-outline-variant/50 rounded focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" 
              />
            </div>
          </div>
        </div>

        {/* Catatan */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-on-surface">Catatan (Opsional)</label>
          <textarea 
            rows={3} 
            value={formData.catatan}
            onChange={e => setFormData({...formData, catatan: e.target.value})}
            placeholder="Tambahkan keterangan jika ada..."
            className="w-full p-4 bg-surface-bright border border-outline-variant/50 rounded focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all resize-none"
          ></textarea>
        </div>

        {/* Summary Card */}
        <div className="mt-8 bg-[#171d19] rounded-xl p-5 text-white shadow-md">
          <h3 className="text-xl font-semibold mb-4 border-b border-gray-700 pb-2">Ringkasan Total</h3>
          <div className="flex flex-col gap-3">
            <div className="flex justify-between items-center text-gray-300">
              <span className="text-sm">Estimasi Nilai Rupiah</span>
              <span className="text-lg font-semibold text-white">Rp {formatCurrency(estRupiah)}</span>
            </div>
            <div className="flex justify-between items-center text-gray-300">
              <span className="text-sm">Estimasi Dollar</span>
              <span className="text-lg font-semibold text-white">$ {(berat * estimasiUsd).toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-gray-300 pb-2 border-b border-gray-700">
              <span className="text-sm">Konversi Rupiah</span>
              <span className="text-lg font-semibold text-white">Rp {formatCurrency(konversiRupiah)}</span>
            </div>
            <div className="flex justify-between items-center pt-2">
              <span className={`text-xl font-bold ${spread < 0 ? 'text-red-400' : 'text-[#68dba9]'}`}>Selisih (Spread)</span>
              <span className={`text-xl font-bold ${spread < 0 ? 'text-red-400' : 'text-[#68dba9]'}`}>Rp {formatCurrency(spread)}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4">
          <button 
            type="button" 
            onClick={() => onViewChange('dashboard')}
            className="h-10 px-6 rounded-full border border-outline-variant font-semibold text-sm text-on-surface hover:bg-surface-container-high transition-colors"
          >
            Batal
          </button>
          <button 
            type="button" 
            onClick={handleSave}
            className="h-10 px-6 rounded-full bg-primary text-white font-semibold text-sm hover:bg-primary/90 active:scale-95 transition-all shadow-md"
          >
            SIMPAN TIMBANGAN
          </button>
        </div>
      </form>
    </div>
  );
};
