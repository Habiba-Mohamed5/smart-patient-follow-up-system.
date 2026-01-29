
import React, { useState } from 'react';
import { Search, UserPlus, Edit2, Trash2, Filter, FileSpreadsheet, Star, Archive, RefreshCcw, Wallet, MessageSquare, AlertCircle, TrendingDown, Paperclip, ChevronRight } from 'lucide-react';
import { Patient, PatientCategory } from '../types';
import { formatDate, generateCSV, downloadFile } from '../utils/logic';
import { translations, Language } from '../translations';

interface PatientListProps {
  patients: Patient[];
  onAdd: () => void;
  onEdit: (patient: Patient) => void;
  onDelete: (id: string) => void;
  lang: Language;
}

const PatientList: React.FC<PatientListProps> = ({ patients, onAdd, onEdit, onDelete, lang }) => {
  const t = translations[lang];
  const [searchTerm, setSearchTerm] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [onlyWithDebt, setOnlyWithDebt] = useState(false);

  const filteredPatients = patients.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.phone.includes(searchTerm);
    const matchesArchive = showArchived ? p.isArchived : !p.isArchived;
    const remaining = (p.totalFee || 0) - (p.amountPaid || 0);
    const matchesDebt = onlyWithDebt ? remaining > 0 : true;
    return matchesSearch && matchesArchive && matchesDebt;
  });

  const handleExport = () => {
    const headers = ['Name', 'Phone', 'Category', 'LastVisit', 'TotalRequired', 'AmountPaid', 'Remaining'];
    const data = patients.map(p => ({
      Name: p.name,
      Phone: p.phone,
      Category: p.category,
      LastVisit: p.lastVisitDate,
      TotalRequired: p.totalFee,
      AmountPaid: p.amountPaid,
      Remaining: (p.totalFee - p.amountPaid)
    }));
    const csv = generateCSV(data, headers);
    downloadFile(csv, `Clinic_Patients_${new Date().toLocaleDateString()}.csv`, 'text/csv');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black text-gray-900 tracking-tight">{t.patients}</h2>
          <p className="text-gray-500 font-medium">{lang === 'ar' ? 'إدارة شاملة للسجلات والوضع المالي لكل مريض.' : 'Comprehensive records and financial status management.'}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2.5 bg-white border-2 border-gray-100 text-gray-600 rounded-xl font-black hover:bg-gray-50 transition-all shadow-sm">
            <FileSpreadsheet size={18} className="text-emerald-500" /> {t.exportData}
          </button>
          <button onClick={() => setShowArchived(!showArchived)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-black transition-all border-2 ${showArchived ? 'bg-slate-700 text-white border-slate-700' : 'bg-white text-slate-600 border-gray-100 hover:bg-gray-50'}`}>
            {showArchived ? <RefreshCcw size={18} /> : <Archive size={18} />} {showArchived ? t.unarchivePatient : t.isArchived}
          </button>
          <button onClick={onAdd} className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black shadow-lg transition-all active:scale-95">
            <UserPlus size={20} /> {t.newPatient}
          </button>
        </div>
      </header>

      <div className="bg-white p-6 rounded-3xl shadow-sm border-2 border-gray-50 flex flex-col md:flex-row items-center gap-6">
        <div className="flex-1 relative w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input type="text" placeholder={t.searchPlaceholder} className="w-full pl-12 pr-4 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none font-bold text-gray-700" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
        <button onClick={() => setOnlyWithDebt(!onlyWithDebt)} 
          className={`flex items-center gap-2 px-6 py-4 rounded-2xl font-black transition-all border-2 ${onlyWithDebt ? 'bg-red-50 border-red-200 text-red-600 shadow-inner' : 'bg-white border-gray-100 text-gray-400'}`}>
          <TrendingDown size={20} /> {t.onlyWithDebt}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredPatients.map((patient) => {
          const remaining = (patient.totalFee || 0) - (patient.amountPaid || 0);
          const payPercentage = patient.totalFee > 0 ? (patient.amountPaid / patient.totalFee) * 100 : 0;
          const lastVisitNote = patient.visitHistory && patient.visitHistory.length > 0 ? patient.visitHistory[0].notes : patient.notes;
          const hasFiles = patient.attachments?.length > 0 || patient.visitHistory?.some(v => v.attachments?.length > 0);
          
          return (
            <div key={patient.id} className={`group bg-white rounded-[2rem] shadow-sm border-2 transition-all hover:border-emerald-300 hover:shadow-2xl relative flex flex-col ${patient.isArchived ? 'opacity-60 grayscale' : ''}`}>
              {patient.isImportant && <div className="absolute top-4 right-4 text-red-500 animate-pulse"><Star size={24} fill="currentColor" /></div>}
              
              <div className="p-8 pb-4">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="text-2xl font-black text-gray-900 group-hover:text-emerald-700 transition-colors">{patient.name}</h3>
                  {hasFiles && <Paperclip size={18} className="text-emerald-500 mt-1" />}
                </div>
                <p className="text-emerald-600 font-black tracking-widest text-sm mb-4">{patient.phone}</p>
                
                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                  patient.category === PatientCategory.CHRONIC ? 'bg-amber-100 text-amber-700' : 
                  patient.category === PatientCategory.NON_TECH_SAVVY ? 'bg-indigo-100 text-indigo-700' : 'bg-blue-100 text-blue-700'
                }`}>
                  {patient.category === PatientCategory.CHRONIC ? t.chronic : patient.category === PatientCategory.NON_TECH_SAVVY ? t.nonTech : t.routine}
                </div>
              </div>

              {/* قسم الحسابات - إجمالي المطلوب والمدفوع */}
              <div className="px-8 mb-6">
                <div className={`p-5 rounded-3xl border-2 transition-all ${remaining > 0 ? 'bg-red-50/50 border-red-100' : 'bg-emerald-50 border-emerald-100'}`}>
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex flex-col">
                       <span className="text-[10px] font-black uppercase text-gray-400 mb-0.5">{t.totalFee}</span>
                       <span className="text-lg font-black text-gray-900">{patient.totalFee} <small className="text-[10px] opacity-40">{t.currency}</small></span>
                    </div>
                    <div className="flex flex-col items-end">
                       <span className="text-[10px] font-black uppercase text-gray-400 mb-0.5">{t.remainingAmount}</span>
                       <span className={`text-lg font-black ${remaining > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                          {remaining > 0 ? `${remaining}` : '0'} <small className="text-[10px] opacity-60">{t.currency}</small>
                       </span>
                    </div>
                  </div>
                  
                  <div className="w-full h-3 bg-white rounded-full overflow-hidden border border-gray-100 shadow-inner mb-2">
                    <div className={`h-full transition-all duration-1000 ${remaining > 0 ? 'bg-blue-500' : 'bg-emerald-500'}`} style={{width: `${Math.min(payPercentage, 100)}%`}}></div>
                  </div>
                  
                  <div className="flex justify-between text-[9px] font-black text-gray-400 uppercase tracking-tighter">
                    <span>{t.amountPaid}: {patient.amountPaid}</span>
                    <span>{remaining > 0 ? 'Pending' : 'Settled'}</span>
                  </div>
                </div>
              </div>

              <div className="px-8 pb-6 flex-1">
                 <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 h-full">
                    <div className="flex items-center gap-2 mb-2 text-gray-400">
                       <MessageSquare size={14} />
                       <span className="text-[10px] font-black uppercase">{t.lastNote}</span>
                    </div>
                    <p className="text-xs font-bold text-gray-600 line-clamp-3 italic">
                       {lastVisitNote || (lang === 'ar' ? 'لا توجد ملاحظات طبية...' : 'No notes available...')}
                    </p>
                 </div>
              </div>

              <div className="px-8 pb-8 flex gap-3">
                <button onClick={() => onEdit(patient)} className="flex-1 flex items-center justify-center gap-2 py-4 bg-gray-900 text-white rounded-2xl hover:bg-emerald-700 transition-all font-black shadow-lg shadow-gray-200">
                  <Edit2 size={16} /> {lang === 'ar' ? 'تعديل' : 'Edit'}
                </button>
                <button onClick={() => {if (window.confirm(t.confirmDelete)) onDelete(patient.id);}}
                  className="px-4 flex items-center justify-center bg-gray-50 text-gray-300 hover:bg-red-50 hover:text-red-600 rounded-2xl transition-all border border-gray-100">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PatientList;
