const express = require('express');
const router = express.Router();
const marketingController = require('../controllers/marketingController');
const auth = require('../middleware/auth');

router.post('/generate', auth, marketingController.generateCampaign);
router.post('/:campaignId/optimize', auth, marketingController.optimizeCampaign);
router.post('/:campaignId/publish', auth, marketingController.publishCampaign);
router.get('/', auth, marketingController.getCampaigns);
router.get('/:id', auth, marketingController.getCampaignById);
router.put('/:id', auth, marketingController.updateCampaign);
router.delete('/:id', auth, marketingController.deleteCampaign);

module.exports = router;
