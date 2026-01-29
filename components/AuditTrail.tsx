
import React from 'react';
import { History, User, ArrowRight, Calendar } from 'lucide-react';
import { StatusHistory, Patient } from '../types';
import { formatDate } from '../utils/logic';
import { translations, Language } from '../translations';

interface AuditTrailProps {
  history: StatusHistory[];
  patients: Patient[];
  followUps: any[];
  lang: Language; // Added missing lang prop
}

const AuditTrail: React.FC<AuditTrailProps> = ({ history, patients, followUps, lang }) => {
  const t = translations[lang];

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'Pending': return t.pending;
      case 'Called': return t.called;
      case 'Left Message': return t.leftMessage;
      case 'Completed': return t.completed;
      default: return status;
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-3xl font-bold text-gray-900">{t.history}</h2>
        <p className="text-gray-500">{lang === 'ar' ? 'سجل كامل لجميع تحديثات الحالة وإجراءات المساعد.' : 'Full log of all status updates and assistant actions.'}</p>
      </header>

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="divide-y">
          {history.length > 0 ? history.map((entry) => {
            const followUp = followUps.find(f => f.id === entry.followUpId);
            const patient = followUp ? patients.find(p => p.id === followUp.patientId) : null;

            return (
              <div key={entry.id} className="p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-slate-100 rounded-full text-slate-600 shrink-0">
                    <History size={20} />
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                      <p className="text-gray-900 font-medium">
                        <span className="font-bold">{entry.changedBy}</span> {lang === 'ar' ? 'قام بتغيير الحالة لـ' : 'changed status for'} 
                        <span className="text-emerald-700 font-bold ml-1">{patient?.name || (lang === 'ar' ? 'مريض غير معروف' : 'Unknown Patient')}</span>
                      </p>
                      <span className="text-xs text-gray-400 flex items-center gap-1 font-medium bg-gray-100 px-2 py-1 rounded">
                        <Calendar size={12} />
                        {new Date(entry.timestamp).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US')}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <span className="px-2 py-1 bg-gray-100 text-gray-500 text-xs font-bold rounded uppercase">
                        {getStatusLabel(entry.oldStatus)}
                      </span>
                      <ArrowRight size={16} className="text-gray-300" />
                      <span className={`px-2 py-1 text-xs font-bold rounded uppercase ${
                        entry.newStatus === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'
                      }`}>
                        {getStatusLabel(entry.newStatus)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          }) : (
            <div className="p-20 text-center">
              <History size={48} className="mx-auto text-gray-200 mb-4" />
              <p className="text-gray-500">{lang === 'ar' ? 'لا يوجد سجل نشاط حالياً.' : 'No activity history recorded yet.'}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuditTrail;
