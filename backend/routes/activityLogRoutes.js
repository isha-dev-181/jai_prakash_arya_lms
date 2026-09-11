import express from 'express';
import { saveActivityLogs } from '../controllers/activityLogController.js';

const router = express.Router();

router.post('/', saveActivityLogs);
router.post('/beacon', saveActivityLogs);

export default router;
