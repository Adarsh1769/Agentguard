import { Router } from 'express';
import { getPolicies, updatePolicy } from '../controllers/policyController';
import { authenticate, requireRole } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { updatePolicySchema } from '../validators/schemas';

const router = Router();

router.use(authenticate);

router.get('/', getPolicies);
router.patch('/', requireRole('admin'), validateBody(updatePolicySchema), updatePolicy);

export default router;
