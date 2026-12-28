import { Router } from 'express';
import authRoutes from './authRoutes';
import agentRoutes from './agentRoutes';
import simulatorRoutes from './simulatorRoutes';
import approvalRoutes from './approvalRoutes';
import policyRoutes from './policyRoutes';
import analyticsRoutes from './analyticsRoutes';
import auditRoutes from './auditRoutes';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'agentguard-api',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/agents', agentRoutes);
router.use('/simulator', simulatorRoutes);
router.use('/approvals', approvalRoutes);
router.use('/policies', policyRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/audit-logs', auditRoutes);

export default router;
