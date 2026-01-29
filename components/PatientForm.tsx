
import React, { useState, useRef } from 'react';
import { X, Star, Archive, Wallet, History, PlusCircle, Calendar, MessageSquare, BadgeCent, Activity, Image as ImageIcon, FileText, Upload, Trash2, Eye, RefreshCw } from 'lucide-react';
import { Patient, PatientCategory, PaymentType, VisitRecord, Attachment } from '../types';
import { translations, Language } from '../translations';
import { formatDate, fileToBase64 } from '../utils/logic';

interface PatientFormProps {
  onClose: () => void;
  onSubmit: (data: any) => void;
  initialData?: Patient;
  lang: Language;
}

const PatientForm: React.FC<PatientFormProps> = ({ onClose, onSubmit, initialData, lang }) => {
  const t = translations[lang];
  const patientFileInputRef = useRef<HTMLInputElement>(null);
  const visitFileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    phone: initialData?.phone || '',
    category: initialData?.category || PatientCategory.ROUTINE,
    isImportant: initialData?.isImportant || false,
    isArchived: initialData?.isArchived || false,
    lastVisitDate: initialData?.lastVisitDate || new Date().toISOString().split('T')[0],
    nextFollowUpDate: initialData?.nextFollowUpDate || '',
    needsRecurring: initialData?.needsRecurring || false,
    frequencyDays: initialData?.frequencyDays || 30,
    treatmentPlan: initialData?.treatmentPlan || '',
    notes: initialData?.notes || '',
    totalFee: initialData?.totalFee || 0,
    amountPaid: initialData?.amountPaid || 0,
    paymentType: initialData?.paymentType || PaymentType.FIXED,
    visitHistory: initialData?.visitHistory || [] as VisitRecord[],
    attachments: initialData?.attachments || [] as Attachment[]
  });

  const [newVisit, setNewVisit] = useState({
    date: new Date().toISOString().split('T')[0],
    notes: '',
    amountPaid: 0,
    visitCost: 0,
    attachments: [] as Attachment[]
  });

  const [showAddVisit, setShowAddVisit] = useState(false);
  const [previewFile, setPreviewFile] = useState<Attachment | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, target: 'patient' | 'visit') => {
    const files = e.target.files;
    if (!files) return;

    const newAttachments: Attachment[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.size > 2 * 1024 * 1024) {
        alert(t.maxSizeAlert);
        continue;
      }
      const base64 = await fileToBase64(file);
      newAttachments.push({
        id: crypto.randomUUID(),
        name: file.name,
        type: file.type,
        data: base64,
        size: file.size
      });
    }

    if (target === 'patient') {
      setFormData({ ...formData, attachments: [...formData.attachments, ...newAttachments] });
    } else {
      setNewVisit({ ...newVisit, attachments: [...newVisit.attachments, ...newAttachments] });
    }
    e.target.value = '';
  };

  const removeAttachment = (id: string, target: 'patient' | 'visit') => {
    if (target === 'patient') {
      setFormData({ ...formData, attachments: formData.attachments.filter(a => a.id !== id) });
    } else {
      setNewVisit({ ...newVisit, attachments: newVisit.attachments.filter(a => a.id !== id) });
    }
  };

  const syncTotalFromVisits = () => {
    const totalCost = formData.visitHistory.reduce((acc, v) => acc + (v.visitCost || 0), 0);
    setFormData({ ...formData, totalFee: totalCost });
  };

  const handleAddVisit = () => {
    const visit: VisitRecord = {
      id: crypto.randomUUID(),
      date: newVisit.date,
      notes: newVisit.notes,
      amountPaid: newVisit.amountPaid,
      visitCost: newVisit.visitCost,
      attachments: newVisit.attachments
    };

    const updatedHistory = [visit, ...formData.visitHistory];
    const newTotalPaid = formData.amountPaid + newVisit.amountPaid;
    
    // التحديث التلقائي للمطلوب إذا كان نظام دفع بالزيارة
    let newTotalFee = formData.totalFee;
    if (formData.paymentType === PaymentType.PER_VISIT) {
      newTotalFee += newVisit.visitCost;
    }

    setFormData({
      ...formData,
      visitHistory: updatedHistory,
      amountPaid: newTotalPaid,
      totalFee: newTotalFee,
      lastVisitDate: newVisit.date
    });

    setNewVisit({ date: new Date().toISOString().split('T')[0], notes: '', amountPaid: 0, visitCost: 0, attachments: [] });
    setShowAddVisit(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    onClose();
  };

  const renderAttachments = (attachments: Attachment[], target: 'patient' | 'visit') => (
    <div className="flex flex-wrap gap-3 mt-3">
      {attachments.map(file => (
        <div key={file.id} className="relative group w-24 h-24 bg-gray-100 rounded-xl overflow-hidden border-2 border-gray-200 shadow-sm transition-all hover:border-emerald-400">
          {file.type.startsWith('image/') ? (
            <img src={file.data} alt={file.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-2 text-gray-400">
               <FileText size={24} />
               <span className="text-[8px] font-black text-center mt-1 truncate w-full px-1">{file.name}</span>
            </div>
          )}
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
             <button type="button" onClick={() => setPreviewFile(file)} className="p-1.5 bg-white text-emerald-600 rounded-lg shadow-md hover:bg-emerald-50 transition-colors">
                <Eye size={16} />
             </button>
             <button type="button" onClick={() => removeAttachment(file.id, target)} className="p-1.5 bg-white text-red-600 rounded-lg shadow-md hover:bg-red-50 transition-colors">
                <Trash2 size={16} />
             </button>
          </div>
        </div>
      ))}
      <button 
        type="button" 
        onClick={() => (target === 'patient' ? patientFileInputRef : visitFileInputRef).current?.click()}
        className="w-24 h-24 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center text-gray-400 hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-600 transition-all group"
      >
        <Upload size={24} className="group-hover:bounce" />
        <span className="text-[8px] font-black mt-1 uppercase">{t.uploadFile}</span>
      </button>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-y-auto max-h-[95vh] animate-in fade-in zoom-in duration-200">
        <div className="p-6 border-b flex justify-between items-center bg-gray-50 sticky top-0 z-10">
          <h2 className="text-2xl font-black text-gray-800 flex items-center gap-2">
            {initialData ? <Activity className="text-emerald-500" /> : <PlusCircle className="text-emerald-500" />}
            {initialData ? t.patients : t.newPatient}
          </h2>
          <button onClick={onClose} className="bg-white p-2 rounded-full shadow-sm text-gray-400 hover:text-gray-600 transition-all border border-gray-100">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          <div className="flex gap-4">
            <button type="button" onClick={() => setFormData({...formData, isImportant: !formData.isImportant})}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl border-2 transition-all ${formData.isImportant ? 'bg-red-50 border-red-400 text-red-700 font-black shadow-inner' : 'bg-white border-gray-100 text-gray-400 font-bold'}`}>
              <Star size={20} fill={formData.isImportant ? "currentColor" : "none"} /> {t.importantStatus}
            </button>
            <button type="button" onClick={() => setFormData({...formData, isArchived: !formData.isArchived})}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl border-2 transition-all ${formData.isArchived ? 'bg-slate-100 border-slate-400 text-slate-700 font-black shadow-inner' : 'bg-white border-gray-100 text-gray-400 font-bold'}`}>
              <Archive size={20} /> {t.isArchived}
            </button>
          </div>

          <section className="space-y-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase mb-1">{t.name}</label>
                  <input required type="text" className="w-full px-4 py-3 bg-gray-50 border-2 border-transparent focus:border-emerald-500 rounded-2xl outline-none transition-all font-bold" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase mb-1">{t.phone}</label>
                  <input required type="tel" className="w-full px-4 py-3 bg-gray-50 border-2 border-transparent focus:border-emerald-500 rounded-2xl outline-none transition-all font-bold" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
                </div>
             </div>
          </section>

          {/* الحسابات المالية المطورة */}
          <section className="p-6 bg-blue-50/50 rounded-3xl border-2 border-blue-100 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-blue-800 flex items-center gap-2">
                <Wallet size={18} /> {t.financials}
              </h3>
              <div className="flex gap-2 p-1 bg-white rounded-xl shadow-sm border border-blue-100">
                 <button type="button" onClick={() => setFormData({...formData, paymentType: PaymentType.FIXED})} className={`px-4 py-1.5 text-[10px] font-black rounded-lg transition-all ${formData.paymentType === PaymentType.FIXED ? 'bg-blue-600 text-white' : 'text-blue-400 hover:bg-blue-50'}`}>{t.fixedPayment}</button>
                 <button type="button" onClick={() => setFormData({...formData, paymentType: PaymentType.PER_VISIT})} className={`px-4 py-1.5 text-[10px] font-black rounded-lg transition-all ${formData.paymentType === PaymentType.PER_VISIT ? 'bg-blue-600 text-white' : 'text-blue-400 hover:bg-blue-50'}`}>{t.perVisitPayment}</button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                   <label className="block text-[10px] font-black text-blue-700 uppercase">{t.totalFee}</label>
                   {formData.paymentType === PaymentType.PER_VISIT && (
                     <button type="button" onClick={syncTotalFromVisits} className="text-[8px] font-black text-blue-500 hover:text-blue-700 flex items-center gap-0.5" title={t.autoSync}>
                        <RefreshCw size={10} />
                     </button>
                   )}
                </div>
                <input type="number" className="w-full px-4 py-3 rounded-2xl border-2 border-blue-200 bg-white font-black text-blue-900 focus:border-blue-500 outline-none" value={formData.totalFee} onChange={(e) => setFormData({...formData, totalFee: parseFloat(e.target.value) || 0})} />
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-emerald-700 uppercase">{t.amountPaid}</label>
                <div className="relative">
                   <input type="number" readOnly className="w-full px-4 py-3 rounded-2xl border-2 border-emerald-100 bg-emerald-50/50 font-black text-emerald-800 outline-none" value={formData.amountPaid} />
                   <BadgeCent className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-300" size={18} />
                </div>
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-red-700 uppercase">{t.remainingAmount}</label>
                <div className="w-full px-4 py-3 rounded-2xl border-2 border-red-100 bg-red-50/50 font-black text-red-800">
                  {Math.max(0, formData.totalFee - formData.amountPaid)} {t.currency}
                </div>
              </div>
            </div>
          </section>

          <section className="p-6 bg-slate-50 rounded-3xl border-2 border-gray-100 space-y-4">
             <div className="flex items-center gap-2 text-slate-800">
                <ImageIcon size={18} className="text-emerald-500" />
                <span className="font-black text-sm uppercase tracking-wider">{t.attachments}</span>
             </div>
             <input type="file" multiple className="hidden" ref={patientFileInputRef} onChange={(e) => handleFileUpload(e, 'patient')} />
             {renderAttachments(formData.attachments, 'patient')}

             <div className="pt-4">
                <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 flex items-center gap-1">
                   <MessageSquare size={12} /> {t.notes}
                </label>
                <textarea 
                  rows={4} 
                  className="w-full px-4 py-3 bg-white border-2 border-gray-100 rounded-2xl outline-none font-bold text-sm focus:border-emerald-400 transition-all shadow-sm"
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  placeholder={lang === 'ar' ? 'اكتب ملاحظات الحالة هنا...' : 'Write clinical notes here...'}
                />
             </div>
          </section>

          <div>
            <label className="block text-xs font-black text-gray-400 uppercase mb-3">{t.category}</label>
            <div className="flex flex-wrap gap-4">
              {[PatientCategory.CHRONIC, PatientCategory.ROUTINE, PatientCategory.NON_TECH_SAVVY].map(cat => (
                <label key={cat} className={`flex-1 min-w-[120px] flex flex-col items-center justify-center gap-1 p-4 border-2 rounded-2xl cursor-pointer transition-all ${formData.category === cat ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-inner' : 'border-gray-100 text-gray-400 hover:bg-gray-50'}`}>
                  <input type="radio" className="hidden" checked={formData.category === cat} onChange={() => setFormData({ ...formData, category: cat })} />
                  <span className="font-black text-sm">
                    {cat === PatientCategory.CHRONIC ? t.chronic : cat === PatientCategory.NON_TECH_SAVVY ? t.nonTech : t.routine}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {initialData && (
            <section className="bg-emerald-50/30 p-6 rounded-3xl border-2 border-emerald-100 space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-black text-gray-800 flex items-center gap-2">
                  <History className="text-emerald-600" size={20} /> {t.visitHistory}
                </h3>
                <button type="button" onClick={() => setShowAddVisit(!showAddVisit)} className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-black hover:bg-emerald-700 transition-all flex items-center gap-2 shadow-md">
                  <PlusCircle size={16} /> {t.addVisit}
                </button>
              </div>

              {showAddVisit && (
                <div className="bg-white p-6 rounded-2xl border-2 border-emerald-300 shadow-xl space-y-4 animate-in slide-in-from-top-4">
                   <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[10px] font-black text-emerald-600 mb-1">{t.visitDate}</label>
                        <input type="date" className="w-full px-3 py-2 border rounded-xl outline-none text-sm font-bold" value={newVisit.date} onChange={(e) => setNewVisit({...newVisit, date: e.target.value})} />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-blue-600 mb-1">{t.costThisVisit}</label>
                        <input type="number" className="w-full px-3 py-2 border rounded-xl outline-none text-sm font-black" value={newVisit.visitCost} onChange={(e) => setNewVisit({...newVisit, visitCost: parseFloat(e.target.value) || 0})} />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-emerald-600 mb-1">{t.paidThisVisit}</label>
                        <input type="number" className="w-full px-3 py-2 border rounded-xl outline-none text-sm font-black" value={newVisit.amountPaid} onChange={(e) => setNewVisit({...newVisit, amountPaid: parseFloat(e.target.value) || 0})} />
                      </div>
                   </div>
                   <div>
                      <label className="block text-[10px] font-black text-emerald-600 mb-1">{t.visitNotes}</label>
                      <textarea rows={3} className="w-full px-3 py-2 border rounded-xl outline-none text-sm font-bold" value={newVisit.notes} onChange={(e) => setNewVisit({...newVisit, notes: e.target.value})} />
                   </div>
                   <div>
                      <label className="block text-[10px] font-black text-emerald-600 mb-2">{t.attachments}</label>
                      <input type="file" multiple className="hidden" ref={visitFileInputRef} onChange={(e) => handleFileUpload(e, 'visit')} />
                      {renderAttachments(newVisit.attachments, 'visit')}
                   </div>
                   <button type="button" onClick={handleAddVisit} className="w-full py-3 bg-emerald-600 text-white rounded-xl font-black shadow-lg hover:bg-emerald-700"> {t.save} </button>
                </div>
              )}

              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {formData.visitHistory.map((v, idx) => (
                  <div key={v.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden group hover:border-emerald-200 transition-all">
                    <div className="flex justify-between items-start mb-3">
                       <span className="flex items-center gap-1.5 text-xs font-black text-gray-400 bg-gray-50 px-2.5 py-1.5 rounded-lg border border-gray-100">
                          <Calendar size={14} /> {formatDate(v.date)}
                       </span>
                       <div className="flex gap-2">
                          <span className="text-[10px] font-black bg-blue-50 text-blue-600 px-2 py-1 rounded-lg border border-blue-100"> {v.visitCost} ج.م </span>
                          <span className="text-[10px] font-black bg-emerald-50 text-emerald-600 px-2 py-1 rounded-lg border border-emerald-100"> {v.amountPaid} ج.م </span>
                       </div>
                    </div>
                    <p className="text-gray-700 text-sm font-bold leading-relaxed whitespace-pre-wrap pl-2 border-l-4 border-emerald-500 mb-3">{v.notes}</p>
                    
                    {v.attachments && v.attachments.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-50">
                         {v.attachments.map(att => (
                           <button type="button" key={att.id} onClick={() => setPreviewFile(att)} className="w-10 h-10 rounded-lg overflow-hidden border border-gray-100 shadow-sm">
                              {att.type.startsWith('image/') ? (
                                <img src={att.data} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-400">
                                   <FileText size={16} />
                                </div>
                              )}
                           </button>
                         ))}
                      </div>
                    )}
                    {idx === 0 && <span className="absolute -top-1 right-10 bg-emerald-500 text-white text-[8px] font-black px-2 py-0.5 rounded-b-lg shadow-sm">LATEST</span>}
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="pt-8 flex gap-4 sticky bottom-0 bg-white border-t">
            <button type="button" onClick={onClose} className="flex-1 py-4 border-2 border-gray-100 rounded-2xl font-black text-gray-400 hover:bg-gray-50 transition-all">{t.cancel}</button>
            <button type="submit" className="flex-1 py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black shadow-xl transform active:scale-95 transition-all text-lg">{t.save}</button>
          </div>
        </form>
      </div>

      {previewFile && (
        <div className="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center p-8" onClick={() => setPreviewFile(null)}>
           <button className="absolute top-6 right-6 text-white bg-white/10 p-3 rounded-full hover:bg-white/20 transition-all">
              <X size={32} />
           </button>
           <div className="max-w-4xl w-full flex flex-col items-center gap-4" onClick={e => e.stopPropagation()}>
              {previewFile.type.startsWith('image/') ? (
                <img src={previewFile.data} alt={previewFile.name} className="max-h-[80vh] w-auto rounded-xl shadow-2xl" />
              ) : (
                <div className="bg-white p-12 rounded-3xl flex flex-col items-center gap-6">
                   <FileText size={80} className="text-slate-200" />
                   <div className="text-center">
                      <p className="text-xl font-black text-slate-800">{previewFile.name}</p>
                      <p className="text-sm text-slate-400">{(previewFile.size / 1024).toFixed(1)} KB</p>
                   </div>
                   <a href={previewFile.data} download={previewFile.name} className="px-8 py-3 bg-emerald-600 text-white rounded-xl font-black hover:bg-emerald-700 transition-all">
                      Download Document
                   </a>
                </div>
              )}
              <p className="text-white/60 font-black text-xs uppercase tracking-widest">{previewFile.name}</p>
           </div>
        </div>
      )}
    </div>
  );
};

export default PatientForm;
