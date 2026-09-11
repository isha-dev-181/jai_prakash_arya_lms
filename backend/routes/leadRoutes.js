import express from 'express';
import {
  getLeads,
  createLead,
  updateLead,
  deleteLead,
  updateLeadReminder,
  addLeadFollowup,
  updateLeadFollowup,
  deleteLeadFollowup,
  addLeadNote,
  getDueReminders,
  getLeadForms,
  getLeadFormById,
  createLeadForm,
  updateLeadForm,
  deleteLeadForm,
  submitPublicLeadForm,
  getLeadStages,
  createLeadStage,
  updateLeadStage,
  reorderLeadStages,
  deleteLeadStage,
} from '../controllers/LeadController.js';
import accessTokenAutoRefresh from '../middlewares/accessTokenAutoRefresh.js';
import passport from 'passport';
import { isAdmin } from '../middlewares/isAdmin.js';

const router = express.Router();

// ==========================================
// PUBLIC ENDPOINTS (No authentication needed)
// ==========================================
router.get('/public/forms/:id', getLeadFormById);
router.post('/public/forms/submit/:formId', submitPublicLeadForm);

// ==========================================
// ADMIN AUTHENTICATED ENDPOINTS
// ==========================================
const authMiddleware = [accessTokenAutoRefresh, passport.authenticate('jwt', { session: false }), isAdmin];

// Lead pipeline & details routes
router.get('/leads', authMiddleware, getLeads);
router.get('/leads/reminders/due', authMiddleware, getDueReminders);
router.post('/leads', authMiddleware, createLead);
router.put('/leads/:id', authMiddleware, updateLead);
router.delete('/leads/:id', authMiddleware, deleteLead);

// Lead reminder, followup & note routes
router.put('/leads/:id/reminder', authMiddleware, updateLeadReminder);
router.post('/leads/:id/followups', authMiddleware, addLeadFollowup);
router.put('/leads/:id/followups/:followupId', authMiddleware, updateLeadFollowup);
router.delete('/leads/:id/followups/:followupId', authMiddleware, deleteLeadFollowup);
router.post('/leads/:id/notes', authMiddleware, addLeadNote);

// Lead stage section management routes
router.get('/stages', authMiddleware, getLeadStages);
router.post('/stages', authMiddleware, createLeadStage);
router.put('/stages/reorder', authMiddleware, reorderLeadStages);
router.put('/stages/:id', authMiddleware, updateLeadStage);
router.delete('/stages/:id', authMiddleware, deleteLeadStage);

// Lead capture form management routes
router.get('/forms', authMiddleware, getLeadForms);
router.post('/forms', authMiddleware, createLeadForm);
router.put('/forms/:id', authMiddleware, updateLeadForm);
router.delete('/forms/:id', authMiddleware, deleteLeadForm);

export default router;
