
import React from 'react';

interface ManualProps {
  onBack: () => void;
  mode: 'admin' | 'voter';
}

const Manual: React.FC<ManualProps> = ({ onBack, mode }) => {
  const isVoter = mode === 'voter';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 md:p-12 transition-colors duration-300">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-12 border-b border-slate-200 dark:border-slate-800 pb-10">
          <div className="flex items-center gap-6">
            <div className={`w-20 h-20 rounded-3xl flex items-center justify-center text-5xl shadow-2xl ${isVoter ? 'bg-blue-600 shadow-blue-500/20' : 'bg-slate-800 shadow-slate-500/20'}`}>
              {isVoter ? '🗳️' : '⚙️'}
            </div>
            <div>
              <h1 className="text-4xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
                {isVoter ? 'คู่มือการลงคะแนนโหวต' : 'คู่มือการจัดการระบบ'}
              </h1>
              <p className={`font-bold text-sm uppercase tracking-[0.2em] mt-2 ${isVoter ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500'}`}>
                {isVoter ? 'Voter Instruction Guide' : 'Administrator Technical Setup'}
              </p>
            </div>
          </div>

          <button 
            onClick={onBack}
            className={`px-8 py-3 rounded-xl font-black text-xs transition-all shadow-xl active:scale-95 ${isVoter ? 'bg-blue-600 text-white hover:bg-blue-500' : 'bg-slate-800 text-white hover:bg-slate-700'}`}
          >
            ← ย้อนกลับหน้า{isVoter ? 'แรก' : 'จัดการ'}
          </button>
        </div>

        {isVoter ? (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { step: "01", title: "เข้าสู่ระบบ", desc: "ใช้รหัสนักศึกษา 11 หลัก และเลือกแผนกวิชาที่ท่านสังกัดให้ถูกต้อง", icon: "🔑" },
                { step: "02", title: "ศึกษานโยบาย", desc: "อ่านนโยบายและนวัตกรรมที่ผู้สมัครนำเสนอ เพื่อประโยชน์ของรุ่นเรา", icon: "📖" },
                { step: "03", title: "ลงคะแนน", desc: "เลือกเบอร์ที่ท่านเชื่อมั่น หรือเลือกไม่ประสงค์ลงคะแนน", icon: "✅" }
              ].map((item, idx) => (
                <div key={idx} className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm transition-all group">
                  <div className="w-14 h-14 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center text-2xl font-black mb-6 group-hover:scale-110 transition-transform">
                    {item.icon}
                  </div>
                  <div className="text-blue-600 font-black text-xs uppercase tracking-widest mb-2">Step {item.step}</div>
                  <h3 className="text-xl font-black text-slate-800 dark:text-slate-100 mb-4">{item.title}</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed font-medium">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <section className="bg-white dark:bg-slate-900 rounded-[3rem] p-8 md:p-12 shadow-sm border border-slate-100 dark:border-slate-800">
              <h2 className="text-2xl font-black mb-8 flex items-center gap-4 text-slate-800 dark:text-slate-100">
                <span className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-xl">01</span>
                การเตรียมฐานข้อมูล (Google Sheets)
              </h2>
              <div className="space-y-10">
                <p className="text-slate-600 dark:text-slate-400 font-medium leading-relaxed">กรุณาสร้างแผ่นงาน (Sheet) ชื่อ 'candidates' และ 'votes' พร้อมหัวตารางที่ถูกต้องตามที่ระบุไว้ใน Admin Dashboard</p>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};

export default Manual;
