
import React from 'react';
import { User, Candidate, DEPARTMENT_COLORS } from './types';

interface VotingBoardProps {
  user: User;
  candidates: Candidate[];
  onNext: () => void;
  onLogout: () => void;
}

const VotingBoard: React.FC<VotingBoardProps> = ({ user, candidates, onNext, onLogout }) => {
  return (
    <div className="max-w-6xl mx-auto py-10 px-4">
      <header className="flex flex-col md:flex-row justify-between items-center mb-10 bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 transition-colors">
        <div className="mb-4 md:mb-0">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">ผู้โหวต: {user.studentId}</h2>
          <p className="font-black text-xs uppercase" style={{ color: DEPARTMENT_COLORS[user.department] || '#60a5fa' }}>{user.department}</p>
        </div>
        <button
          onClick={onLogout}
          className="px-8 py-2 bg-red-500/5 dark:bg-red-500/10 text-red-600 dark:text-red-400 rounded-full font-black text-xs uppercase hover:bg-red-500/10 dark:hover:bg-red-500/20 transition-colors border border-red-200 dark:border-red-500/20"
        >
          ออกจากระบบ
        </button>
      </header>

      <div className="text-center mb-12">
        <h1 className="text-4xl font-black text-slate-900 dark:text-slate-100 mb-4 tracking-tight">
          รายชื่อผู้สมัครประธานรุ่น
        </h1>
        <p className="text-slate-500 dark:text-slate-400 font-medium">
          โปรดศึกษานโยบายหาเสียงของผู้สมัครทุกคนก่อนตัดสินใจลงคะแนน
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl border border-slate-100 dark:border-slate-800 mb-10 overflow-hidden transition-colors">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-400 dark:text-slate-500">
                <th className="p-8 text-center text-[10px] font-black uppercase tracking-widest w-1/3">ผู้สมัคร</th>
                <th className="p-8 text-center text-[10px] font-black uppercase tracking-widest">นโยบายหาเสียง</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {candidates.map((candidate) => (
                <tr key={candidate.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors">
                  <td className="p-8">
                    <div className="flex flex-col items-center">
                      <div className="mb-4 text-3xl font-black text-blue-600 dark:text-blue-500">
                        {candidate.number}
                      </div>
                      <div className="w-32 h-32 md:w-44 md:h-44 rounded-3xl overflow-hidden shadow-2xl mb-6 border-4 border-white dark:border-slate-800">
                        <img
                          src={candidate.image || 'https://picsum.photos/400/400'}
                          alt={candidate.name}
                          className="w-full h-full object-cover transition-all duration-300"
                          onError={(e) => { (e.target as HTMLImageElement).src = 'https://picsum.photos/400/400'; }}
                        />
                      </div>
                      <div className="text-center">
                        <div className="text-xl font-black text-slate-800 dark:text-slate-100 mb-1">{candidate.name}</div>
                        <div 
                          className="text-[10px] font-black px-3 py-1 rounded-full inline-block border bg-opacity-10 uppercase tracking-widest"
                          style={{ 
                            color: DEPARTMENT_COLORS[candidate.candidateDept] || '#64748b',
                            borderColor: (DEPARTMENT_COLORS[candidate.candidateDept] || '#64748b') + '40',
                            backgroundColor: (DEPARTMENT_COLORS[candidate.candidateDept] || '#64748b') + '10'
                          }}
                        >
                          {candidate.candidateDept}
                        </div>
                      </div>
                    </div>
                  </td>
                  
                  <td className="p-8">
                    <div className="flex flex-col items-center justify-center text-center max-w-lg mx-auto">
                      <p className="text-2xl text-slate-700 dark:text-slate-300 font-medium italic leading-relaxed">
                        "{candidate.description}"
                      </p>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex justify-center pb-10">
        <button
          onClick={onNext}
          disabled={candidates.length === 0}
          className="bg-blue-600 hover:bg-blue-500 disabled:opacity-30 disabled:cursor-not-allowed text-white font-black py-5 px-16 rounded-3xl shadow-2xl shadow-blue-600/20 transform hover:scale-105 active:scale-95 transition-all text-xl"
        >
          อ่านนโยบายแล้ว กดปุ่มถัดไปเพื่อลงคะแนน
        </button>
      </div>
    </div>
  );
};

export default VotingBoard;
