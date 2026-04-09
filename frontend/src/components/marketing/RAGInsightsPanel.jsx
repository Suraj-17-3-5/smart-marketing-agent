import React from 'react';
import { BookOpen, TrendingUp, History } from 'lucide-react';
import { Card, CardHeader, CardBody } from '../ui/Card';

export default function RAGInsightsPanel({ insightsText }) {
  // In a real application, the Insights text from the RAG would be parsed or structured 
  // into an array of objects. Since it's a concatenated text mock from our backend MVP, 
  // we will split it visually to look like distinct insight objects.
  
  const similarCampaigns = insightsText 
    ? insightsText.split('---').map(s => s.trim()).filter(s => s) 
    : [];

  const trendingKeywords = ["AI Generated", "Premium Feel", "Immediate CTA", "Humor"];

  return (
    <Card className="bg-gradient-to-br from-slate-50 to-indigo-50/30">
      <CardHeader className="bg-white/50 pb-3">
         <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <BookOpen className="text-indigo-500" size={20} />
            RAG Insights Engine
         </h3>
         <p className="text-xs text-gray-500 mt-1">Based on vector similarity with past campaigns.</p>
      </CardHeader>
      
      <CardBody className="space-y-6">
        <div>
          <h4 className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-3 uppercase tracking-wider">
            <History size={16} /> Similar Histories
          </h4>
          
          {similarCampaigns.length === 0 ? (
            <p className="text-sm text-gray-500 italic">No exact historical context matches found.</p>
          ) : (
            <div className="space-y-3">
              {similarCampaigns.map((camp, idx) => (
                <div key={idx} className="bg-white p-3 rounded-lg border border-indigo-100 shadow-sm text-sm text-gray-700 leading-relaxed">
                  {camp}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-indigo-100">
           <h4 className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-3 uppercase tracking-wider">
            <TrendingUp size={16} /> Trending Strategies
          </h4>
          <div className="flex flex-wrap gap-2">
            {trendingKeywords.map(kw => (
              <span key={kw} className="px-3 py-1 bg-white border border-gray-200 text-xs font-semibold text-indigo-700 rounded-full shadow-sm">
                #{kw}
              </span>
            ))}
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
