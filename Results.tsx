
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Candidate, VoteRecord, DEPARTMENT_COLORS } from './types';

interface ResultsProps {
  candidates: Candidate[];
  votes: VoteRecord[];
  onBack: () => void;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#f97316', '#84cc16', '#6366f1'];

const Results: React.FC<ResultsProps> = ({ candidates, votes, onBack }) => {
  const totalVotes = votes.length;
  const noVoteCount = votes.filter(v => v.votedFor === 'none').length;
  const maxVotes = Math.max(...candidates.map(c => c.votes), noVoteCount, 1);

  const sortedCandidates = useMemo(() => {
    return [...candidates].sort((a, b) => b.votes - a.votes);
  }, [candidates]);

  const chartData = useMemo(() => {
    const list = sortedCandidates.slice(0, 5).map(c => ({
      name: `เบอร์ ${c.number}`,
      votes: c.votes,
      fullName: c.name
    }));
    
    if (noVoteCount > 0 || list.length === 0) {
      list.push({
        name: 'ไม่ลงคะแนน',
        votes: noVoteCount,
        fullName: 'ไม่ประสงค์ลงคะแนน'
      });
    }
    
    return list;
  }, [sortedCandidates, noVoteCount]);

  return (
    <div className="max-w-5xl mx-auto py-10 px-4 flex flex-col min-h-screen">
      <div className="bg-white dark:bg-slate-900 rounded-[3rem] shadow-2xl p-8 md:p-12 mb-8 animate-in slide-in-from-bottom duration-500 border border-slate-100 dark:border-slate-800 transition-colors">
        <div className="text-center mb-10">
          <div className="inline-block p-4 bg-green-500/10 rounded-full mb-4 border border-green-500/20">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">สรุปผลการลงคะแนนทั้งหมด</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">ขอบคุณนักศึกษาทุกคนที่ร่วมแสดงพลังประชาธิปไตย</p>
        </div>

        <div className="mb-12">
          <h3 className="text-center font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest text-xs mb-6">กราฟแสดงคะแนน 5 อันดับแรก</h3>
          <div className="h-[300px] min-h-[300px] w-full relative">
            <ResponsiveContainer width="99%" height="99%">
              <BarChart data={chartData} layout="vertical" margin={{ left: 20, right: 30 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontWeight: 'bold', fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: 'transparent'}}
                  contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '1rem', color: '#1e293b', fontSize: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="votes" radius={[0, 10, 10, 0]} barSize={25}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <span className="text-xl">📋</span> รายชื่อและคะแนนโหวตรายบุคคล
            </h3>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">เรียงตามคะแนน</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sortedCandidates.map((candidate) => (
              <div 
                key={candidate.id} 
                className="flex items-center justify-between p-5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800 hover:border-blue-200 dark:hover:border-blue-500/30 transition-all group relative overflow-hidden"
              >
                <div 
                  className="absolute left-0 bottom-0 top-0 bg-blue-500/5 dark:bg-blue-500/10 transition-all duration-1000" 
                  style={{ width: `${(candidate.votes / maxVotes) * 100}%` }}
                ></div>
                <div className="flex items-center gap-4 relative z-10 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-900 flex items-center justify-center font-black text-blue-600 dark:text-blue-400 shadow-sm border border-slate-200 dark:border-slate-700 shrink-0">
                    {candidate.number}
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm truncate">{candidate.name}</h4>
                    <p className="text-[10px] font-bold uppercase tracking-wide truncate" style={{ color: DEPARTMENT_COLORS[candidate.candidateDept] }}>
                      {candidate.candidateDept}
                    </p>
                  </div>
                </div>
                <div className="text-right relative z-10 shrink-0">
                  <div className="text-lg font-black text-slate-700 dark:text-slate-200 leading-none">
                    {candidate.votes}
                  </div>
                  <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">โหวต</div>
                </div>
              </div>
            ))}

            <div className="flex items-center justify-between p-5 bg-slate-100 dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 transition-all group relative overflow-hidden">
               <div 
                  className="absolute left-0 bottom-0 top-0 bg-slate-400/5 dark:bg-slate-400/10 transition-all duration-1000" 
                  style={{ width: `${(noVoteCount / maxVotes) * 100}%` }}
                ></div>
              <div className="flex items-center gap-4 relative z-10 min-w-0">
                <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-black text-slate-500 dark:text-slate-400 border border-slate-300 dark:border-slate-700 shrink-0">
                  X
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm truncate">ไม่ประสงค์ลงคะแนน</h4>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest truncate">Abstain</p>
                </div>
              </div>
              <div className="text-right relative z-10 shrink-0">
                <div className="text-lg font-black text-slate-700 dark:text-slate-300 leading-none">{noVoteCount}</div>
                <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">เสียง</div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 p-6 bg-slate-50 dark:bg-slate-800/30 rounded-3xl border border-slate-100 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-center md:text-left">
            <h4 className="text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest text-[10px]">Total Participation</h4>
            <div className="text-2xl font-black text-slate-800 dark:text-slate-100">รวมผู้ใช้สิทธิ์ทั้งหมด {totalVotes} คน</div>
          </div>
          <button
            onClick={onBack}
            className="w-full md:w-auto bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 px-10 rounded-2xl transition-all shadow-lg border border-blue-400/30 active:scale-95"
          >
            เสร็จสิ้น / กลับหน้าหลัก
          </button>
        </div>
      </div>
    </div>
  );
};

export default Results;
