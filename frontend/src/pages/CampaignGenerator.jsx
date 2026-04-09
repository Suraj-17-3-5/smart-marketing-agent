import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Activity, Zap, ArrowRight, User, Target, Megaphone, Smile, Star, Heart } from 'lucide-react';

const TONE_CONFIG = {
  neutral: {
    label: 'Neutral',
    icon: <Zap size={20} />,
    gradient: 'from-slate-700 via-slate-800 to-slate-900',
    accent: 'text-slate-300',
    badge: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
    desc: 'Balanced, professional content that appeals broadly to your target market.',
  },
  funny: {
    label: 'Funny',
    icon: <Smile size={20} />,
    gradient: 'from-orange-500 via-rose-600 to-pink-700',
    accent: 'text-orange-200',
    badge: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
    desc: 'Witty, playful copy that builds emotional connection through humor.',
  },
  premium: {
    label: 'Premium',
    icon: <Star size={20} />,
    gradient: 'from-gray-800 via-gray-900 to-black',
    accent: 'text-gray-300',
    badge: 'bg-gray-500/20 text-gray-300 border-gray-500/30',
    desc: 'Sophisticated, exclusive messaging designed to convey luxury and quality.',
  },
  emotional: {
    label: 'Emotional',
    icon: <Heart size={20} />,
    gradient: 'from-sky-500 via-blue-600 to-indigo-700',
    accent: 'text-sky-200',
    badge: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
    desc: 'Heartfelt, resonant copy that drives deep audience connection and trust.',
  },
};

export default function CampaignGenerator() {
  const [formData, setFormData] = useState({ productName: '', audience: '', goal: '', tone: 'neutral' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const toneConfig = TONE_CONFIG[formData.tone] || TONE_CONFIG.neutral;

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('http://localhost:5000/api/marketing/generate', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      navigate(`/campaigns/${res.data.campaign._id}`);
    } catch (err) {
      console.error(err);
      alert('Error generating campaign');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto animate-fade-in-up">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg gradient-brand flex items-center justify-center shadow-md shadow-indigo-500/30">
            <Sparkles size={16} className="text-white" />
          </div>
          New Campaign
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 ml-[42px]">Configure your brief and let the AI generate a full campaign strategy.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-7">
        {/* FORM */}
        <div className="lg:col-span-3">
          <div className="bg-white dark:bg-[#12121A] rounded-2xl border border-[#E4E6EF] dark:border-[#1E1E2A] p-7">
            <form onSubmit={handleGenerate} className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Product or Service Name</label>
                <div className="relative">
                  <Target size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text" required
                    className="w-full pl-9 pr-4 py-2.5 border border-[#E4E6EF] dark:border-[#1E1E2A] dark:bg-[#0A0A0E] dark:text-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                    placeholder="e.g. EcoSnack Protein Bar"
                    value={formData.productName}
                    onChange={e => setFormData({ ...formData, productName: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Target Audience</label>
                <div className="relative">
                  <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text" required
                    className="w-full pl-9 pr-4 py-2.5 border border-[#E4E6EF] dark:border-[#1E1E2A] dark:bg-[#0A0A0E] dark:text-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                    placeholder="e.g. Gen Z, Working professionals"
                    value={formData.audience}
                    onChange={e => setFormData({ ...formData, audience: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Marketing Goal</label>
                <div className="relative">
                  <Megaphone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text" required
                    className="w-full pl-9 pr-4 py-2.5 border border-[#E4E6EF] dark:border-[#1E1E2A] dark:bg-[#0A0A0E] dark:text-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                    placeholder="e.g. Brand awareness, Lead generation"
                    value={formData.goal}
                    onChange={e => setFormData({ ...formData, goal: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Tone of Voice</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {Object.entries(TONE_CONFIG).map(([key, config]) => (
                    <button
                      key={key} type="button"
                      onClick={() => setFormData({ ...formData, tone: key })}
                      className={`flex items-center gap-2.5 px-3.5 py-3 rounded-xl border-2 text-left transition-all font-medium text-sm ${
                        formData.tone === key
                          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
                          : 'border-[#E4E6EF] dark:border-[#1E1E2A] text-gray-600 dark:text-gray-400 hover:border-indigo-300 dark:hover:border-indigo-700'
                      }`}
                    >
                      <span className={formData.tone === key ? 'text-indigo-500' : 'text-gray-400'}>{config.icon}</span>
                      {config.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit" disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold text-white gradient-brand shadow-md shadow-indigo-500/25 hover:opacity-90 transition disabled:opacity-60 mt-2"
              >
                {loading ? (
                  <>
                    <Activity className="animate-spin" size={18} />
                    Building AI context via RAG...
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    Generate Campaign
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* LIVE PREVIEW */}
        <div className="lg:col-span-2">
          <div className={`h-full min-h-[380px] rounded-2xl bg-gradient-to-br ${toneConfig.gradient} p-7 text-white relative overflow-hidden transition-all duration-500 shadow-xl`}>
            {/* Decorative glow */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              <div className="absolute -top-20 -right-20 w-48 h-48 rounded-full bg-white/5 blur-3xl" />
              <div className="absolute -bottom-12 -left-12 w-40 h-40 rounded-full bg-white/5 blur-2xl" />
            </div>

            <div className="relative z-10 h-full flex flex-col">
              <div className="flex items-center gap-2 mb-6">
                <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-bold uppercase tracking-wider ${toneConfig.badge}`}>
                  {toneConfig.icon}
                  {toneConfig.label} Tone
                </span>
              </div>

              <h3 className="text-2xl font-extrabold mb-3 leading-tight">
                {formData.productName || 'Your Product'}
              </h3>
              <p className={`text-sm ${toneConfig.accent} leading-relaxed mb-4`}>{toneConfig.desc}</p>

              {formData.audience && (
                <div className="bg-white/10 rounded-xl px-4 py-3 border border-white/10 mt-2">
                  <p className="text-[10px] uppercase tracking-widest text-white/50 font-bold mb-1">Target Audience</p>
                  <p className="text-sm font-semibold">{formData.audience}</p>
                </div>
              )}
              {formData.goal && (
                <div className="bg-white/10 rounded-xl px-4 py-3 border border-white/10 mt-2">
                  <p className="text-[10px] uppercase tracking-widest text-white/50 font-bold mb-1">Marketing Goal</p>
                  <p className="text-sm font-semibold">{formData.goal}</p>
                </div>
              )}

              {/* RAG indicator */}
              <div className="mt-auto pt-6">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs text-white/50 font-medium">RAG Vector Engine Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
