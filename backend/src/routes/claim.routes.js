const express = require('express');
const router = express.Router();
const claimController = require('../controllers/claim.controller');
const authMiddleware = require('../middleware/auth.middleware');

router.post('/', authMiddleware, claimController.createClaim);
router.get('/finder', authMiddleware, claimController.getClaimsForFinder);
router.get('/my-claims', authMiddleware, claimController.getClaimsForClaimant);
router.put('/verify', authMiddleware, claimController.verifyClaim);

module.exports = router;
