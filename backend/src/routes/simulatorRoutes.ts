import { Router } from 'express';
import { runSimulation } from '../controllers/simulatorController';
import { authenticate } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { simulatorSchema } from '../validators/schemas';

const router = Router();

router.use(authenticate);

router.post('/run', validateBody(simulatorSchema), runSimulation);

export default router;
