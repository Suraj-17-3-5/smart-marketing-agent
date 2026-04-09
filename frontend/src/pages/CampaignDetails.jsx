import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Edit3, Target, Activity, Smartphone, Clock, Sparkles, Download } from 'lucide-react';
import { Card, CardHeader, CardBody } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Loader from '../components/ui/Loader';
import ContentSelectionUI from '../components/marketing/ContentSelectionUI';
import RAGInsightsPanel from '../components/marketing/RAGInsightsPanel';

export default function CampaignDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [optimizing, setOptimizing] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [pendingSelections, setPendingSelections] = useState(null);

  useEffect(() => {
    const fetchCampaign = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`http://localhost:5000/api/marketing/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setCampaign(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCampaign();
  }, [id]);

  const handleInitialSave = (selections) => {
    setPendingSelections(selections);
    setShowApproveModal(true);
  };

  const handleConfirmSave = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/marketing/${id}`, {
        status: 'Completed'
      }, { headers: { Authorization: `Bearer ${token}` } });
      setCampaign(prev => ({ ...prev, status: 'Completed' }));
      setShowApproveModal(false);
    } catch(err) {
      alert("Error saving selections");
    }
  };

  const handleOptimize = async () => {
    setOptimizing(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(`http://localhost:5000/api/marketing/${id}/optimize`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCampaign(prev => ({ ...prev, optimizerResult: res.data.optimizerResult }));
    } catch (err) {
      alert('Error optimizing campaign');
    } finally {
      setOptimizing(false);
    }
  };

  const handlePublish = async (platform, variantIndex, text) => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(`http://localhost:5000/api/marketing/${id}/publish`, {
        platform, variantIndex, variantText: text
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Replace campaign with updated one
      setCampaign(res.data.campaign);
    } catch(err) {
      alert("Error broadcasting to Social API");
    }
  };

  const handleExportData = () => {
    if (!campaign) return;
    const jsonStr = JSON.stringify(campaign, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `adgenius_campaign_${campaign.productName.replace(/\s+/g, '_').toLowerCase()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <Loader text="Loading campaign workspace..." fullScreen />;
  if (!campaign) return <div className="text-center py-20 text-gray-500 font-medium">Campaign not found</div>;

  return (
    <div className="max-w-6xl mx-auto animate-fade-in-up pb-12">
      <div className="mb-6">
        <button onClick={() => navigate('/campaigns')} className="flex items-center text-sm font-medium text-gray-500 hover:text-indigo-600 transition-colors">
          <ArrowLeft size={16} className="mr-1" /> Back to Campaigns
        </button>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-4xl font-bold text-gray-900 tracking-tight">{campaign.productName}</h1>
            <span className={`px-3 py-1 bg-indigo-100 text-indigo-800 text-xs font-bold uppercase tracking-wider rounded-full ${campaign.status === 'Completed' ? 'bg-green-100 text-green-800' : ''}`}>
              {campaign.status}
            </span>
          </div>
          <p className="text-gray-500 font-medium">Workspace detail view and strategy selection.</p>
        </div>
        
        <div className="flex gap-2">
          <Button onClick={handleExportData} variant="secondary" className="bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 hidden sm:flex">
             <Download size={18} className="mr-2" /> Export
          </Button>
          <Button onClick={handleOptimize} isLoading={optimizing} className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white border-0">
            <Activity size={18} className="mr-2" /> 
            {campaign.optimizerResult?.expectedEngagement ? 'Re-run Performance Optimizer' : 'Run Performance Optimizer'}
          </Button>
        </div>
      </div>

      {campaign.optimizerResult && (
        <div className="bg-gradient-to-br from-indigo-900 to-purple-900 p-8 rounded-2xl shadow-lg border border-indigo-800 text-white mb-8 animate-fade-in-up">
          <div className="flex justify-between items-center mb-6">
             <div className="flex items-center gap-3">
               <Activity className="text-purple-300" size={28} />
               <h3 className="text-2xl font-bold tracking-tight">Quantum Optimized Strategy</h3>
             </div>
             <span className="bg-white/20 px-3 py-1 text-sm rounded-full tracking-wider uppercase font-bold text-indigo-100">Recommended</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white/10 rounded-xl p-5 border border-white/20">
              <div className="flex items-center gap-2 text-indigo-200 mb-2 font-medium text-sm"><Smartphone size={18}/> Best Platforms</div>
              <div className="text-lg font-semibold">{campaign.optimizerResult.platforms.join(', ')}</div>
            </div>
            <div className="bg-white/10 rounded-xl p-5 border border-white/20">
              <div className="flex items-center gap-2 text-indigo-200 mb-2 font-medium text-sm"><Clock size={18}/> Peak Time Slots</div>
              <div className="text-lg font-semibold">{campaign.optimizerResult.timeSlots.join(', ')}</div>
            </div>
            <div className="bg-white/10 rounded-xl p-5 border border-white/20">
              <div className="flex items-center gap-2 text-indigo-200 mb-2 font-medium text-sm"><Sparkles size={18}/> Expected Score</div>
              <div className="text-3xl font-bold text-green-400">{campaign.optimizerResult.expectedEngagement}<span className="text-lg">/100</span></div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader className="bg-gray-50/50">
              <h3 className="font-bold flex items-center gap-2 text-gray-800"><Target size={18} className="text-indigo-500"/> Strategy Information</h3>
            </CardHeader>
            <CardBody className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">Target Audience</p>
                <p className="text-gray-900 font-medium">{campaign.audience}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">Marketing Goal</p>
                <p className="text-gray-900 font-medium">{campaign.goal}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">Brand Tone</p>
                <p className="text-gray-900 font-medium capitalize">{campaign.tone}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">Created At</p>
                <p className="text-gray-900 font-medium">{new Date(campaign.createdAt).toLocaleDateString()}</p>
              </div>
            </CardBody>
          </Card>
        </div>
        
        <div className="lg:col-span-1">
           <RAGInsightsPanel insightsText={campaign.ragContext} />
        </div>
      </div>

      <ContentSelectionUI campaign={campaign} onSave={handleInitialSave} onPublish={handlePublish} />

      {/* Approval Modal */}
      {showApproveModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm transition-opacity">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 animate-fade-in-up">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Approve Campaign?</h3>
            <p className="text-sm text-gray-500 mb-6">
              You are about to finalize this campaign and lock in these exact Content variants. Are you sure you want to proceed?
            </p>
            <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
              <Button onClick={() => setShowApproveModal(false)} variant="ghost">Keep Editing</Button>
              <Button onClick={handleConfirmSave} variant="primary">Approve & Save</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
