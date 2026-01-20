import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { Settings, Zap, Target, Activity } from "lucide-react";
import { Link } from "wouter";

const DATA = [
  { name: 'Углеводы', value: 400, color: '#FCD34D', g: '210г' }, // Yellow
  { name: 'Белки', value: 300, color: '#FB923C', g: '150г' }, // Orange
  { name: 'Жиры', value: 300, color: '#86EFAC', g: '80г' },   // Green
];

export default function ProfileScreen() {
  return (
    <div className="h-full px-6 pt-6 pb-24 flex flex-col bg-[#FBF9F6]">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-display font-bold text-[#1A1A1A]">Профиль</h1>
        <Link href="/settings">
          <button className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-[#1A1A1A] hover:bg-orange-50 transition-colors border border-white">
            <Settings size={22} />
          </button>
        </Link>
      </div>

      {/* Profile Card */}
      <div className="bg-white rounded-[32px] p-6 mb-8 flex items-center gap-5 border border-white shadow-soft relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-5">
           <Activity size={80} />
        </div>
        <div className="w-20 h-20 rounded-3xl bg-orange-100 flex items-center justify-center text-3xl border-4 border-white shadow-sm shrink-0">
          👤
        </div>
        <div className="relative z-10">
           <h2 className="font-bold text-xl text-[#1A1A1A]">Алексей Иванов</h2>
           <div className="flex items-center gap-2 mt-1">
             <span className="px-3 py-1 bg-orange-500 text-white text-[10px] font-bold rounded-full uppercase tracking-wider">Premium</span>
             <span className="text-xs text-muted-foreground font-medium">С нами 1 год</span>
           </div>
        </div>
      </div>

      {/* Main Stats Card */}
      <div className="flex-1 bg-white rounded-[40px] p-8 shadow-soft border border-white flex flex-col">
         <div className="flex justify-between items-center mb-8">
            <div className="flex flex-col">
               <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Дневная норма</span>
               <div className="flex items-baseline gap-1">
                 <span className="text-4xl font-display font-bold text-primary">2100</span>
                 <span className="text-sm font-bold text-muted-foreground uppercase">ккал</span>
               </div>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center text-primary">
               <Target size={24} />
            </div>
         </div>
         
         {/* Chart Section */}
         <div className="flex-1 min-h-[220px] relative mb-8">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={DATA}
                  cx="50%"
                  cy="50%"
                  innerRadius={75}
                  outerRadius={100}
                  paddingAngle={8}
                  dataKey="value"
                  stroke="none"
                  cornerRadius={10}
                >
                  {DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
               <Zap size={28} className="text-orange-400 mb-1 fill-orange-400" />
               <span className="text-sm font-bold text-[#1A1A1A]">Активен</span>
            </div>
         </div>

         {/* Nutrients List */}
         <div className="space-y-4">
            {DATA.map((item) => (
               <div key={item.name} className="flex items-center justify-between p-4 bg-[#FBF9F6] rounded-2xl border border-white shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-sm font-bold text-[#4A4A4A]">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-[#1A1A1A]">{item.g}</span>
                    <span className="text-[10px] font-bold px-2 py-1 bg-white rounded-lg text-muted-foreground border border-white">34%</span>
                  </div>
               </div>
            ))}
         </div>
      </div>
    </div>
  );
}
