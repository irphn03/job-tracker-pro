import React, { useState, useEffect } from 'react';
import { db } from './firebase';
import { ref, set, onValue, push, remove } from "firebase/database";
import { PlusCircle, Briefcase, Trash2, Clock, CheckCircle, XCircle, Search, Zap, Target, Award, Rocket } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function App() {
  const [jobs, setJobs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [toast, setToast] = useState('');
  const [form, setForm] = useState({ company: '', role: '', status: 'Applied' });

  // 1. CLOUD SYNC
  useEffect(() => {
    const jobsRef = ref(db, 'jobs/');
    onValue(jobsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const jobList = Object.entries(data).map(([id, val]) => ({ id, ...val }));
        setJobs(jobList.reverse());
      } else {
        setJobs([]);
      }
    });
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const addJob = (e) => {
    e.preventDefault();
    if (!form.company || !form.role) return;
    push(ref(db, 'jobs/'), form);
    setForm({ company: '', role: '', status: 'Applied' });
    showToast("DEPLOYED TO CLOUD");
  };

  const deleteJob = (id) => {
    remove(ref(db, `jobs/${id}`));
    showToast("ENTRY DELETED");
  };

  const toggleStatus = (id, currentStatus) => {
    const statuses = ['Applied', 'Interviewing', 'Offered', 'Rejected'];
    const nextStatus = statuses[(statuses.indexOf(currentStatus) + 1) % statuses.length];
    if (nextStatus === 'Offered') confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
    set(ref(db, `jobs/${id}/status`), nextStatus);
    showToast(`UPDATED TO ${nextStatus.toUpperCase()}`);
  };

  // 2. SEARCH FILTER
  const filteredJobs = jobs.filter(j => 
    j.company.toLowerCase().includes(searchTerm.toLowerCase()) || 
    j.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 selection:bg-blue-500/30 overflow-x-hidden pb-20">
      {/* Background Glows */}
      <div className="fixed top-0 -left-4 w-96 h-96 bg-blue-600 rounded-full mix-blend-multiply filter blur-[128px] opacity-10 animate-pulse"></div>
      <div className="fixed bottom-0 -right-4 w-96 h-96 bg-purple-600 rounded-full mix-blend-multiply filter blur-[128px] opacity-10 animate-pulse"></div>

      <div className="relative max-w-6xl mx-auto px-6 py-12">
        {/* Floating Toast Notification */}
        {toast && (
          <div className="fixed top-10 left-1/2 -translate-x-1/2 z-50 bg-blue-600 text-white text-[10px] font-black px-6 py-3 rounded-2xl shadow-[0_0_30px_rgba(37,99,235,0.5)] border border-white/20 animate-bounce tracking-widest">
            {toast}
          </div>
        )}

        {/* Header */}
        <header className="mb-16 text-center lg:text-left flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <h1 className="text-7xl font-black tracking-tighter italic bg-gradient-to-r from-blue-400 via-indigo-400 to-emerald-400 bg-clip-text text-transparent mb-2">
              PRO_TRACKER
            </h1>
            <p className="text-slate-500 font-bold uppercase tracking-[0.4em] text-[10px]">Cloud-Synced Command Center</p>
          </div>
          <div className="flex gap-4 justify-center">
            <div className="bg-white/5 border border-white/10 px-6 py-4 rounded-3xl backdrop-blur-xl">
              <p className="text-[10px] font-black text-slate-500 uppercase mb-1">Success Rate</p>
              <p className="text-2xl font-black text-emerald-400">
                {jobs.length ? Math.round((jobs.filter(j => j.status === 'Offered').length / jobs.length) * 100) : 0}%
              </p>
            </div>
          </div>
        </header>

        {/* Global Progress Bar */}
        <div className="mb-12 h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(37,99,235,0.5)]"
            style={{ width: `${(jobs.length / 20) * 100}%` }}
          ></div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <StatBox icon={<Briefcase />} label="Total Apps" count={jobs.length} color="blue" />
          <StatBox icon={<Target />} label="Active Rounds" count={jobs.filter(j => j.status === 'Interviewing').length} color="purple" />
          <StatBox icon={<Award />} label="Offers" count={jobs.filter(j => j.status === 'Offered').length} color="emerald" />
        </div>

        {/* Input & Search */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
          <div className="lg:col-span-2 bg-white/[0.03] border border-white/10 p-8 rounded-[2.5rem] backdrop-blur-3xl shadow-2xl">
            <form onSubmit={addJob} className="flex flex-col md:flex-row gap-4">
              <input 
                className="flex-1 bg-white/[0.05] border border-white/10 p-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm uppercase font-bold" 
                placeholder="COMPANY" 
                value={form.company} 
                onChange={(e) => setForm({...form, company: e.target.value})} 
              />
              <input 
                className="flex-1 bg-white/[0.05] border border-white/10 p-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm uppercase font-bold" 
                placeholder="POSITION" 
                value={form.role} 
                onChange={(e) => setForm({...form, role: e.target.value})} 
              />
              <button className="bg-blue-600 hover:bg-blue-500 p-5 rounded-2xl transition-all shadow-lg active:scale-95">
                <PlusCircle size={24} />
              </button>
            </form>
          </div>

          <div className="relative group">
            <input 
              type="text"
              placeholder="FILTER_COMMAND..."
              className="w-full h-full bg-white/[0.03] border border-white/10 p-8 rounded-[2.5rem] outline-none focus:border-blue-500/50 transition-all text-xs font-black tracking-widest pl-16"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute left-8 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500" size={20} />
          </div>
        </div>

        {/* Job Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredJobs.map((job) => (
            <div key={job.id} className="group relative bg-white/[0.02] border border-white/5 p-8 rounded-[3rem] hover:bg-white/[0.04] transition-all duration-500 hover:-translate-y-2">
              <div className="flex justify-between items-start mb-10">
                <div className={`p-4 rounded-2xl ${statusStyles[job.status].bg}`}>
                  {statusStyles[job.status].icon}
                </div>
                <button onClick={() => deleteJob(job.id)} className="opacity-0 group-hover:opacity-100 p-2 text-slate-600 hover:text-rose-500 transition-all">
                  <Trash2 size={18} />
                </button>
              </div>
              
              <h3 className="text-2xl font-black text-white mb-1 uppercase tracking-tighter">{job.role}</h3>
              <p className="text-blue-500 font-bold text-[10px] uppercase tracking-[0.3em] mb-10">{job.company}</p>
              
              <div className="flex items-center justify-between pt-6 border-t border-white/5">
                <button 
                  onClick={() => toggleStatus(job.id, job.status)} 
                  className={`px-6 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all hover:scale-105 active:scale-95 ${statusStyles[job.status].badge}`}
                >
                  {job.status} 🔄
                </button>
                <div className="flex gap-1">
                  <div className="w-1 h-1 rounded-full bg-blue-500 animate-ping"></div>
                  <span className="text-[8px] font-black text-slate-700 uppercase">Live</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredJobs.length === 0 && (
          <div className="text-center py-32 opacity-20">
            <Rocket size={48} className="mx-auto mb-4" />
            <p className="font-black tracking-[0.5em] text-[10px]">NO_MATCHING_DATA</p>
          </div>
        )}
      </div>
    </div>
  );
}

function StatBox({ icon, label, count, color }) {
  const themes = {
    blue: "text-blue-400 border-blue-500/20 bg-blue-500/5 shadow-blue-500/5",
    purple: "text-purple-400 border-purple-500/20 bg-purple-500/5 shadow-purple-500/5",
    emerald: "text-emerald-400 border-emerald-500/20 bg-emerald-500/5 shadow-emerald-500/5",
  };
  return (
    <div className={`p-10 rounded-[3rem] border backdrop-blur-xl transition-all hover:border-white/20 ${themes[color]}`}>
      <div className="flex justify-between items-center mb-4">
        <div className="opacity-50">{React.cloneElement(icon, { size: 24 })}</div>
        <span className="text-5xl font-black italic tracking-tighter">{count}</span>
      </div>
      <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">{label}</span>
    </div>
  );
}

const statusStyles = {
  Applied: { bg: "bg-blue-500/10", badge: "bg-blue-500/10 text-blue-400 border border-blue-500/20", icon: <Clock /> },
  Interviewing: { bg: "bg-purple-500/10", badge: "bg-purple-500/10 text-purple-400 border border-purple-500/20", icon: <Target /> },
  Offered: { bg: "bg-emerald-500/10", badge: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20", icon: <CheckCircle /> },
  Rejected: { bg: "bg-rose-500/10", badge: "bg-rose-500/10 text-rose-400 border border-rose-500/20", icon: <XCircle /> },
};