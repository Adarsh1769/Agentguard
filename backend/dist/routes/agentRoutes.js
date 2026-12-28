"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const agentController_1 = require("../controllers/agentController");
const auth_1 = require("../middleware/auth");
const validate_1 = require("../middleware/validate");
const schemas_1 = require("../validators/schemas");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
router.get('/', agentController_1.listAgents);
router.post('/', (0, validate_1.validateBody)(schemas_1.createAgentSchema), agentController_1.createAgent);
router.get('/:id', agentController_1.getAgentById);
router.patch('/:id', (0, validate_1.validateBody)(schemas_1.updateAgentSchema), agentController_1.updateAgent);
router.patch('/:id/stage', (0, validate_1.validateBody)(schemas_1.stageChangeSchema), agentController_1.changeAgentStage);
exports.default = router;
//# sourceMappingURL=agentRoutes.js.map