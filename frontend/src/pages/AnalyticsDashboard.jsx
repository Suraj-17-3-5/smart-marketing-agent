import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { Target, TrendingUp, MousePointerClick, Users, Lightbulb, ArrowUpRight, Zap } from 'lucide-react';

const dataOverTime = [
  { name: 'Mon', engagement: 4000, clicks: 2400 },
  { name: 'Tue', engagement: 3000, clicks: 1398 },
  { name: 'Wed', engagement: 2000, clicks: 9800 },
  { name: 'Thu', engagement: 2780, clicks: 3908 },
  { name: 'Fri', engagement: 1890, clicks: 4800 },
  { name: 'Sat', engagement: 2390, clicks: 3800 },
  { name: 'Sun', engagement: 3490, clicks: 4300 },
];

const topCampaignsFallback = [
  { name: 'Holiday Sale XL', score: 95 },
  { name: 'GenZ Shoes', score: 88 },
  { name: 'Tech Gadget Launch', score: 83 },
  { name: 'Organic Coffee', score: 79 },
];

const STAT_CARDS = (totalCampaigns, avgEngagement) => [
  {
    label: 'Total Campaigns', value: totalCampaigns, icon: <Target size={20} />,
    color: 'from-indigo-500 to-violet-600', shadowColor: 'shadow-indigo-500/20', trend: '+12%'
  },
  {
    label: 'Avg Engagement', value: avgEngagement ? `${avgEngagement}%` : '--', icon: <TrendingUp size={20} />,
    color: 'from-emerald-500 to-teal-600', shadowColor: 'shadow-emerald-500/20', trend: '+8%'
  },
  {
    label: 'Total Clicks (sim)', value: '0', icon: <MousePointerClick size={20} />,
    color: 'from-blue-500 to-cyan-600', shadowColor: 'shadow-blue-500/20', trend: '+23%'
  },
  {
    label: 'Target Reach', value: '1.2M', icon: <Users size={20} />,
    color: 'from-rose-500 to-pink-600', shadowColor: 'shadow-rose-500/20', trend: '+5%'
  },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-[#12121A] border border-[#E4E6EF] dark:border-[#1E1E2A] rounded-xl p-3 shadow-lg text-xs">
        <p className="font-bold text-gray-700 dark:text-gray-300 mb-1">{label}</p>
        {payload.map((item, i) => (
          <p key={i} style={{ color: item.color }} className="font-semibold">
            {item.name}: {item.value.toLocaleString()}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function AnalyticsDashboard() {
  const [campaigns, setCampaigns] = useState([]);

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
      }
    };
    fetchCampaigns();
  }, []);

  const totalCampaigns = campaigns.length;

  const avgEngagement = useMemo(() => {
    const optimized = campaigns.filter(c => c.optimizerResult?.expectedEngagement);
    if (optimized.length === 0) return 0;
    return (optimized.reduce((acc, c) => acc + c.optimizerResult.expectedEngagement, 0) / optimized.length).toFixed(1);
  }, [campaigns]);

  const dynamicTopCampaigns = useMemo(() => {
    const optimized = campaigns
      .filter(c => c.optimizerResult)
      .map(c => ({ name: c.productName, score: c.optimizerResult.expectedEngagement }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
    return optimized.length >= 2 ? optimized : topCampaignsFallback;
  }, [campaigns]);

  const dynamicInsights = useMemo(() => {
    const insights = [];
    if (campaigns.length === 0) return insights;

    const platformCounts = {};
    const toneCounts = {};
    let lowestCampaign = null;
    let highestCampaign = null;

    campaigns.forEach(c => {
      if (c.tone) toneCounts[c.tone] = (toneCounts[c.tone] || 0) + 1;
      if (c.optimizerResult?.expectedEngagement) {
        c.optimizerResult.platforms?.forEach(p => { platformCounts[p] = (platformCounts[p] || 0) + 1; });
        if (!lowestCampaign || c.optimizerResult.expectedEngagement < lowestCampaign.optimizerResult.expectedEngagement) lowestCampaign = c;
        if (!highestCampaign || c.optimizerResult.expectedEngagement > highestCampaign.optimizerResult.expectedEngagement) highestCampaign = c;
      }
    });

    const topPlatform = Object.keys(platformCounts).sort((a, b) => platformCounts[b] - platformCounts[a])[0];
    if (topPlatform) insights.push({ tag: 'Platform', text: `Focus on ${topPlatform} — quantum analysis identifies it as your highest-yield channel.` });

    const popularTone = Object.keys(toneCounts).sort((a, b) => toneCounts[b] - toneCounts[a])[0];
    if (popularTone) insights.push({ tag: 'Tone', text: `'${popularTone}' tone dominates your campaigns. Consider A/B testing an alternative to discover wider reach.` });

    if (lowestCampaign && highestCampaign && lowestCampaign._id !== highestCampaign._id) {
      insights.push({ tag: 'Action', text: `"${lowestCampaign.productName}" scores ${lowestCampaign.optimizerResult.expectedEngagement}/100. Re-run the Quantum Optimizer to improve it.` });
    }

    if (insights.length < 3) insights.push({ tag: 'Timing', text: 'Posting at 7 PM on Thursdays yields a simulated 28% higher engagement for retail benchmarks.' });
    if (insights.length < 3) insights.push({ tag: 'Content', text: 'Humorous ad variants are converting 1.4× faster globally this week.' });

    return insights.slice(0, 3);
  }, [campaigns]);

  const statCards = STAT_CARDS(totalCampaigns, avgEngagement);

  return (
    <div className="animate-fade-in-up space-y-7">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Analytics Overview</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Performance metrics and AI-driven campaign insights.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {statCards.map((card, i) => (
          <div key={i} className={`rounded-2xl bg-gradient-to-br ${card.color} p-5 text-white shadow-lg ${card.shadowColor}`}>
            <div className="flex justify-between items-start mb-4">
              <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                {card.icon}
              </div>
              <span className="flex items-center gap-1 text-xs font-bold bg-white/15 px-2 py-0.5 rounded-full">
                <ArrowUpRight size={12} /> {card.trend}
              </span>
            </div>
            <p className="text-3xl font-extrabold mb-0.5">{card.value}</p>
            <p className="text-xs font-semibold text-white/70 uppercase tracking-wider">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Area Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-[#12121A] rounded-2xl border border-[#E4E6EF] dark:border-[#1E1E2A] p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-bold text-gray-900 dark:text-white">Engagement Over Time</h3>
              <p className="text-xs text-gray-500 mt-0.5">Weekly simulated campaign performance</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-indigo-500" /> Engagement</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Clicks</span>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dataOverTime} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="colEng" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5B4CF5" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#5B4CF5" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colClk" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E6EF" className="dark:stroke-[#1E1E2A]" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9CA3AF' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9CA3AF' }} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="engagement" stroke="#5B4CF5" strokeWidth={2.5} fill="url(#colEng)" dot={false} />
                <Area type="monotone" dataKey="clicks" stroke="#10B981" strokeWidth={2.5} fill="url(#colClk)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Campaigns Bar */}
        <div className="bg-white dark:bg-[#12121A] rounded-2xl border border-[#E4E6EF] dark:border-[#1E1E2A] p-5">
          <h3 className="font-bold text-gray-900 dark:text-white mb-1">Top Campaigns</h3>
          <p className="text-xs text-gray-500 mb-5">By quantum engagement score</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dynamicTopCampaigns} layout="vertical" margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E4E6EF" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#6B7280' }} width={90} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="score" radius={[0, 6, 6, 0]} barSize={20}>
                  {dynamicTopCampaigns.map((_, index) => (
                    <Cell key={index} fill={index === 0 ? '#5B4CF5' : index === 1 ? '#7C6FF7' : '#A89EF8'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* AI Insights */}
      <div className="bg-white dark:bg-[#12121A] rounded-2xl border border-[#E4E6EF] dark:border-[#1E1E2A] p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center shadow-md shadow-indigo-500/25">
            <Lightbulb size={18} className="text-white" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white">AI Optimization Suggestions</h3>
            <p className="text-xs text-gray-500">Generated dynamically from your campaign data</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {dynamicInsights.length > 0 ? dynamicInsights.map((insight, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-500/8 border border-indigo-100 dark:border-indigo-500/15">
              <span className="inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 rounded mb-2">{insight.tag}</span>
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{insight.text}</p>
            </div>
          )) : (
            <p className="text-gray-500 italic text-sm col-span-3">Generate and optimize campaigns to receive dynamic AI insights.</p>
          )}
        </div>
      </div>
    </div>
  );
}
