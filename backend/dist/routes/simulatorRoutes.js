"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const simulatorController_1 = require("../controllers/simulatorController");
const auth_1 = require("../middleware/auth");
const validate_1 = require("../middleware/validate");
const schemas_1 = require("../validators/schemas");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
router.post('/run', (0, validate_1.validateBody)(schemas_1.simulatorSchema), simulatorController_1.runSimulation);
exports.default = router;
//# sourceMappingURL=simulatorRoutes.js.map