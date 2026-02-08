const prisma = require('../utils/prisma');

exports.getProfile = async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            include: { trustScore: true }
        });

        if (!user) return res.status(404).json({ error: 'User not found' });

        // Remove password from response
        const { password, ...userData } = user;
        res.json(userData);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch profile' });
    }
};

exports.updateProfile = async (req, res) => {
    // Implementation for updating profile
};

exports.getMatches = async (req, res) => {
    try {
        const matches = await prisma.match.findMany({
            where: {
                OR: [
                    { lostItem: { userId: req.user.id } },
                    { foundItem: { userId: req.user.id } }
                ]
            },
            include: {
                lostItem: true,
                foundItem: true
            },
            orderBy: { confidence: 'desc' }
        });

        // Enhance matches with "other user" info for Chat
        // This is a bit complex in a loop, but for MVP it's fine or we can just return raw items
        // Ideally we want the ID of the person we matched with.

        // Let's just return the matches and let frontend figure it out or simple enhancement:
        const enhancedMatches = await Promise.all(matches.map(async (m) => {
            const isLostOwner = m.lostItem.userId === req.user.id;
            const otherUserId = isLostOwner ? m.foundItem.userId : m.lostItem.userId;
            const otherUser = await prisma.user.findUnique({ where: { id: otherUserId }, select: { id: true, name: true } });
            return { ...m, otherUserId, otherUserName: otherUser?.name };
        }));

        res.json(enhancedMatches);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch matches' });
    }
};
