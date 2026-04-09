import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Database, Plus, Trash2, ShieldCheck, FileText, Upload, Zap, BookOpen } from 'lucide-react';
import Loader from '../components/ui/Loader';

export default function BrandVault() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [newText, setNewText] = useState('');
  const [newSource, setNewSource] = useState('Brand Guidelines');
  const fileInputRef = useRef(null);

  const fetchDocs = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/rag', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDocuments(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDocs(); }, []);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!newText.trim()) return;
    setAdding(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/rag', {
        text: newText, source: newSource
      }, { headers: { Authorization: `Bearer ${token}` } });
      setNewText('');
      setNewSource('Brand Guidelines');
      fetchDocs();
    } catch (err) {
      alert("Error adding document to Vault");
    } finally {
      setAdding(false);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setNewText(event.target.result);
      e.target.value = null;
    };
    reader.readAsText(file);
  };

  const handleDelete = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/rag/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDocuments(docs => docs.filter(d => d._id !== id));
    } catch (err) {
      alert("Error deleting document");
    }
  };

  if (loading) return <Loader text="Unlocking Brand Vault..." fullScreen />;

  return (
    <div className="max-w-6xl mx-auto animate-fade-in-up pb-12">
      {/* Header */}
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-3 tracking-tight">
            <div className="w-9 h-9 rounded-xl gradient-brand flex items-center justify-center shadow-md shadow-indigo-500/25">
              <Database size={16} className="text-white" />
            </div>
            Brand Vault
          </h1>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 ml-[48px]">
            Inject custom brand rules into your AI's vector memory. All campaigns will reference this knowledge.
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-xl text-emerald-700 dark:text-emerald-400 text-xs font-bold uppercase tracking-wider">
          <ShieldCheck size={14} /> RAG Engine Active
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
        {/* Form Card */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-[#12121A] rounded-2xl border-l-4 border-l-indigo-500 border border-[#E4E6EF] dark:border-[#1E1E2A] overflow-hidden sticky top-6">
            <div className="px-5 py-4 border-b border-[#E4E6EF] dark:border-[#1E1E2A] bg-gray-50/50 dark:bg-[#0A0A0E]/30">
              <h3 className="font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2 text-sm">
                <Plus size={16} className="text-indigo-500" /> Embed New Knowledge
              </h3>
            </div>
            <div className="p-5">
              <form onSubmit={handleAddSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Category</label>
                  <select
                    value={newSource}
                    onChange={e => setNewSource(e.target.value)}
                    className="w-full border border-[#E4E6EF] dark:border-[#1E1E2A] dark:bg-[#0A0A0E] dark:text-gray-100 rounded-lg py-2.5 px-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    <option>Brand Guidelines</option>
                    <option>Product Specifications</option>
                    <option>Competitor Analysis</option>
                    <option>Do/Don'ts List</option>
                  </select>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Knowledge Block</label>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 hover:opacity-80 transition"
                    >
                      <Upload size={12} /> Upload File
                    </button>
                    <input
                      type="file"
                      accept=".txt,.csv,.md,.json"
                      ref={fileInputRef}
                      className="hidden"
                      onChange={handleFileUpload}
                    />
                  </div>
                  <textarea
                    required rows={6}
                    value={newText}
                    onChange={e => setNewText(e.target.value)}
                    placeholder={`e.g. Always use a professional and sustainable tone. Never mention competitor brands. Focus on eco-friendly packaging.`}
                    className="w-full border border-[#E4E6EF] dark:border-[#1E1E2A] dark:bg-[#0A0A0E] dark:text-gray-100 rounded-xl py-3 px-3.5 text-sm resize-none focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={adding}
                  className="w-full py-2.5 rounded-xl text-sm font-bold text-white gradient-brand hover:opacity-90 transition shadow-md shadow-indigo-500/25 disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {adding ? (
                    <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Embedding...</>
                  ) : (
                    <><Zap size={16} fill="white" /> Embed to Vault DB</>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Documents List */}
        <div className="lg:col-span-2 space-y-4">
          {/* Stats Banner */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white dark:bg-[#12121A] rounded-xl border border-[#E4E6EF] dark:border-[#1E1E2A] p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <BookOpen size={18} />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Knowledge Nodes</p>
                <p className="text-xl font-extrabold text-gray-900 dark:text-white">{documents.length}</p>
              </div>
            </div>
            <div className="bg-white dark:bg-[#12121A] rounded-xl border border-[#E4E6EF] dark:border-[#1E1E2A] p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <ShieldCheck size={18} />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">RAG Status</p>
                <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live
                </p>
              </div>
            </div>
          </div>

          {/* Empty State */}
          {documents.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-[#12121A] rounded-2xl border border-dashed border-gray-300 dark:border-[#1E1E2A]">
              <Database size={40} className="mx-auto text-gray-300 dark:text-gray-700 mb-3" />
              <h3 className="text-base font-bold text-gray-600 dark:text-gray-400">Vault is Empty</h3>
              <p className="text-gray-400 dark:text-gray-600 text-sm mt-1">Add your first knowledge block using the form.</p>
            </div>
          ) : (
            documents.map(doc => (
              <div key={doc._id} className="bg-white dark:bg-[#12121A] rounded-xl border border-[#E4E6EF] dark:border-[#1E1E2A] p-5 card-hover group">
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-[#1E1E2A] text-gray-600 dark:text-gray-400 text-xs font-bold uppercase tracking-wider mb-3">
                      <FileText size={11} /> {doc.metadata?.source || 'Document'}
                    </span>
                    <p className="text-gray-800 dark:text-gray-200 text-sm leading-relaxed">{doc.text}</p>
                  </div>
                  <button
                    onClick={() => handleDelete(doc._id)}
                    className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition flex-shrink-0 opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="mt-3 pt-3 border-t border-[#E4E6EF] dark:border-[#1E1E2A] flex justify-between items-center">
                  <span className="text-[10px] text-gray-400 font-mono">Vec ID: {doc._id.substring(0, 12)}...</span>
                  <span className="text-[10px] text-gray-400">Embedded {new Date(doc.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
