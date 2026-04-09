import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
  Plus, Zap, TrendingUp, Target, Clock, BarChart2,
  Sparkles, ArrowRight, Activity, Users, Layers, CheckCircle
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

// Mock chart data — represents engagement over the last 7 days
const mockChartData = [
  { day: 'Mon', engagement: 62, clicks: 40 },
  { day: 'Tue', engagement: 75, clicks: 55 },
  { day: 'Wed', engagement: 68, clicks: 48 },
  { day: 'Thu', engagement: 88, clicks: 70 },
  { day: 'Fri', engagement: 95, clicks: 82 },
  { day: 'Sat', engagement: 80, clicks: 65 },
  { day: 'Sun', engagement: 91, clicks: 77 },
];

const STATUS_COLORS = {
  published: 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
  completed: 'bg-indigo-100 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-400',
  generated: 'bg-violet-100 dark:bg-violet-500/15 text-violet-700 dark:text-violet-400',
  draft: 'bg-gray-100 dark:bg-gray-500/15 text-gray-600 dark:text-gray-400',
};

const BORDER_COLORS = {
  published: 'border-l-emerald-500',
  completed: 'border-l-indigo-500',
  generated: 'border-l-violet-500',
  draft: 'border-l-gray-400',
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#12121A] border border-[#1E1E2A] rounded-xl p-3 shadow-xl text-sm">
        <p className="text-gray-400 text-xs mb-1.5 font-medium">{label}</p>
        {payload.map((p) => (
          <p key={p.dataKey} className="font-bold" style={{ color: p.color }}>
            {p.dataKey === 'engagement' ? '⚡' : '🖱️'} {p.value}%
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [editCampaign, setEditCampaign] = useState(null);
  const navigate = useNavigate();

  const userName = JSON.parse(localStorage.getItem('user') || '{}')?.name || 'Marketing Lead';

  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:5000/api/marketing', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setCampaigns(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCampaigns();
  }, []);

  const handleDelete = async () => {
    if (!deleteConfirmId) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/marketing/${deleteConfirmId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCampaigns(campaigns.filter(c => c._id !== deleteConfirmId));
      setDeleteConfirmId(null);
    } catch (err) {
      alert("Failed to delete campaign");
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await axios.put(`http://localhost:5000/api/marketing/${editCampaign._id}`,
        editCampaign,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCampaigns(campaigns.map(camp => camp._id === editCampaign._id ? res.data : camp));
      setEditCampaign(null);
    } catch (err) {
      alert("Failed to update campaign");
    }
  };

  // Derived KPI stats
  const latestCampaign = campaigns[campaigns.length - 1];
  const latestCaption = latestCampaign?.captions?.[0]?.text;
  const latestScore = latestCampaign?.optimizerResult?.expectedEngagement;
  const activeCampaigns = campaigns.filter(c => c.status === 'published' || c.status === 'generated').length;
  const avgScore = campaigns.length
    ? Math.round(campaigns.reduce((a, c) => a + (c.optimizerResult?.expectedEngagement || 0), 0) / campaigns.length)
    : 0;

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="animate-fade-in-up space-y-8 pb-8">

      {/* ─── HERO / WELCOME HEADER ─── */}
      <div className="relative rounded-2xl overflow-hidden p-7"
        style={{ background: 'linear-gradient(135deg, #1a1030 0%, #0D1520 50%, #0a1225 100%)' }}>
        {/* Glow blobs */}
        <div className="absolute -top-10 -right-10 w-64 h-64 rounded-full bg-indigo-600/20 blur-[80px] pointer-events-none" />
        <div className="absolute -bottom-10 left-20 w-48 h-48 rounded-full bg-emerald-500/15 blur-[60px] pointer-events-none" />
        <div className="absolute inset-0 dot-grid opacity-20 pointer-events-none" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent" />

        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-semibold uppercase tracking-widest text-emerald-400">Quantum Engine Online</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-1">
              Welcome back, <span className="gradient-brand-text">{userName}</span> 👋
            </h1>
            <p className="text-gray-400 text-sm">Your AI marketing command center is ready.</p>
          </div>
          <button
            id="create-campaign-btn"
            onClick={() => navigate('/generate')}
            className="inline-flex items-center gap-2 px-5 py-3 gradient-brand text-white rounded-xl font-bold text-sm hover:opacity-90 transition shadow-lg shadow-indigo-600/30 flex-shrink-0 group"
          >
            <Sparkles size={17} className="group-hover:rotate-12 transition-transform" />
            Create Campaign
            <ArrowRight size={15} />
          </button>
        </div>
      </div>

      {/* ─── KPI CARDS STRIP ─── */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1: Total Campaigns */}
        <div className="bg-white dark:bg-[#12121A] border border-[#E4E6EF] dark:border-[#1E1E2A] rounded-xl p-5 card-hover">
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center">
              <Layers size={18} className="text-indigo-600 dark:text-indigo-400" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Total</span>
          </div>
          <p className="text-3xl font-extrabold text-gray-900 dark:text-white">{campaigns.length}</p>
          <p className="text-xs text-gray-500 mt-0.5 font-medium">Total Campaigns</p>
        </div>

        {/* Card 2: Active */}
        <div className="bg-white dark:bg-[#12121A] border border-[#E4E6EF] dark:border-[#1E1E2A] rounded-xl p-5 card-hover">
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
              <Activity size={18} className="text-emerald-600 dark:text-emerald-400" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Live</span>
          </div>
          <p className="text-3xl font-extrabold text-gray-900 dark:text-white">{activeCampaigns}</p>
          <p className="text-xs text-gray-500 mt-0.5 font-medium">Active Campaigns</p>
        </div>

        {/* Card 3: Avg Engagement Score */}
        <div className="bg-white dark:bg-[#12121A] border border-[#E4E6EF] dark:border-[#1E1E2A] rounded-xl p-5 card-hover">
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 rounded-lg bg-violet-50 dark:bg-violet-500/10 flex items-center justify-center">
              <Zap size={18} className="text-violet-600 dark:text-violet-400" fill="currentColor" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Avg</span>
          </div>
          <p className="text-3xl font-extrabold text-gray-900 dark:text-white">
            {avgScore > 0 ? avgScore : '--'}<span className="text-lg text-gray-400">/100</span>
          </p>
          <p className="text-xs text-gray-500 mt-0.5 font-medium">Avg Quantum Score</p>
        </div>

        {/* Card 4: Latest Score */}
        <div className="bg-white dark:bg-[#12121A] border border-[#E4E6EF] dark:border-[#1E1E2A] rounded-xl p-5 card-hover">
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 rounded-lg bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center">
              <TrendingUp size={18} className="text-amber-600 dark:text-amber-400" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Latest</span>
          </div>
          <p className="text-3xl font-extrabold text-gray-900 dark:text-white">
            {latestScore ? latestScore : '--'}<span className="text-lg text-gray-400">{latestScore ? '/100' : ''}</span>
          </p>
          <p className="text-xs text-gray-500 mt-0.5 font-medium">Latest Campaign Score</p>
        </div>
      </div>

      {/* ─── MAIN CONTENT GRID: Latest Ad + Chart ─── */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">

        {/* Latest AI-Generated Ad Preview */}
        <div className="xl:col-span-2 bg-white dark:bg-[#12121A] border border-[#E4E6EF] dark:border-[#1E1E2A] rounded-2xl overflow-hidden card-hover">
          <div className="px-5 pt-5 pb-3 flex items-center justify-between border-b border-[#E4E6EF] dark:border-[#1E1E2A]">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-indigo-500" />
              <h3 className="text-sm font-bold text-gray-900 dark:text-white">Latest AI Ad</h3>
            </div>
            {latestCampaign && (
              <button
                onClick={() => navigate(`/campaigns/${latestCampaign._id}`)}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
              >
                View <ArrowRight size={12} />
              </button>
            )}
          </div>

          {latestCampaign ? (
            <div className="p-5">
              {/* Ad image placeholder */}
              <div className="w-full h-40 rounded-xl bg-gradient-to-br from-indigo-900/40 via-violet-900/30 to-emerald-900/20 border border-indigo-500/10 flex items-center justify-center mb-4 relative overflow-hidden">
                <div className="absolute inset-0 dot-grid opacity-20" />
                <div className="relative text-center">
                  <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center mx-auto mb-2 shadow-lg">
                    <Zap size={20} className="text-white" fill="white" />
                  </div>
                  <p className="text-xs font-bold text-indigo-300 uppercase tracking-widest">AI Visual</p>
                </div>
                {/* Score badge */}
                {latestScore && (
                  <div className="absolute top-2 right-2 px-2 py-1 rounded-lg bg-emerald-500/90 backdrop-blur-sm text-white text-xs font-bold">
                    ⚡ {latestScore}/100
                  </div>
                )}
              </div>

              <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-1">{latestCampaign.productName}</h4>
              {latestCaption && (
                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed italic line-clamp-2">
                  "{latestCaption}"
                </p>
              )}

              <div className="mt-4 flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[11px] font-semibold">{latestCampaign.audience}</span>
                <span className="px-2 py-0.5 rounded-full bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 text-[11px] font-semibold">{latestCampaign.goal}</span>
                <span className="px-2 py-0.5 rounded-full bg-gray-50 dark:bg-gray-500/10 text-gray-600 dark:text-gray-400 text-[11px] font-semibold capitalize">{latestCampaign.tone}</span>
              </div>
            </div>
          ) : (
            <div className="p-10 text-center">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center mx-auto mb-3">
                <Sparkles className="text-indigo-500" size={22} />
              </div>
              <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">No ads yet</p>
              <p className="text-xs text-gray-400">Generate your first AI campaign to see a preview here</p>
              <button onClick={() => navigate('/generate')} className="mt-4 text-xs font-bold text-indigo-600 hover:underline">
                Create now →
              </button>
            </div>
          )}
        </div>

        {/* Engagement Chart */}
        <div className="xl:col-span-3 bg-white dark:bg-[#12121A] border border-[#E4E6EF] dark:border-[#1E1E2A] rounded-2xl p-5">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <BarChart2 size={16} className="text-indigo-500" />
              <h3 className="text-sm font-bold text-gray-900 dark:text-white">Performance Analytics</h3>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-gray-400 font-medium">
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-indigo-500" />Engagement</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-400" />Clicks</span>
            </div>
          </div>
          <p className="text-xs text-gray-400 mb-5">7-day simulated campaign performance overview</p>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={mockChartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="gradEngagement" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#5B4CF5" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#5B4CF5" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradClicks" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(150,150,200,0.08)" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} domain={[0, 100]} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="engagement" stroke="#5B4CF5" strokeWidth={2} fill="url(#gradEngagement)" dot={false} />
              <Area type="monotone" dataKey="clicks" stroke="#10B981" strokeWidth={2} fill="url(#gradClicks)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ─── RECENT CAMPAIGNS ─── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Target size={16} className="text-gray-400" />
            <h3 className="text-sm font-bold text-gray-900 dark:text-white">Recent Campaigns</h3>
            <span className="px-1.5 py-0.5 rounded-full bg-gray-100 dark:bg-[#1E1E2A] text-gray-600 dark:text-gray-400 text-[11px] font-bold">{campaigns.length}</span>
          </div>
          <button
            onClick={() => navigate('/campaigns')}
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
          >
            View all <ArrowRight size={12} />
          </button>
        </div>

        {campaigns.length === 0 ? (
          <div className="bg-white dark:bg-[#12121A] rounded-2xl border border-[#E4E6EF] dark:border-[#1E1E2A] p-14 text-center">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center mx-auto mb-4">
              <Target className="text-indigo-500" size={26} />
            </div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white mb-1">No campaigns yet</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">Create your first AI-powered marketing campaign to get started.</p>
            <button onClick={() => navigate('/generate')} className="inline-flex items-center gap-2 px-5 py-2.5 gradient-brand text-white rounded-xl text-sm font-bold hover:opacity-90 transition shadow-md shadow-indigo-500/25">
              <Plus size={16} /> Create First Campaign
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {campaigns.slice(-6).reverse().map((c) => {
              const statusKey = (c.status || 'draft').toLowerCase();
              const borderColor = BORDER_COLORS[statusKey] || 'border-l-gray-400';
              const statusColor = STATUS_COLORS[statusKey] || STATUS_COLORS.draft;

              return (
                <div
                  key={c._id}
                  className={`bg-white dark:bg-[#12121A] rounded-xl border border-[#E4E6EF] dark:border-[#1E1E2A] border-l-4 ${borderColor} p-5 card-hover cursor-pointer group`}
                  onClick={() => navigate(`/campaigns/${c._id}`)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-bold text-gray-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{c.productName}</h4>
                      <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusColor}`}>
                        {c.status || 'draft'}
                      </span>
                    </div>
                    {c.optimizerResult && (
                      <div className="flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 flex-shrink-0 ml-2">
                        <Zap size={13} fill="currentColor" />
                        {c.optimizerResult.expectedEngagement}/100
                      </div>
                    )}
                  </div>

                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    <span className="font-medium text-gray-700 dark:text-gray-300">Audience:</span> {c.audience}
                  </p>
                  <div className="mt-3 pt-3 border-t border-[#E4E6EF] dark:border-[#1E1E2A] flex items-center justify-between">
                    <span className="flex items-center gap-1 text-[11px] text-gray-400">
                      <Clock size={11} />
                      {new Date(c.createdAt).toLocaleDateString()}
                    </span>
                    <span className="text-[11px] font-semibold text-indigo-500 hover:underline">Open →</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ─── DELETE MODAL ─── */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 dark:bg-black/70 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#12121A] rounded-2xl shadow-2xl max-w-sm w-full p-6 border border-[#E4E6EF] dark:border-[#1E1E2A]">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Delete Campaign?</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">This action cannot be undone.</p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setDeleteConfirmId(null)} className="px-4 py-2 text-sm font-semibold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-[#1E1E2A] rounded-lg hover:bg-gray-200 transition">Cancel</button>
              <button onClick={handleDelete} className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition">Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* ─── EDIT MODAL ─── */}
      {editCampaign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 dark:bg-black/70 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#12121A] rounded-2xl shadow-2xl max-w-md w-full p-6 border border-[#E4E6EF] dark:border-[#1E1E2A]">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-5">Edit Campaign</h3>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              {['productName', 'audience', 'goal'].map((field) => (
                <div key={field}>
                  <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                    {field === 'productName' ? 'Product Name' : field === 'audience' ? 'Target Audience' : 'Marketing Goal'}
                  </label>
                  <input
                    type="text" required
                    className="w-full px-3.5 py-2.5 border border-[#E4E6EF] dark:border-[#1E1E2A] dark:bg-[#0A0A0E] dark:text-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={editCampaign[field]}
                    onChange={e => setEditCampaign({ ...editCampaign, [field]: e.target.value })}
                  />
                </div>
              ))}
              <div className="flex justify-end gap-3 pt-4 border-t border-[#E4E6EF] dark:border-[#1E1E2A]">
                <button type="button" onClick={() => setEditCampaign(null)} className="px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-semibold text-white gradient-brand rounded-lg hover:opacity-90 transition">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
