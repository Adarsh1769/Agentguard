"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const policyController_1 = require("../controllers/policyController");
const auth_1 = require("../middleware/auth");
const validate_1 = require("../middleware/validate");
const schemas_1 = require("../validators/schemas");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
router.get('/', policyController_1.getPolicies);
router.patch('/', (0, auth_1.requireRole)('admin'), (0, validate_1.validateBody)(schemas_1.updatePolicySchema), policyController_1.updatePolicy);
exports.default = router;
//# sourceMappingURL=policyRoutes.js.map