
import React, { useState } from 'react';
import { Phone, MessageSquare, CheckCircle, Clock, Info, AlertTriangle, FileSpreadsheet, Star, UserCheck, CheckCircle2 } from 'lucide-react';
import { FollowUp, Patient, FollowUpStatus, PatientCategory } from '../types';
import { formatDate, generateCSV, downloadFile } from '../utils/logic';
import { translations, Language } from '../translations';

interface FollowUpQueueProps {
  followUps: FollowUp[];
  patients: Patient[];
  onStatusUpdate: (id: string, status: FollowUpStatus) => void;
  lang: Language;
}

const FollowUpQueue: React.FC<FollowUpQueueProps> = ({ followUps, patients, onStatusUpdate, lang }) => {
  const t = translations[lang];
  const [filter, setFilter] = useState<FollowUpStatus | 'ALL'>('ALL');

  // جلب البيانات الأساسية مع تصفية المؤرشفين
  const baseData = followUps
    .map(f => ({
      ...f,
      patient: patients.find(p => p.id === f.patientId)
    }))
    .filter(item => item.patient && !item.patient.isArchived);

  // منطق التصفية الذكي:
  // إذا كان الفلتر هو "الكل"، نعرض فقط ما لم يتم إنجازه (Pending, Called, Left Message)
  // ليختفي المريض فوراً عند إتمام المهمة وتصبح الدنيا "سلسة"
  const fullData = baseData
    .filter(item => {
      if (filter === 'ALL') {
        return item.status !== FollowUpStatus.COMPLETED;
      }
      return item.status === filter;
    })
    .sort((a, b) => b.priorityScore - a.priorityScore);

  // تقسيم المهام المتبقية إلى عاجل وروتيني
  const urgentQueue = fullData.filter(item => item.patient?.isImportant || item.patient?.category === PatientCategory.NON_TECH_SAVVY);
  const standardQueue = fullData.filter(item => !item.patient?.isImportant && item.patient?.category !== PatientCategory.NON_TECH_SAVVY);

  // حساب المهام المنجزة اليوم فقط للتشجيع
  const completedTodayCount = baseData.filter(item => 
    item.status === FollowUpStatus.COMPLETED && 
    new Date(item.updatedAt).toDateString() === new Date().toDateString()
  ).length;

  const renderCard = (item: any) => (
    <div key={item.id} className={`bg-white p-5 rounded-2xl shadow-sm border-2 transition-all hover:shadow-md animate-in slide-in-from-right-2 duration-300 ${item.patient?.isImportant ? 'border-amber-400 bg-amber-50/30' : 'border-gray-50'}`}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex-1 space-y-3">
          <div className="flex items-center flex-wrap gap-2">
            <h3 className="text-xl font-extrabold text-gray-900">{item.patient?.name}</h3>
            {item.patient?.isImportant && (
              <span className="flex items-center gap-1 px-3 py-1 bg-amber-500 text-white text-[10px] font-black rounded-full uppercase shadow-sm">
                <Star size={10} fill="currentColor" />
                {t.importantStatus}
              </span>
            )}
            <span className={`px-3 py-1 text-[10px] font-black rounded-full uppercase border ${
              item.status === FollowUpStatus.COMPLETED ? 'bg-emerald-100 border-emerald-200 text-emerald-700' :
              item.status === FollowUpStatus.PENDING ? 'bg-slate-100 border-slate-200 text-slate-600' : 'bg-blue-100 border-blue-200 text-blue-700'
            }`}>
              {t[item.status.toLowerCase().replace(' ', '') as keyof typeof t] || item.status}
            </span>
          </div>
          
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-gray-500 font-bold">
            <a href={`tel:${item.patient?.phone}`} className="flex items-center gap-1.5 text-emerald-600 hover:underline">
              <Phone size={16} />
              {item.patient?.phone}
            </a>
            <span className="flex items-center gap-1.5">
              <Clock size={16} />
              {t.lastVisit}: {formatDate(item.patient?.lastVisitDate)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          {item.status !== FollowUpStatus.COMPLETED && (
            <>
              <button onClick={() => onStatusUpdate(item.id, FollowUpStatus.LEFT_MESSAGE)} className="p-3 bg-white text-blue-600 border border-blue-100 rounded-xl hover:bg-blue-50 transition-all shadow-sm"><MessageSquare size={20} /></button>
              <button onClick={() => onStatusUpdate(item.id, FollowUpStatus.CALLED)} className="p-3 bg-white text-amber-600 border border-amber-100 rounded-xl hover:bg-amber-50 transition-all shadow-sm"><Phone size={20} /></button>
              <button onClick={() => onStatusUpdate(item.id, FollowUpStatus.COMPLETED)} className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-all shadow-lg font-bold transform active:scale-90"><CheckCircle size={20} />{t.completed}</button>
            </>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-4xl font-black text-gray-900 tracking-tight">{t.followups}</h2>
          <p className="text-gray-500 font-medium">{lang === 'ar' ? 'أكمل المهام لتختفي من القائمة وتجعل عملك سهلاً.' : 'Complete tasks to clear your list and simplify your work.'}</p>
        </div>
        <div className="flex gap-3">
           <div className="bg-white border-2 border-gray-100 px-5 py-2 rounded-2xl flex items-center gap-3 shadow-sm">
              <CheckCircle2 className="text-emerald-500" size={24} />
              <div className="text-sm">
                 <span className="font-black text-xl text-emerald-700">{completedTodayCount}</span> {lang === 'ar' ? 'أنجزت اليوم' : 'Done today'}
              </div>
           </div>
           <div className="bg-emerald-600 text-white px-5 py-2 rounded-2xl flex items-center gap-3 shadow-lg">
              <UserCheck size={24} />
              <div className="text-sm">
                 <span className="font-black text-xl">{fullData.length}</span> {lang === 'ar' ? 'مهمة متبقية' : 'Remaining'}
              </div>
           </div>
        </div>
      </header>

      {/* Filter Tabs */}
      <div className="flex gap-2 p-1 bg-gray-100 rounded-2xl w-fit">
        {(['ALL', ...Object.values(FollowUpStatus)] as const).map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all ${
              filter === s ? 'bg-white text-emerald-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {s === 'ALL' ? t.allCategories : t[s.toLowerCase().replace(' ', '') as keyof typeof t]}
          </button>
        ))}
      </div>

      {/* Urgent Section */}
      {urgentQueue.length > 0 && (
        <section className="space-y-4">
          <h3 className="text-amber-700 font-black text-xs uppercase tracking-widest flex items-center gap-2 px-1">
            <AlertTriangle size={14} />
            {t.urgentSection}
          </h3>
          <div className="grid grid-cols-1 gap-4">
            {urgentQueue.map(renderCard)}
          </div>
        </section>
      )}

      {/* Standard Section */}
      {standardQueue.length > 0 && (
        <section className="space-y-4">
          <h3 className="text-gray-400 font-black text-xs uppercase tracking-widest px-1">
            {t.standardSection}
          </h3>
          <div className="grid grid-cols-1 gap-4">
            {standardQueue.map(renderCard)}
          </div>
        </section>
      )}

      {fullData.length === 0 && (
        <div className="text-center py-24 bg-white rounded-3xl border-4 border-dashed border-gray-100 animate-in fade-in zoom-in duration-500">
          <div className="bg-emerald-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="text-emerald-500" size={48} />
          </div>
          <h3 className="text-gray-900 font-black text-2xl mb-2">{lang === 'ar' ? 'ممتاز! القائمة فارغة' : 'Great job! The list is clear'}</h3>
          <p className="text-gray-400 font-medium">{lang === 'ar' ? 'لقد أتممت جميع المتابعات المطلوبة حالياً.' : 'You have completed all pending follow-ups.'}</p>
          {filter !== 'ALL' && (
            <button onClick={() => setFilter('ALL')} className="mt-6 text-emerald-600 font-bold hover:underline">
               {lang === 'ar' ? 'العودة لعرض الكل' : 'Back to All view'}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default FollowUpQueue;
