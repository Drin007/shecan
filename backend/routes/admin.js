const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const {
  getAllContacts,
  getStats,
  updateStatus,
  addNotes,
  deleteContact
} = require('../controllers/adminController');

// All admin routes require authentication
router.use(protect, adminOnly);

router.get('/contacts', getAllContacts);
router.get('/stats', getStats);
router.patch('/contacts/:id/status', updateStatus);
router.patch('/contacts/:id/notes', addNotes);
router.delete('/contacts/:id', deleteContact);

module.exports = router;