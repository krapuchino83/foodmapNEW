import { ScrollText, CheckCircle, Clock } from "lucide-react";

const STEPS = [
  { id: 1, time: "08:00", title: "Утренняя Гидратация", desc: "Выпить 500мл воды с лимоном", done: true },
  { id: 2, time: "08:30", title: "БАДы и Витамины", desc: "Принять Омега-3 и Витамин D", done: true },
  { id: 3, time: "09:00", title: "Завтрак", desc: "Белковая овсянка с ягодами", done: false },
  { id: 4, time: "13:00", title: "Обед", desc: "Салат с куриной грудкой", done: false },
  { id: 5, time: "16:00", title: "Перекус", desc: "Горсть миндаля", done: false },
];

export default function ProtocolScreen() {
  return (
    <div className="h-full px-6 pt-6 pb-24">
       <header className="mb-8">
          <h1 className="text-2xl font-display font-bold mb-2">Протокол дня</h1>
          <div className="h-2 w-full bg-secondary/20 rounded-full overflow-hidden">
            <div className="h-full bg-primary w-[40%] rounded-full" />
          </div>
          <div className="flex justify-between mt-2 text-xs font-medium text-muted-foreground">
            <span>Прогресс</span>
            <span>40%</span>
          </div>
       </header>

       <div className="space-y-6 relative">
          {/* Timeline Line */}
          <div className="absolute left-[19px] top-4 bottom-4 w-[2px] bg-border z-0" />

          {STEPS.map((step) => (
            <div key={step.id} className="relative z-10 flex gap-4">
               <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border-4 border-background ${
                 step.done ? "bg-green-500 text-white" : "bg-white text-muted-foreground shadow-sm"
               }`}>
                  {step.done ? <CheckCircle size={18} /> : <Clock size={18} />}
               </div>
               
               <div className={`flex-1 p-4 rounded-2xl border ${
                 step.done ? "bg-green-50/50 border-green-100" : "bg-white border-white shadow-sm"
               }`}>
                  <div className="flex justify-between items-start mb-1">
                    <h3 className={`font-bold ${step.done ? "text-green-800" : "text-foreground"}`}>{step.title}</h3>
                    <span className="text-xs font-mono bg-background px-2 py-1 rounded text-muted-foreground">{step.time}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{step.desc}</p>
               </div>
            </div>
          ))}
       </div>
    </div>
  );
}
