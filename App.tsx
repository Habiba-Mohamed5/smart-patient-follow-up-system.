
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import PatientList from './components/PatientList';
import FollowUpQueue from './components/FollowUpQueue';
import AuditTrail from './components/AuditTrail';
import PatientForm from './components/PatientForm';
import { useStore } from './store/useStore';
import { Patient } from './types';
import { translations, Language } from './translations';
import { Globe, Calendar } from 'lucide-react';
import { formatDate } from './utils/logic';

const App: React.FC = () => {
  const [currentView, setView] = useState('dashboard');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | undefined>(undefined);
  const [lang, setLang] = useState<Language>('ar');
  const [todayStr, setTodayStr] = useState('');
  
  const { 
    patients, 
    followUps, 
    history, 
    addPatient, 
    updatePatient, 
    deletePatient, 
    updateFollowUpStatus, 
    getStats,
    isLoaded 
  } = useStore();

  const t = translations[lang];

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    
    // تحديث التاريخ عند تغيير اللغة
    const now = new Date();
    setTodayStr(now.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }));
  }, [lang]);

  if (!isLoaded) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 font-medium">Initializing Clinic System...</p>
        </div>
      </div>
    );
  }

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard stats={{...getStats(), dueTomorrowCount: patients.filter(p => {
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            return p.nextFollowUpDate === tomorrow.toISOString().split('T')[0];
          }).length
        }} lang={lang} />;
      case 'patients':
        return (
          <PatientList 
            patients={patients} 
            lang={lang}
            onAdd={() => {
              setEditingPatient(undefined);
              setIsFormOpen(true);
            }} 
            onEdit={(p) => {
              setEditingPatient(p);
              setIsFormOpen(true);
            }} 
            onDelete={deletePatient} 
          />
        );
      case 'followups':
        return (
          <FollowUpQueue 
            followUps={followUps} 
            patients={patients} 
            lang={lang}
            onStatusUpdate={(id, status) => updateFollowUpStatus(id, status)} 
          />
        );
      case 'history':
        return <AuditTrail history={history} patients={patients} followUps={followUps} lang={lang} />;
      default:
        return <Dashboard stats={getStats() as any} lang={lang} />;
    }
  };

  return (
    <div className={`min-h-screen bg-slate-50 flex ${lang === 'ar' ? 'font-sans' : ''}`}>
      <Sidebar currentView={currentView} setView={setView} lang={lang} />
      
      <main className={`flex-1 ${lang === 'ar' ? 'mr-64' : 'ml-64'} p-8 max-w-7xl mx-auto w-full`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          {/* شريط التاريخ الأنيق */}
          <div className="flex items-center gap-3 bg-white px-6 py-2.5 rounded-2xl shadow-sm border border-gray-100">
             <div className="bg-emerald-100 p-2 rounded-xl text-emerald-600">
                <Calendar size={20} />
             </div>
             <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t.todayDate}</p>
                <p className="text-sm font-bold text-gray-700">{todayStr}</p>
             </div>
          </div>

          <button 
            onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
            className="flex items-center gap-2 px-4 py-2 bg-white border rounded-2xl shadow-sm text-sm font-black hover:bg-gray-50 transition-all text-slate-600"
          >
            <Globe size={18} />
            {lang === 'ar' ? 'English' : 'العربية'}
          </button>
        </div>
        
        {renderView()}
      </main>

      {isFormOpen && (
        <PatientForm 
          onClose={() => setIsFormOpen(false)} 
          onSubmit={(data) => editingPatient ? updatePatient(editingPatient.id, data) : addPatient(data)} 
          initialData={editingPatient}
          lang={lang}
        />
      )}
    </div>
  );
};

export default App;
