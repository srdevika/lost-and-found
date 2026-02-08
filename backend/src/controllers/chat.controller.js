const prisma = require('../utils/prisma');

exports.sendMessage = async (req, res) => {
    try {
        const { receiverId, content, claimId } = req.body;

        const message = await prisma.chatMessage.create({
            data: {
                senderId: req.user.id,
                receiverId,
                content,
                claimId
            }
        });

        res.status(201).json(message);
    } catch (error) {
        res.status(500).json({ error: 'Failed to send message' });
    }
};

exports.getMessages = async (req, res) => {
    try {
        const { userId } = req.params; // The other user's ID

        const messages = await prisma.chatMessage.findMany({
            where: {
                OR: [
                    { senderId: req.user.id, receiverId: userId },
                    { senderId: userId, receiverId: req.user.id }
                ]
            },
            orderBy: { createdAt: 'asc' }
        });

        res.json(messages);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch messages' });
    }
};
