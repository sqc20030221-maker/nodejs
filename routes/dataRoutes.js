const express = require('express');
const router = express.Router();
const { addHistory, addPerson } = require('../controllers/dataController');

router.post('/history', addHistory);
router.post('/person', addPerson);

module.exports = router;