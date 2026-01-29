
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { Users, AlertCircle, CheckCircle2, PhoneIncoming, Bell, Star, Wallet, Landmark, TrendingUp, PieChart as PieIcon } from 'lucide-react';
import { DashboardStats } from '../types';
import { translations, Language } from '../translations';

interface DashboardProps {
  stats: DashboardStats;
  lang: Language;
}

const Dashboard: React.FC<DashboardProps> = ({ stats, lang }) => {
  const t = translations[lang];
  
  const financialData = [
    { name: t.totalRevenue, amount: stats.totalRevenue },
    { name: t.totalRemaining, amount: stats.totalRemaining },
  ];

  const categoryData = [
    { name: t.chronic, value: stats.nonTechSavvyCount }, // Simplified mapping for UI
    { name: t.routine, value: stats.totalPatients - stats.nonTechSavvyCount },
  ];

  const COLORS = ['#10b981', '#ef4444', '#3b82f6', '#f59e0b'];

  return (
    <div className="space-y-10 pb-20 animate-in fade-in duration-700">
      <header className="mb-8">
        <h2 className="text-4xl font-black text-gray-900 tracking-tight">{t.dashboard}</h2>
        <p className="text-gray-500 font-medium">{lang === 'ar' ? 'متابعة شاملة للأداء الطبي والوضع المالي الحالي.' : 'Comprehensive tracking of medical performance and financial status.'}</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title={t.totalPatients} value={stats.totalPatients} icon={<Users className="text-blue-600" />} color="bg-blue-50 border-blue-100" />
        <StatCard title={t.totalRevenue} value={stats.totalRevenue} suffix={t.currency} icon={<Landmark className="text-emerald-600" />} color="bg-emerald-50 border-emerald-100" />
        <StatCard title={t.totalRemaining} value={stats.totalRemaining} suffix={t.currency} icon={<AlertCircle className="text-red-600" />} color="bg-red-50 border-red-100" />
        <StatCard title={t.importantStatus} value={stats.importantCount} icon={<Star className="text-amber-600" fill="#f59e0b" />} color="bg-amber-50 border-amber-100" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] shadow-sm border-2 border-gray-50">
          <div className="flex items-center justify-between mb-10">
             <h3 className="text-2xl font-black text-gray-800 flex items-center gap-2">
                <TrendingUp className="text-emerald-500" /> {lang === 'ar' ? 'تحليل الإيرادات والديون' : 'Revenue vs Debt Analysis'}
             </h3>
          </div>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={financialData} layout="vertical" margin={{ left: 40, right: 40 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 14, fontWeight: 900}} />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)'}} />
                <Bar dataKey="amount" radius={[0, 10, 10, 0]} barSize={40}>
                   {financialData.map((entry, index) => <Cell key={`cell-${index}`} fill={index === 0 ? '#10b981' : '#ef4444'} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border-2 border-gray-50">
          <h3 className="text-2xl font-black mb-10 text-gray-800 flex items-center gap-2">
             <PieIcon className="text-blue-500" /> {t.category}
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={70} outerRadius={110} paddingAngle={8} dataKey="value">
                  {categoryData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)'}} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-col gap-3 mt-6">
             {categoryData.map((entry, i) => (
               <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl border border-gray-100">
                 <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded-full shadow-sm" style={{backgroundColor: COLORS[i]}}></div>
                    <span className="text-xs font-black text-gray-500 uppercase tracking-wider">{entry.name}</span>
                 </div>
                 <span className="font-black text-gray-800 text-lg">{entry.value}</span>
               </div>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, color, suffix }: { title: string, value: number, icon: React.ReactNode, color: string, suffix?: string }) => (
  <div className={`p-8 rounded-[2rem] border-2 ${color} shadow-sm transition-all hover:shadow-2xl hover:-translate-y-2 group`}>
    <div className="flex justify-between items-start">
      <div>
        <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2 group-hover:text-gray-600 transition-colors">{title}</p>
        <h4 className="text-4xl font-black text-gray-900 tracking-tighter">
            {value.toLocaleString()} 
            {suffix && <span className="text-sm ml-1 opacity-40 font-black">{suffix}</span>}
        </h4>
      </div>
      <div className="p-4 bg-white/90 rounded-2xl shadow-lg backdrop-blur-sm group-hover:scale-110 transition-transform">{icon}</div>
    </div>
  </div>
);

export default Dashboard;
