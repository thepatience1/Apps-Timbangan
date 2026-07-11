import React, { useState, useMemo } from 'react';
import { ReceiptText, Scale, Package, Banknote, Plus, History, Download, BarChart2 } from 'lucide-react';
import { ViewState, WeighingRecord } from '../types';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

interface DashboardViewProps {
  onViewChange: (view: ViewState) => void;
  dateFilter: string;
  setDateFilter: (date: string) => void;
  records: WeighingRecord[];
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onViewChange, dateFilter, setDateFilter, records }) => {
  const [isKg, setIsKg] = useState(true);
  const [chartMode, setChartMode] = useState<'kg' | 'karung'>('kg');
  const [chartTimeframe, setChartTimeframe] = useState<'all' | 'month' | 'week'>('week');
  
  const targetDateStr = useMemo(() => {
    if (dateFilter) {
      const [year, month, day] = dateFilter.split('-');
      return `${day}-${month}-${year}`; // e.g., 10-08-2026
    }
    return '';
  }, [dateFilter]);
  
  const summary = useMemo(() => {
    const filtered = records.filter(d => targetDateStr ? d.tanggalMasuk.includes(targetDateStr) : true);
    return filtered.reduce((acc, row) => {
      acc.totalTransaksi += 1;
      acc.totalVolume += row.berat;
      acc.totalKarung += row.karung;
      acc.totalEstimasiRp += (row.berat * row.hargaPerKg);
      return acc;
    }, { totalTransaksi: 0, totalVolume: 0, totalKarung: 0, totalEstimasiRp: 0 });
  }, [targetDateStr, records]);

  const displayWeight = isKg 
    ? new Intl.NumberFormat('id-ID').format(summary.totalVolume)
    : new Intl.NumberFormat('id-ID', { minimumFractionDigits: 3, maximumFractionDigits: 3 }).format(summary.totalVolume / 1000);

  // Format dateFilter for display
  const displayDate = useMemo(() => {
    if (!dateFilter) return 'Keseluruhan';
    const dateObj = new Date(dateFilter);
    if (isNaN(dateObj.getTime())) return targetDateStr;
    const options: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'short', day: '2-digit' };
    return dateObj.toLocaleDateString('id-ID', options);
  }, [dateFilter, targetDateStr]);

  // Generate chart data based on records
  const chartData = useMemo(() => {
    const dailyData: Record<string, { kg: number, karung: number }> = {};
    
    // Sort records by date to show trend
    const sortedRecords = [...records].sort((a, b) => {
      // Very basic sort assuming format DD-MM-YYYY
      const dateA = a.tanggalMasuk.match(/(\d{2})-(\d{2})-(\d{4})/);
      const dateB = b.tanggalMasuk.match(/(\d{2})-(\d{2})-(\d{4})/);
      
      if (dateA && dateB) {
        const strA = `${dateA[3]}-${dateA[2]}-${dateA[1]}`;
        const strB = `${dateB[3]}-${dateB[2]}-${dateB[1]}`;
        return strA.localeCompare(strB);
      }
      return a.tanggalMasuk.localeCompare(b.tanggalMasuk);
    });

    sortedRecords.forEach(record => {
      // Extract just the day/month for the chart label
      const match = record.tanggalMasuk.match(/(\d{2})-(\d{2})-\d{4}/);
      const label = match ? `${match[1]}/${match[2]}` : record.tanggalMasuk.substring(0, 5);
      
      if (!dailyData[label]) {
        dailyData[label] = { kg: 0, karung: 0 };
      }
      dailyData[label].kg += record.berat;
      dailyData[label].karung += record.karung;
    });

    const result = Object.entries(dailyData).map(([tanggal, data]) => ({
      tanggal,
      kg: data.kg,
      karung: data.karung
    }));
    
    if (chartTimeframe === 'week') {
      return result.slice(-7);
    } else if (chartTimeframe === 'month') {
      return result.slice(-30);
    }
    return result;
  }, [records, chartTimeframe]);

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto">
      <section>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
          <h2 className="text-2xl font-semibold text-on-background">Ringkasan {displayDate}</h2>
          <div className="flex items-center gap-2 bg-surface-bright border border-outline-variant rounded-lg px-3 py-2">
            <span className="text-sm font-medium text-on-surface-variant">Filter Hari:</span>
            <input 
              type="date" 
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="bg-transparent border-none focus:outline-none text-sm font-semibold text-on-surface cursor-pointer" 
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <SummaryCard 
            title="Data Input Timbangan" 
            value={summary.totalTransaksi.toString()} 
            icon={<ReceiptText className="w-5 h-5 text-slate-400" />} 
          />
          <SummaryCard 
            title={`Total Berat (${isKg ? 'Kg' : 'Ton'})`} 
            value={displayWeight} 
            icon={<Scale className="w-5 h-5 text-slate-400" />} 
            alignRight
            action={
              <button 
                onClick={() => setIsKg(!isKg)}
                className="mt-1 text-xs bg-slate-700 hover:bg-slate-600 text-white px-2 py-1 rounded transition-colors"
              >
                Ubah ke {isKg ? 'Ton' : 'Kg'}
              </button>
            }
          />
          <SummaryCard 
            title="Total Karung" 
            value={new Intl.NumberFormat('id-ID').format(summary.totalKarung)} 
            icon={<Package className="w-5 h-5 text-slate-400" />} 
            alignRight
          />
          <SummaryCard 
            title="Total Nilai Rupiah" 
            value={`Rp ${new Intl.NumberFormat('id-ID').format(summary.totalEstimasiRp)}`} 
            icon={<Banknote className="w-5 h-5 text-slate-400" />} 
            valueSize="text-xl md:text-2xl"
            alignRight
          />
        </div>
      </section>

      <section className="bg-surface-bright rounded-2xl p-6 shadow-sm border border-outline-variant/30">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <div>
            <h3 className="text-lg font-semibold text-on-surface flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-primary" />
              Grafik Pemasukan Barang
            </h3>
            <p className="text-sm text-on-surface-variant mt-1">
              {chartTimeframe === 'week' ? 'Tren penerimaan barang selama 7 hari terakhir.' : chartTimeframe === 'month' ? 'Tren penerimaan barang selama 30 hari terakhir.' : 'Tren penerimaan barang keseluruhan.'}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex bg-surface-container-high rounded-lg p-1">
              <button
                onClick={() => setChartTimeframe('all')}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                  chartTimeframe === 'all' 
                    ? 'bg-surface text-primary shadow-sm' 
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setChartTimeframe('month')}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                  chartTimeframe === 'month' 
                    ? 'bg-surface text-primary shadow-sm' 
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Bulan
              </button>
              <button
                onClick={() => setChartTimeframe('week')}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                  chartTimeframe === 'week' 
                    ? 'bg-surface text-primary shadow-sm' 
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Minggu
              </button>
            </div>
            <div className="flex bg-surface-container-high rounded-lg p-1">
              <button
                onClick={() => setChartMode('kg')}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                  chartMode === 'kg' 
                    ? 'bg-surface text-primary shadow-sm' 
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Berat (KG)
              </button>
              <button
                onClick={() => setChartMode('karung')}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                  chartMode === 'karung' 
                    ? 'bg-surface text-primary shadow-sm' 
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Karung
              </button>
            </div>
          </div>
        </div>
        <div className="h-[300px] w-full">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={chartMode === 'kg' ? '#0ea5e9' : '#10b981'} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={chartMode === 'kg' ? '#0ea5e9' : '#10b981'} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                <XAxis dataKey="tanggal" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#f8fafc' }}
                  itemStyle={{ color: chartMode === 'kg' ? '#38bdf8' : '#34d399' }}
                  formatter={(value: number) => [value, chartMode === 'kg' ? 'Kg' : 'Karung']}
                />
                <Area 
                  type="monotone" 
                  dataKey={chartMode} 
                  stroke={chartMode === 'kg' ? '#0ea5e9' : '#10b981'} 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorValue)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-on-surface-variant">
              <BarChart2 className="w-12 h-12 opacity-20 mb-2" />
              <p>Belum ada data timbangan.</p>
            </div>
          )}
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <ActionButton 
          icon={<Plus className="w-5 h-5" />} 
          label="Tambah Timbangan" 
          variant="primary" 
          onClick={() => onViewChange('input')}
        />
        <ActionButton 
          icon={<History className="w-5 h-5" />} 
          label="Riwayat Timbangan" 
          variant="secondary" 
          onClick={() => onViewChange('history')}
        />
        <ActionButton 
          icon={<Download className="w-5 h-5" />} 
          label="Export Excel" 
          variant="outline" 
          onClick={() => {
            import('../utils/exportExcel').then(m => {
              m.exportToExcel([], 'Laporan_Dashboard.xlsx');
            });
          }}
        />
      </section>
    </div>
  );
};

interface SummaryCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  className?: string;
  valueSize?: string;
  alignRight?: boolean;
  action?: React.ReactNode;
}

const SummaryCard: React.FC<SummaryCardProps> = ({ title, value, icon, className = '', valueSize = 'text-2xl', alignRight = false, action }) => {
  return (
    <div className={`bg-slate-900 rounded-xl p-5 shadow-md flex flex-col justify-between h-[120px] ${className}`}>
      <div className="flex justify-between items-start">
        <div className="flex flex-col items-start">
          <span className="text-sm md:text-base text-slate-300">{title}</span>
          {action}
        </div>
        {icon}
      </div>
      <div className={`font-semibold text-white ${valueSize} ${alignRight ? 'text-right' : ''}`}>
        {value}
      </div>
    </div>
  );
};

interface ActionButtonProps {
  icon: React.ReactNode;
  label: string;
  variant: 'primary' | 'secondary' | 'outline';
  onClick: () => void;
}

const ActionButton: React.FC<ActionButtonProps> = ({ icon, label, variant, onClick }) => {
  const baseClasses = "font-semibold text-sm md:text-base rounded-xl h-14 flex items-center justify-center gap-2 transition-colors w-full shadow-sm";
  
  const variants = {
    primary: "bg-primary hover:bg-primary/90 text-on-primary",
    secondary: "bg-surface-container-high hover:bg-surface-variant text-on-surface border border-outline-variant",
    outline: "bg-transparent hover:bg-surface-container-low text-primary border border-outline"
  };

  return (
    <button className={`${baseClasses} ${variants[variant]}`} onClick={onClick}>
      {icon}
      {label}
    </button>
  );
};
