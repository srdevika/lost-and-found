const prisma = require('../utils/prisma');

exports.createClaim = async (req, res) => {
    try {
        const { foundItemId, answers } = req.body; // answers to verification questions

        // Check if item exists
        const item = await prisma.foundItem.findUnique({ where: { id: foundItemId } });
        if (!item) return res.status(404).json({ error: 'Item not found' });

        // Prevent duplicate claims
        const existingClaim = await prisma.claim.findFirst({
            where: { foundItemId, claimantId: req.user.id }
        });
        if (existingClaim) return res.status(400).json({ error: 'You have already claimed this item' });

        // Store encrypted answers (simulated for MVP as JSON string)
        const verificationData = JSON.stringify(answers);

        const claim = await prisma.claim.create({
            data: {
                foundItemId,
                claimantId: req.user.id,
                verificationData,
                status: 'PENDING'
            }
        });

        res.status(201).json(claim);
    } catch (error) {
        res.status(500).json({ error: 'Failed to submit claim' });
    }
};

exports.getClaimsForFinder = async (req, res) => {
    try {
        // Find all items posted by this user
        const foundItems = await prisma.foundItem.findMany({
            where: { userId: req.user.id },
            select: { id: true }
        });
        const foundItemIds = foundItems.map(item => item.id);

        const claims = await prisma.claim.findMany({
            where: { foundItemId: { in: foundItemIds } },
            include: {
                foundItem: true,
                claimant: { select: { id: true, name: true, trustScore: true } }
            }
        });

        res.json(claims);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch claims' });
    }
};

exports.getClaimsForClaimant = async (req, res) => {
    try {
        const claims = await prisma.claim.findMany({
            where: { claimantId: req.user.id },
            include: { foundItem: true }
        });
        res.json(claims);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch your claims' });
    }
}

exports.verifyClaim = async (req, res) => {
    try {
        const { claimId, status } = req.body; // status: 'VERIFIED' or 'REJECTED'

        if (!['VERIFIED', 'REJECTED'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }

        const claim = await prisma.claim.findUnique({
            where: { id: claimId },
            include: { foundItem: true }
        });

        if (!claim) return res.status(404).json({ error: 'Claim not found' });

        // Authorization check: User must be the owner of the Found Item
        if (claim.foundItem.userId !== req.user.id) {
            return res.status(403).json({ error: 'Not authorized to verify this claim' });
        }

        const updatedClaim = await prisma.claim.update({
            where: { id: claimId },
            data: { status }
        });

        // If verified, enable chat? (Handled in Chat logic or automatically allowed if Verified)

        res.json(updatedClaim);
    } catch (error) {
        res.status(500).json({ error: 'Failed to verify claim' });
    }
};
