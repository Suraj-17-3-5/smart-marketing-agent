const Campaign = require('../models/Campaign');
const aiService = require('../services/aiService');
const ragService = require('../services/ragService');
const quantumOptimizer = require('../services/quantumOptimizer');
const socialPublisher = require('../services/socialPublisher');

exports.generateCampaign = async (req, res) => {
  try {
    const { productName, audience, goal, tone } = req.body;
    
    // 1. Retrieve RAG Context
    const queryForRag = `${productName} ${audience} ${goal}`;
    const context = await ragService.retrieveContext(queryForRag);
    
    // 2. Generate Content using AI
    const aiResult = await aiService.generateContent(productName, audience, goal, tone, context);
    
    // 3. Save Campaign with results
    const campaign = new Campaign({
      userId: req.user._id,
      productName,
      audience,
      goal,
      tone,
      ragContext: context,
      captions: aiResult.captions || [],
      taglines: aiResult.taglines || [],
      adCopies: aiResult.adCopies || [],
      status: 'generated'
    });
    await campaign.save();

    res.status(201).json({ message: 'Campaign generated', campaign });
  } catch (error) {
    res.status(500).json({ message: 'Error generating campaign', error: error.message });
  }
};

exports.optimizeCampaign = async (req, res) => {
  try {
    const { campaignId } = req.params;
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
    if(campaign.userId.toString() !== req.user._id && req.user.role !== 'Admin') {
        return res.status(403).json({ message: 'Unauthorized' });
    }

    try {
      // Execute REST call to Python Quantum Microservice directly via local IPv4
      const response = await fetch('http://127.0.0.1:5001/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaignId: campaign._id.toString(),
          variantsCount: campaign.adCopies && campaign.adCopies.length ? campaign.adCopies.length : 3
        })
      });
      
      if (!response.ok) throw new Error(`Microservice returned status ${response.status}`);
      
      const quantumData = await response.json();
      
      // Save the resulting QUBO solution into MongoDB securely
      campaign.set('optimizerResult', quantumData.result);
      campaign.markModified('optimizerResult');
      await campaign.save();

      return res.status(200).json({ 
        message: 'Campaign optimized natively via QUBO', 
        optimizerResult: campaign.optimizerResult 
      });

    } catch (microserviceError) {
      console.error("Quantum Microservice failed. Ensure Python app.py is running on 127.0.0.1:", microserviceError.message);
      
      // Fallback behavior if python isn't running so the app doesn't crash 
      const mockResult = {
        platforms: ['Instagram', 'LinkedIn'],
        timeSlots: ['12:00 PM', '05:00 PM'],
        bestVariantIndex: 0,
        expectedEngagement: Math.floor(Math.random() * 20) + 80
      };

      campaign.set('optimizerResult', mockResult);
      campaign.markModified('optimizerResult');
      await campaign.save();

      return res.status(200).json({ 
        message: 'Campaign optimized via Fallback Simulator. Python service down.', 
        optimizerResult: campaign.optimizerResult 
      });
    }

  } catch (error) {
    res.status(500).json({ message: 'Error optimizing campaign', error: error.message });
  }
};

exports.publishCampaign = async (req, res) => {
  try {
    const { campaignId } = req.params;
    const { platform, variantIndex, variantText } = req.body;
    
    let campaign = await Campaign.findById(campaignId);
    if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
    if(campaign.userId.toString() !== req.user._id && req.user.role !== 'Admin') {
        return res.status(403).json({ message: 'Unauthorized' });
    }

    // Call Mock Integration API Network
    const publishResult = await socialPublisher.publishToPlatform(platform, variantText);

    if (publishResult.success) {
      campaign.publishHistory = campaign.publishHistory || [];
      campaign.publishHistory.push({
        platform: publishResult.platform,
        variantIndex: variantIndex,
        mockLiveUrl: publishResult.url
      });
      campaign.status = 'published';
      await campaign.save();

      return res.status(200).json({ 
        message: 'Successfully broadcasted to Social APIs',
        result: publishResult,
        campaign
      });
    } else {
      return res.status(500).json({ message: 'Social API integration failed' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Error publishing campaign', error: error.message });
  }
};

exports.getCampaigns = async (req, res) => {
  try {
    const campaigns = await Campaign.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(campaigns);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching campaigns', error: error.message });
  }
};

exports.getCampaignById = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
    if(campaign.userId.toString() !== req.user._id && req.user.role !== 'Admin') {
        return res.status(403).json({ message: 'Unauthorized' });
    }
    res.status(200).json(campaign);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching campaign', error: error.message });
  }
};

exports.updateCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
    if(campaign.userId.toString() !== req.user._id && req.user.role !== 'Admin') {
        return res.status(403).json({ message: 'Unauthorized' });
    }
    const updated = await Campaign.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating campaign', error: error.message });
  }
};

exports.deleteCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
    if(campaign.userId.toString() !== req.user._id && req.user.role !== 'Admin') {
        return res.status(403).json({ message: 'Unauthorized' });
    }
    await Campaign.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Campaign deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting campaign', error: error.message });
  }
};
