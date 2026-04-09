import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { GitCompare, AlertCircle } from 'lucide-react';
import { Card, CardHeader, CardBody } from '../components/ui/Card';
import Loader from '../components/ui/Loader';

export default function ABTesting() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [campaignAId, setCampaignAId] = useState('');
  const [campaignBId, setCampaignBId] = useState('');

  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:5000/api/marketing', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        // Only allow selection of optimized campaigns
        const optimized = res.data.filter(c => c.optimizerResult && c.optimizerResult.expectedEngagement);
        setCampaigns(optimized);
        
        if (optimized.length >= 2) {
          setCampaignAId(optimized[0]._id);
          setCampaignBId(optimized[1]._id);
        } else if (optimized.length === 1) {
          setCampaignAId(optimized[0]._id);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCampaigns();
  }, []);

  if (loading) return <Loader text="Loading A/B Test environment..." fullScreen />;

  if (campaigns.length < 2) {
    return (
      <Card className="max-w-2xl mx-auto p-12 text-center mt-12 animate-fade-in-up">
        <AlertCircle size={48} className="mx-auto text-indigo-400 mb-4" />
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Insufficient Data</h2>
        <p className="text-gray-500">You need at least 2 Quantum-Optimized campaigns to run an A/B Comparison. Head over to your Campaign workflows and hit 'Run Performance Optimizer' on them!</p>
      </Card>
    );
  }

  const campA = campaigns.find(c => c._id === campaignAId);
  const campB = campaigns.find(c => c._id === campaignBId);

  const chartData = campA && campB ? [
    {
      metric: 'Expected Score',
      [campA.productName]: campA.optimizerResult.expectedEngagement,
      [campB.productName]: campB.optimizerResult.expectedEngagement,
    }
  ] : [];

  return (
    <div className="max-w-6xl mx-auto animate-fade-in-up pb-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <GitCompare className="text-indigo-600" /> A/B Testing Lab
        </h1>
        <p className="mt-2 text-sm text-gray-600">Visually pit your optimized campaigns against each other to determine final greenlights.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card className="border-l-4 border-l-indigo-500">
          <CardBody>
            <label className="block text-sm font-bold text-indigo-600 uppercase mb-2">Select Target A</label>
            <select 
              value={campaignAId} 
              onChange={e => setCampaignAId(e.target.value)}
              className="w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 py-2 px-3"
            >
               {campaigns.map(c => <option key={`A_${c._id}`} value={c._id}>{c.productName}</option>)}
            </select>
          </CardBody>
        </Card>

        <Card className="border-l-4 border-l-emerald-500">
          <CardBody>
            <label className="block text-sm font-bold text-emerald-600 uppercase mb-2">Select Target B</label>
            <select 
              value={campaignBId} 
              onChange={e => setCampaignBId(e.target.value)}
              className="w-full border-gray-300 rounded-md shadow-sm focus:ring-emerald-500 py-2 px-3"
            >
               {campaigns.map(c => <option key={`B_${c._id}`} value={c._id}>{c.productName}</option>)}
            </select>
          </CardBody>
        </Card>
      </div>

      {campA && campB && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card className="h-full">
              <CardHeader><h3 className="font-bold text-gray-900">Quantum Engagement Head-to-Head</h3></CardHeader>
              <CardBody>
                <div className="h-96 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="metric" axisLine={false} tickLine={false} />
                      <YAxis hide domain={[0, 100]} />
                      <Tooltip contentStyle={{ borderRadius: '8px' }} cursor={{fill: '#f9fafb'}}/>
                      <Legend />
                      <Bar dataKey={campA.productName} fill="#6366f1" radius={[8, 8, 0, 0]} barSize={80} />
                      <Bar dataKey={campB.productName} fill="#10b981" radius={[8, 8, 0, 0]} barSize={80} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardBody>
            </Card>
          </div>

          <div className="lg:col-span-1 space-y-6">
            <Card className="bg-gradient-to-br from-indigo-50 to-white">
              <CardHeader><h3 className="font-bold text-indigo-900 truncate">Variant A: {campA.productName}</h3></CardHeader>
              <CardBody className="space-y-4">
                <div>
                  <p className="text-xs text-gray-500 uppercase font-bold">Goal</p>
                  <p className="text-sm font-medium">{campA.goal}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase font-bold">Top Platforms</p>
                  <p className="text-sm font-medium">{campA.optimizerResult.platforms.join(', ')}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase font-bold">Predicted Score</p>
                  <p className="text-3xl font-black text-indigo-600">{campA.optimizerResult.expectedEngagement}/100</p>
                </div>
              </CardBody>
            </Card>

            <Card className="bg-gradient-to-br from-emerald-50 to-white">
              <CardHeader><h3 className="font-bold text-emerald-900 truncate">Variant B: {campB.productName}</h3></CardHeader>
              <CardBody className="space-y-4">
                <div>
                  <p className="text-xs text-gray-500 uppercase font-bold">Goal</p>
                  <p className="text-sm font-medium">{campB.goal}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase font-bold">Top Platforms</p>
                  <p className="text-sm font-medium">{campB.optimizerResult.platforms.join(', ')}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase font-bold">Predicted Score</p>
                  <p className="text-3xl font-black text-emerald-600">{campB.optimizerResult.expectedEngagement}/100</p>
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
