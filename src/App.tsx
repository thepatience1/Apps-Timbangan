import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { DashboardView } from './components/DashboardView';
import { InputFormView } from './components/InputFormView';
import { HistoryView } from './components/HistoryView';
import { ViewState, WeighingRecord } from './types';
import { mockData } from './data';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [records, setRecords] = useState<WeighingRecord[]>(mockData);
  const [kursData, setKursData] = useState<Record<string, string>>({});
  
  // Default to the latest date available in records
  const [dateFilter, setDateFilter] = useState(() => {
    if (records.length > 0) {
      const match = records[records.length - 1].tanggalMasuk.match(/(\d{2})-(\d{2})-(\d{4})/);
      if (match) {
        return `${match[3]}-${match[2]}-${match[1]}`; // YYYY-MM-DD
      }
    }
    return new Date().toISOString().split('T')[0];
  });

  return (
    <Layout currentView={currentView} onViewChange={setCurrentView}>
      {currentView === 'dashboard' && <DashboardView onViewChange={setCurrentView} dateFilter={dateFilter} setDateFilter={setDateFilter} records={records} />}
      {currentView === 'input' && <InputFormView onViewChange={setCurrentView} onAddRecord={(r) => setRecords([...records, r])} dateFilter={dateFilter} setDateFilter={setDateFilter} kursData={kursData} setKursData={setKursData} />}
      {currentView === 'history' && <HistoryView dateFilter={dateFilter} setDateFilter={setDateFilter} records={records} />}
    </Layout>
  );
}
