const express = require('express');
const router = express.Router();
const contentController = require('../controllers/content.controller');
// აქ შეგიძლია ჩაამატო Middleware ადმინის შესამოწმებლად
const { isAdmin } = require('../middleware/auth'); 

router.get('/:pageName', contentController.getPageContent);
router.patch('/update/:id', isAdmin, contentController.updateElement);

module.exports = router;