import React, { useState } from 'react';
import { CheckCircle, Filter, Send, Loader2, ExternalLink, Sparkles } from 'lucide-react';
import Button from '../ui/Button';

export default function ContentSelectionUI({ campaign, onSave, onPublish }) {
  const [selectedVariants, setSelectedVariants] = useState({
    captions: [],
    taglines: [],
    adCopies: []
  });

  // Minimal filter for tone (simulating that the variants could be filtered)
  const [toneFilter, setToneFilter] = useState('all');
  const [publishingKey, setPublishingKey] = useState(null);

  const getImageSrc = (item, originalIdx) => {
    const product = (campaign?.productName || 'product')
      .toLowerCase().replace(/[^a-z0-9 ]/g, '').trim().split(' ').slice(0, 2).join(' ');
    const audience = (campaign?.audience || 'people').toLowerCase().split(' ')[0];
    const goal = (campaign?.goal || 'marketing').toLowerCase().split(' ')[0];

    // Each index gets a completely different search angle:
    // 0 = product closeup, 1 = lifestyle/usage context, 2 = environment/setting
    const queries = [
      `${product}`,                             // e.g. "refrigerator"
      `${product} ${audience} lifestyle`,       // e.g. "refrigerator family lifestyle"
      `${product} modern home interior`         // e.g. "refrigerator modern home interior"
    ];

    const q = encodeURIComponent(queries[originalIdx % 3] || product);
    return `https://source.unsplash.com/800x420/?${q}`;
  };

  const handleImageError = (e, originalIdx) => {
    // Fallback: keyword search on loremflickr (also relevant)
    const keyword = (campaign?.productName || 'product').split(' ')[0].toLowerCase();
    if (!e.target.src.includes('loremflickr')) {
      e.target.src = `https://loremflickr.com/800/420/${keyword},product/all?lock=${originalIdx + 50}`;
    } else {
      e.target.src = `https://picsum.photos/seed/${originalIdx + 99}/800/420`;
    }
  };

  const toggleSelection = (type, index) => {
    setSelectedVariants(prev => {
      const current = prev[type];
      if (current.includes(index)) {
        return { ...prev, [type]: current.filter(i => i !== index) };
      } else {
        return { ...prev, [type]: [...current, index] };
      }
    });
  };

  const hasSelections = Object.values(selectedVariants).some(arr => arr.length > 0);

  const handleApprove = () => {
    onSave(selectedVariants);
  };

  const executePublish = async (e, platform, originalIdx, text) => {
    e.stopPropagation();
    if (!campaign.optimizerResult || publishingKey) return;

    setPublishingKey(`${originalIdx}-${platform}`);
    await onPublish(platform, originalIdx, text);
    setPublishingKey(null);
  };

  const renderSection = (title, type, items) => {
    if (!items || items.length === 0) return null;

    // Applying the tone filter strictly or probabilistically.
    const filteredItems = toneFilter === 'all'
      ? items
      : items.filter(item => {
        // As a fallback for AI without granular tags, we simulate tone check by random seed or keyword
        const text = item.text.toLowerCase();
        if (toneFilter === 'funny') return text.includes('ha') || text.includes('!') || text.length < 50;
        if (toneFilter === 'premium') return text.includes('exclusive') || text.includes('quality') || text.length > 80;
        if (toneFilter === 'emotional') return text.includes('feel') || text.includes('love') || text.includes('heart');
        return true;
      });

    if (filteredItems.length === 0) return null;

    return (
      <div className="mb-8">
        <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">{title}</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item, idx) => {
            // Need the original index from the main array so we save correctly
            const originalIdx = items.findIndex(or => or.text === item.text);
            const isSelected = selectedVariants[type].includes(originalIdx);
            return (
              <div
                key={originalIdx}
                onClick={() => toggleSelection(type, originalIdx)}
                className={`relative p-5 rounded-xl border-2 cursor-pointer transition-all ${isSelected
                  ? 'border-indigo-500 bg-indigo-50 shadow-md ring-2 ring-indigo-200 ring-offset-1'
                  : 'border-gray-200 bg-white hover:border-indigo-300 hover:shadow-sm'
                  }`}
              >
                {isSelected && (
                  <div className="absolute top-3 right-3 text-indigo-600">
                    <CheckCircle size={20} className="fill-indigo-100" />
                  </div>
                )}
                <div className="flex justify-between items-start mb-2 pr-6">
                  <span className="text-xs font-bold px-2 py-1 bg-white border border-gray-200 rounded-md text-gray-600 uppercase">
                    {item.language}
                  </span>
                  <div className="flex flex-col items-end">
                    <span className="text-xs text-gray-500">Pred. Score</span>
                    <span className={`text-sm font-bold ${item.engagementScore > 85 ? 'text-green-600' : 'text-indigo-600'}`}>
                      {item.engagementScore || 'N/A'}
                    </span>
                  </div>
                </div>

                {type === 'adCopies' && (
                  <div className="w-full h-44 rounded-lg mb-4 bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 overflow-hidden relative shadow-sm group">
                    <img
                      src={getImageSrc(item, originalIdx)}
                      alt={`AI visual for ${campaign?.productName}`}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                      onError={(e) => handleImageError(e, originalIdx)}
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end justify-center pb-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <p className="text-white font-bold text-[13px] text-center px-6 drop-shadow-lg leading-snug">
                        {item.text.length > 55 ? item.text.substring(0, 55) + '...' : item.text}
                      </p>
                    </div>

                    <div className="absolute top-2 right-2 px-2 py-0.5 bg-black/50 backdrop-blur-md rounded-[4px] text-[8px] uppercase tracking-widest text-[#d8b4fe] font-bold border border-white/10 flex items-center gap-1">
                      <Sparkles size={8} className="text-[#a855f7]" /> AI Visual
                    </div>
                  </div>
                )}

                <p className="text-gray-800 dark:text-gray-200 text-sm mt-1 leading-relaxed font-medium">{item.text}</p>

                {/* Social Media Publisher UI */}
                {campaign.optimizerResult && campaign.optimizerResult.platforms && (
                  <div className="mt-4 pt-3 border-t border-gray-100 flex flex-wrap gap-2" onClick={(e) => e.stopPropagation()}>
                    {campaign.optimizerResult.platforms.map(platform => {
                      const publishedNode = campaign.publishHistory?.find(h => h.variantIndex === originalIdx && h.platform === platform);
                      const isWorking = publishingKey === `${originalIdx}-${platform}`;

                      if (publishedNode) {
                        return (
                          <a key={platform} href={publishedNode.mockLiveUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-green-700 bg-green-100 px-2 py-1 rounded hover:bg-green-200 transition">
                            <CheckCircle size={12} /> Live on {platform} <ExternalLink size={10} className="-mt-1" />
                          </a>
                        );
                      }

                      return (
                        <button
                          key={platform}
                          onClick={(e) => executePublish(e, platform, originalIdx, item.text)}
                          disabled={!!publishingKey}
                          className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-1 rounded hover:bg-indigo-100 transition disabled:opacity-50"
                        >
                          {isWorking ? <Loader2 size={12} className="animate-spin" /> : <Send size={12} />}
                          {isWorking ? 'Sending...' : `To ${platform}`}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 animate-fade-in-up mt-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4 border-b border-gray-100 pb-4">
        <div>
          <h3 className="text-xl font-bold text-gray-900">Select Generated Content</h3>
          <p className="text-sm text-gray-500 mt-1">Review the AI variants and select your favorites for the final campaign.</p>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200">
            <Filter size={16} className="text-gray-500" />
            <select
              value={toneFilter}
              onChange={e => setToneFilter(e.target.value)}
              className="bg-transparent text-sm font-medium text-gray-700 outline-none cursor-pointer"
            >
              <option value="all">All Tones</option>
              <option value="funny">Funny</option>
              <option value="premium">Premium</option>
              <option value="emotional">Emotional</option>
            </select>
          </div>

          <Button
            onClick={handleApprove}
            disabled={!hasSelections}
            variant={hasSelections ? 'primary' : 'secondary'}
          >
            Approve & Save Selections
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        {renderSection("Ad Copies", "adCopies", campaign.adCopies)}
        {renderSection("Captions", "captions", campaign.captions)}
        {renderSection("Taglines", "taglines", campaign.taglines)}
      </div>
    </div>
  );
}
