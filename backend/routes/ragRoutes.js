const express = require('express');
const router = express.Router();
const ragController = require('../controllers/ragController');
const auth = require('../middleware/auth');

router.get('/', auth, ragController.getDocuments);
router.post('/', auth, ragController.addDocument);
router.delete('/:id', auth, ragController.deleteDocument);

module.exports = router;
