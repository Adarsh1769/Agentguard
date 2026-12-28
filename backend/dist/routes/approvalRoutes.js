"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const approvalController_1 = require("../controllers/approvalController");
const auth_1 = require("../middleware/auth");
const validate_1 = require("../middleware/validate");
const schemas_1 = require("../validators/schemas");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
router.get('/', approvalController_1.listApprovals);
router.patch('/:id/decision', (0, auth_1.requireRole)('admin', 'approver'), (0, validate_1.validateBody)(schemas_1.approvalDecisionSchema), approvalController_1.decideApproval);
exports.default = router;
//# sourceMappingURL=approvalRoutes.js.map