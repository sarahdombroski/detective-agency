import { Router } from 'express';
import { homePage } from './index.js';
import authRoutes from './auth.js';
import { processLogout, showDashboard } from './auth.js';
import { requireLogin } from '../middleware/auth.js';
import caseRoutes from './case.js';
import investigationRoutes from './investigation.js';

// Create a new router instance
const router = Router();

// Home and basic pages
router.get('/', homePage);
// router.get('/investigations', investigationsPage)

// Case routes
router.use('/cases', caseRoutes);

// Investigation routes
router.use('/investigations', investigationRoutes);

// Auth routes
router.use('/', authRoutes);

// Authentication-related routes at root level
router.get('/logout', processLogout);

export default router;