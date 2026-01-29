
import React from 'react';
import { LayoutDashboard, Users, PhoneCall, ClipboardList, LogOut } from 'lucide-react';
import { translations, Language } from '../translations';

interface SidebarProps {
  currentView: string;
  setView: (view: string) => void;
  lang: Language;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, lang }) => {
  const t = translations[lang];
  const menuItems = [
    { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard },
    { id: 'followups', label: t.followups, icon: PhoneCall },
    { id: 'patients', label: t.patients, icon: Users },
    { id: 'history', label: t.history, icon: ClipboardList },
  ];

  return (
    <div className={`w-64 bg-slate-900 h-screen text-white flex flex-col fixed ${lang === 'ar' ? 'right-0' : 'left-0'} top-0 z-50`}>
      <div className="p-6">
        <h1 className="text-xl font-bold flex items-center gap-2 text-emerald-400">
          <PhoneCall size={24} />
          {t.title}
        </h1>
        <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">{t.assistantPortal}</p>
      </div>

      <nav className="flex-1 px-4 py-4">
        <ul className="space-y-2">
          {menuItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => setView(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  currentView === item.id ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <item.icon size={20} />
                <span className="font-medium">{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white transition-colors">
          <LogOut size={20} />
          <span className="font-medium">{t.logout}</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
