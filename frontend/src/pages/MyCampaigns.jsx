import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Plus, Search, ChevronRight, Edit3, Trash2 } from 'lucide-react';
import { Card, CardBody } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Loader from '../components/ui/Loader';

export default function MyCampaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [editCampaign, setEditCampaign] = useState(null);
  const navigate = useNavigate();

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
    if(!deleteConfirmId) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/marketing/${deleteConfirmId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCampaigns(campaigns.filter(c => c._id !== deleteConfirmId));
      setDeleteConfirmId(null);
    } catch(err) {
      alert("Failed to delete campaign");
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await axios.put(`http://localhost:5000/api/marketing/${editCampaign._id}`, 
        editCampaign, 
        { headers: { Authorization: `Bearer ${token}` }}
      );
      setCampaigns(campaigns.map(camp => camp._id === editCampaign._id ? res.data : camp));
      setEditCampaign(null);
    } catch(err) {
      alert("Failed to update campaign");
    }
  };

  const filteredCampaigns = useMemo(() => {
    return campaigns.filter(c => 
      c.productName?.toLowerCase().includes(searchQuery.toLowerCase()) || 
      c.goal?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [campaigns, searchQuery]);

  if (loading) return <Loader text="Loading campaigns..." fullScreen />;

  return (
    <div className="animate-fade-in-up">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            My Campaigns
          </h1>
          <p className="mt-2 text-sm text-gray-600">Manage, review, and optimize your generated marketing contents.</p>
        </div>
        
        <div className="flex gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search campaigns..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>
          <Button onClick={() => navigate('/generate')} className="whitespace-nowrap">
            <Plus size={18} className="mr-2" /> Create
          </Button>
        </div>
      </div>

      {filteredCampaigns.length === 0 ? (
        <Card className="p-16 text-center border-dashed border-2">
          <LayoutDashboard className="mx-auto h-12 w-12 text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No campaigns yet</h3>
          <p className="mt-2 text-sm text-gray-500 mb-6">Get started by creating a new AI-powered marketing campaign.</p>
          <Button onClick={() => navigate('/generate')}>Start Generating</Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredCampaigns.map((c) => (
            <Card key={c._id} className="hover:shadow-md transition-shadow group relative cursor-pointer" onClick={() => navigate(`/campaigns/${c._id}`)}>
              <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                <button 
                  onClick={(e) => { e.stopPropagation(); setEditCampaign(c); }} 
                  className="p-1.5 bg-white text-indigo-500 hover:bg-indigo-50 rounded-md shadow-sm border border-gray-200" title="Edit"
                >
                  <Edit3 size={16} />
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); setDeleteConfirmId(c._id); }} 
                  className="p-1.5 bg-white text-red-500 hover:bg-red-50 rounded-md shadow-sm border border-gray-200" title="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <CardBody className="p-6">
                <div className="flex justify-between items-start mb-4 pr-16">
                  <div className="flex-1 min-w-0 pr-4">
                    <h3 className="text-lg font-bold text-gray-900 truncate group-hover:text-indigo-600 transition-colors">{c.productName}</h3>
                    <p className="text-sm text-gray-500 truncate mt-1">Goal: {c.goal}</p>
                  </div>
                </div>
                <div>
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
                    c.status === 'generated' ? 'bg-indigo-100 text-indigo-700' :
                    c.status === 'draft' ? 'bg-gray-100 text-gray-700' :
                    'bg-green-100 text-green-700'
                  }`}>
                    {c.status}
                  </span>
                </div>
                
                <div className="mt-6 pt-5 border-t border-gray-100 flex items-center justify-between">
                  <div className="flex flex-col">
                     <span className="text-xs uppercase tracking-wider text-gray-400 font-semibold mb-1">Max Predicted Score</span>
                     <div className="flex items-end gap-1">
                       <span className="text-xl font-bold text-gray-900">
                          {c.optimizerResult?.expectedEngagement || '--'}
                       </span>
                       <span className="text-sm text-gray-500 mb-0.5">/100</span>
                     </div>
                  </div>
                  
                  <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-indigo-50 transition-colors">
                    <ChevronRight size={20} className="text-gray-400 group-hover:text-indigo-600" />
                  </div>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900 bg-opacity-50 transition-opacity">
          <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-6 animate-fade-in-up">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Delete Campaign</h3>
            <p className="text-sm text-gray-500 mb-6">Are you sure you want to delete this campaign? This cannot be undone.</p>
            <div className="flex justify-end gap-3">
              <Button onClick={() => setDeleteConfirmId(null)} variant="secondary">Cancel</Button>
              <Button onClick={handleDelete} variant="danger">Delete</Button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Campaign Modal */}
      {editCampaign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900 bg-opacity-50 transition-opacity">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 animate-fade-in-up">
            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2"><Edit3 size={20} className="text-indigo-600"/> Edit Campaign</h3>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
                <input type="text" required className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500"
                       value={editCampaign.productName} onChange={e => setEditCampaign({...editCampaign, productName: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Target Audience</label>
                <input type="text" required className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500"
                       value={editCampaign.audience} onChange={e => setEditCampaign({...editCampaign, audience: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Marketing Goal</label>
                <input type="text" required className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500"
                       value={editCampaign.goal} onChange={e => setEditCampaign({...editCampaign, goal: e.target.value})} />
              </div>
              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
                <Button onClick={() => setEditCampaign(null)} type="button" variant="ghost">Cancel</Button>
                <Button type="submit" variant="primary">Save Changes</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
