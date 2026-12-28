import { Router } from 'express';
import { decideApproval, listApprovals } from '../controllers/approvalController';
import { authenticate, requireRole } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { approvalDecisionSchema } from '../validators/schemas';

const router = Router();

router.use(authenticate);

router.get('/', listApprovals);
router.patch(
  '/:id/decision',
  requireRole('admin', 'approver'),
  validateBody(approvalDecisionSchema),
  decideApproval
);

export default router;
