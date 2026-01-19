
import React, { useState } from 'react';
import { Candidate } from './types';

interface VoterSelectionProps {
  candidates: Candidate[];
  onConfirm: (number: number | 'none') => void;
  onBack: () => void;
}

const VoterSelection: React.FC<VoterSelectionProps> = ({ candidates, onConfirm, onBack }) => {
  const [selected, setSelected] = useState<number | 'none' | null>(null);

  const handleConfirm = () => {
    if (selected === null) return;
    onConfirm(selected);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4 transition-colors">
      <div className="w-full bg-red-600 dark:bg-red-600/90 backdrop-blur-sm py-3 overflow-hidden fixed top-0 left-0 z-50 border-b border-red-500/30">
        <div className="whitespace-nowrap animate-marquee flex items-center">
          <span className="text-white font-bold text-lg md:text-xl px-4 uppercase tracking-wider">
            ท่านสามารถเลือกประธานรุ่นได้แค่คนเดียว! ท่านสามารถเลือกประธานรุ่นได้แค่คนเดียว! ท่านสามารถเลือกประธานรุ่นได้แค่คนเดียว! 
          </span>
          <span className="text-white font-bold text-lg md:text-xl px-4 uppercase tracking-wider">
            ท่านสามารถเลือกประธานรุ่นได้แค่คนเดียว! ท่านสามารถเลือกประธานรุ่นได้แค่คนเดียว! ท่านสามารถเลือกประธานรุ่นได้แค่คนเดียว! 
          </span>
        </div>
      </div>

      <div className="w-full max-w-3xl bg-white dark:bg-slate-900 mt-16 p-8 md:p-12 rounded-[3rem] shadow-2xl border border-slate-100 dark:border-slate-800 animate-in slide-in-from-bottom duration-500 transition-colors">
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-black text-slate-800 dark:text-slate-100 mb-2">
            เลือกประธานรุ่นที่คุณชื่นชอบ
          </h1>
          <p className="text-slate-500">โปรดเลือกหมายเลขของผู้สมัครที่ท่านต้องการ</p>
        </div>

        <div className="grid grid-cols-4 md:grid-cols-5 gap-4 mb-8">
          {candidates.map((candidate) => (
            <button
              key={candidate.id}
              onClick={() => setSelected(candidate.number)}
              className={`
                aspect-square rounded-2xl flex items-center justify-center text-2xl font-black transition-all duration-200 border-4
                ${selected === candidate.number 
                  ? 'bg-blue-600 text-white border-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.5)] scale-110 z-10' 
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border-slate-100 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-700 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-200 dark:hover:border-slate-600 shadow-sm'}
              `}
            >
              {candidate.number}
            </button>
          ))}
        </div>

        <button
          onClick={() => setSelected('none')}
          className={`
            w-full py-4 rounded-2xl text-xl font-bold transition-all duration-200 border-4 mb-8
            ${selected === 'none'
              ? 'bg-slate-800 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-600 dark:border-slate-300 shadow-lg'
              : 'bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border-slate-100 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-700 hover:text-slate-600 dark:hover:text-slate-300 shadow-sm'}
          `}
        >
          ไม่ประสงค์ลงคะแนน
        </button>

        <div className="flex flex-col md:flex-row gap-4">
          <button
            onClick={onBack}
            className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-2xl font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-all border border-slate-200 dark:border-slate-700"
          >
            ย้อนกลับ
          </button>
          <button
            onClick={handleConfirm}
            disabled={selected === null}
            className={`
              flex-[2] py-4 rounded-2xl font-bold text-xl shadow-xl transition-all
              ${selected === null 
                ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed border border-slate-300 dark:border-slate-700' 
                : 'bg-green-600 hover:bg-green-500 text-white transform active:scale-95 border border-green-400/30 shadow-green-900/20'}
            `}
          >
            ยืนยันการลงคะแนน
          </button>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        .animate-marquee { animation: marquee 15s linear infinite; }
      `}} />
    </div>
  );
};

export default VoterSelection;
