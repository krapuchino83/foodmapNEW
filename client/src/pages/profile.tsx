import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { Settings } from "lucide-react";
import { Link } from "wouter";

const DATA = [
  { name: 'Углеводы', value: 400, color: '#FCD34D' }, // Yellow
  { name: 'Белки', value: 300, color: '#FB923C' }, // Orange
  { name: 'Жиры', value: 300, color: '#86EFAC' },   // Green
];

export default function ProfileScreen() {
  return (
    <div className="h-full px-6 pt-6 pb-24 flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-display font-bold">Профиль</h1>
        <Link href="/settings">
          <button className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-foreground hover:bg-secondary/20 transition-colors">
            <Settings size={20} />
          </button>
        </Link>
      </div>

      {/* Profile Card */}
      <div className="clay-card p-6 mb-8 flex items-center gap-4 bg-gradient-to-br from-white to-orange-50/50">
        <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-2xl border-2 border-white shadow-sm">
          👤
        </div>
        <div>
           <h2 className="font-bold text-lg">Алексей Иванов</h2>
           <p className="text-sm text-muted-foreground">Premium Подписка</p>
        </div>
      </div>

      {/* Chart */}
      <div className="flex-1 bg-white rounded-[32px] p-6 shadow-[var(--shadow-soft)] relative overflow-hidden">
         <h3 className="font-bold text-center mb-4">Дневная норма</h3>
         
         <div className="h-64 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={DATA}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            
            {/* Center Text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
               <span className="text-3xl font-bold font-display">2100</span>
               <span className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Ккал</span>
            </div>
         </div>

         <div className="grid grid-cols-3 gap-2 mt-4">
            {DATA.map((item) => (
               <div key={item.name} className="flex flex-col items-center bg-background rounded-xl p-2">
                  <div className="w-2 h-2 rounded-full mb-2" style={{ backgroundColor: item.color }} />
                  <span className="text-xs font-bold text-muted-foreground">{item.name}</span>
                  <span className="font-bold text-sm">34%</span>
               </div>
            ))}
         </div>
      </div>
    </div>
  );
}
