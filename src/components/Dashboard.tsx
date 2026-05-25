import React, { useState } from 'react';
import { Search, GitBranch, Star, Users, Activity, Loader2, AlertCircle } from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
  BarChart, Bar
} from 'recharts';
import type { AnalysisResponse } from '../types';
import { cn } from '../lib/utils';
import { format } from 'date-fns';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

export function Dashboard() {
  const [repoUrl, setRepoUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<AnalysisResponse | null>(null);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repoUrl) return;

    // Parse URL or just owner/repo
    let owner = '';
    let repo = '';
    try {
      const match = repoUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/);
      if (match) {
        owner = match[1];
        repo = match[2];
      } else {
        const parts = repoUrl.split('/');
        if (parts.length === 2) {
          owner = parts[0];
          repo = parts[1];
        } else {
          throw new Error('Invalid format. Use owner/repo or a full GitHub URL.');
        }
      }
      
      // Clean up repo name (remove .git if present)
      repo = repo.replace(/\.git$/, '');
      
      setLoading(true);
      setError(null);
      
      const res = await fetch(`/api/analyze?owner=${owner}&repo=${repo}`);
      const json = await res.json();
      
      if (!res.ok) {
        throw new Error(json.error || 'Failed to analyze repository (GitHub API rate limit may be exceeded)');
      }
      
      setData(json);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatActivityData = (activity: any[]) => {
    return activity.map(w => ({
      ...w,
      date: format(new Date(w.week * 1000), 'MMM d, yyyy')
    }));
  };

  return (
    <div className="min-h-screen bg-[#0A0B0E] text-slate-300 font-sans flex flex-col">
      <header className="border-b border-slate-800 bg-[#0F1117]">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-8 h-8 bg-sky-500 rounded flex items-center justify-center text-white">
              <GitBranch className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold tracking-tighter text-white">RepoPulse</h1>
          </div>
          
          <form onSubmit={handleAnalyze} className="max-w-3xl">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-slate-500" />
              </div>
              <input
                type="text"
                className="block w-full pl-10 pr-32 py-3 border border-slate-800 rounded bg-slate-900/50 shadow-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-sm text-white font-mono transition-shadow placeholder:text-slate-500"
                placeholder="e.g. facebook/react or github URL"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
              />
              <button
                type="submit"
                disabled={loading}
                className="absolute inset-y-1.5 right-1.5 px-4 py-1.5 bg-sky-600 text-white font-medium rounded hover:bg-sky-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-sky-500 disabled:opacity-50 transition-colors flex items-center text-sm"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Analyze'}
              </button>
            </div>
          </form>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-6 space-y-6">
        {error && (
          <div className="bg-rose-500/10 border-l-4 border-rose-500 p-4 rounded flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-rose-500 mt-0.5 flex-shrink-0" />
            <div className="text-rose-400">
              <h3 className="font-medium">Analysis Failed</h3>
              <p className="mt-1 text-sm">{error}</p>
            </div>
          </div>
        )}

        {data && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-slate-900/50 p-4 rounded border border-slate-800 flex items-center space-x-4">
                <div className="p-2 bg-sky-500/10 text-sky-400 rounded">
                  <Star className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-1">Stars</p>
                  <p className="text-2xl font-mono font-bold text-white">
                    {data.repo.stargazers_count.toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="bg-slate-900/50 p-4 rounded border border-slate-800 flex items-center space-x-4">
                <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded">
                  <GitBranch className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-1">Forks</p>
                  <p className="text-2xl font-mono font-bold text-white">
                    {data.repo.forks_count.toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="bg-slate-900/50 p-4 rounded border border-slate-800 flex items-center space-x-4">
                <div className="p-2 bg-rose-500/10 text-rose-400 rounded">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-1">Bus Factor</p>
                  <p className="text-2xl font-mono font-bold text-rose-500">
                    {data.busFactor}
                  </p>
                  <p className="text-[10px] text-rose-500/70 mt-1 uppercase font-bold tracking-tight">Devs for 50% commits</p>
                </div>
              </div>
              <div className="bg-slate-900/50 p-4 rounded border border-slate-800 flex items-center space-x-4">
                <div className="p-2 bg-amber-500/10 text-amber-400 rounded">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-1">Total Commits (Year)</p>
                  <p className="text-2xl font-mono font-bold text-white">
                    {data.activity.reduce((sum, w) => sum + w.total, 0).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Commit Activity */}
              <div className="lg:col-span-2 bg-[#0A0B0E] p-5 rounded border border-slate-800">
                <div className="flex flex-col space-y-1 mb-6">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Commit Velocity (Last 52 Weeks)</h3>
                </div>
                {data.activity.length > 0 ? (
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={formatActivityData(data.activity)}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                        <XAxis 
                          dataKey="date" 
                          tickFormatter={(tick) => tick.split(' ')[0]} 
                          tick={{ fontSize: 10, fill: '#64748b' }}
                          axisLine={false}
                          tickLine={false}
                          minTickGap={30}
                        />
                        <YAxis 
                          tick={{ fontSize: 10, fill: '#64748b' }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <RechartsTooltip 
                          contentStyle={{ backgroundColor: '#0f1117', borderColor: '#1e293b', color: '#cdd5e0', borderRadius: '4px', fontSize: '12px' }}
                          itemStyle={{ color: '#bae6fd' }}
                        />
                        <Line type="monotone" dataKey="total" name="Commits" stroke="#0ea5e9" strokeWidth={2} dot={false} activeDot={{ r: 4, fill: '#0ea5e9', stroke: '#0f1117' }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-72 flex items-center justify-center text-slate-500 text-sm font-mono">
                    No recent commit activity found.
                  </div>
                )}
              </div>

              {/* Language Distribution */}
              <div className="bg-[#0A0B0E] p-5 rounded border border-slate-800">
                <div className="flex flex-col space-y-1 mb-6">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Language Distribution</h3>
                </div>
                {data.languages.length > 0 ? (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={data.languages}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={90}
                          paddingAngle={2}
                          dataKey="value"
                        >
                          {data.languages.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <RechartsTooltip 
                          formatter={(value: number) => `${(value / 1024).toFixed(1)} KB`}
                          contentStyle={{ backgroundColor: '#0f1117', borderColor: '#1e293b', color: '#cdd5e0', borderRadius: '4px', fontSize: '12px' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="mt-4 flex flex-wrap gap-2 justify-center">
                      {data.languages.slice(0, 5).map((lang, idx) => (
                        <div key={lang.name} className="flex items-center text-xs text-slate-400">
                          <span className="w-2 h-2 rounded mr-1.5" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                          {lang.name}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="h-72 flex items-center justify-center text-slate-500 text-sm font-mono">
                    Language data unavailable.
                  </div>
                )}
              </div>
            </div>

            {/* Top Contributors */}
            <div className="bg-[#0A0B0E] p-5 rounded border border-slate-800">
               <div className="flex flex-col space-y-1 mb-6">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Core Contributors</h3>
                </div>
              {data.contributors.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {data.contributors.map((c) => (
                    <div key={c.author} className="flex items-center gap-3 p-3 bg-slate-900/40 rounded border border-slate-800/50">
                      <img src={c.avatar_url} alt={c.author} className="w-8 h-8 rounded-full shadow-sm" />
                      <div className="flex-1 overflow-hidden">
                        <p className="text-xs font-bold text-white truncate">{c.author}</p>
                        <p className="text-[10px] font-mono text-slate-400">{c.commits} commits</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-slate-500 text-sm font-mono py-8">
                  No contributor data found.
                </div>
              )}
            </div>

          </div>
        )}
      </main>
    </div>
  );
}
