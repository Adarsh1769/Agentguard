import { Router } from 'express';
import {
  changeAgentStage,
  createAgent,
  getAgentById,
  listAgents,
  updateAgent,
} from '../controllers/agentController';
import { authenticate } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { createAgentSchema, stageChangeSchema, updateAgentSchema } from '../validators/schemas';

const router = Router();

router.use(authenticate);

router.get('/', listAgents);
router.post('/', validateBody(createAgentSchema), createAgent);
router.get('/:id', getAgentById);
router.patch('/:id', validateBody(updateAgentSchema), updateAgent);
router.patch('/:id/stage', validateBody(stageChangeSchema), changeAgentStage);

export default router;
