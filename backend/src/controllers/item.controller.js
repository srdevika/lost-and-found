const prisma = require('../utils/prisma');

const axios = require('axios');
const { sendEmail } = require('../services/email.service');

// Helper for matching
async function triggerMatching(newItem, type) {
    try {
        const candidates = type === 'lost'
            ? await prisma.foundItem.findMany({ where: { status: 'OPEN' } })
            : await prisma.lostItem.findMany({ where: { status: 'OPEN' } });

        if (candidates.length === 0) return;

        // Prepare payload
        const payload = {
            target_item: { ...newItem, date: newItem.dateLost || newItem.foundDate, id: newItem.id }, // Normalize date field
            candidates: candidates.map(c => ({ ...c, date: c.dateLost || c.foundDate, id: c.id }))
        };

        // Call AI Service
        const aiResponse = await axios.post(`${process.env.AI_SERVICE_URL}/match`, payload);
        const matches = aiResponse.data.matches; // [{ matched_item_id, confidence_score }]

        // Store matches and notify
        for (const match of matches) {
            await prisma.match.create({
                data: {
                    lostItemId: type === 'lost' ? newItem.id : match.matched_item_id,
                    foundItemId: type === 'found' ? newItem.id : match.matched_item_id,
                    confidence: match.confidence_score,
                    status: 'PENDING'
                }
            });

            // Notify the OTHER party
            const matchedItem = candidates.find(c => c.id === match.matched_item_id);
            if (matchedItem) {
                const userToNotify = await prisma.user.findUnique({ where: { id: matchedItem.userId } });
                if (userToNotify) {
                    await sendEmail(
                        userToNotify.email,
                        'Potential Match Found!',
                        `We found a potential match for your ${type === 'lost' ? 'Lost' : 'Found'} item with ${match.confidence_score}% confidence.`
                    );
                }
            }
        }
    } catch (error) {
        console.error('AI Matching failed:', error.message);
    }
}

// --- LOST ITEMS ---

exports.createLostItem = async (req, res) => {
    try {
        const { name, category, dateLost, locationText, latitude, longitude, description, color, material } = req.body;
        const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

        const item = await prisma.lostItem.create({
            data: {
                userId: req.user.id,
                name,
                category,
                dateLost: new Date(dateLost),
                locationText,
                latitude: parseFloat(latitude),
                longitude: parseFloat(longitude),
                description,
                color,
                material,
                imageUrl,
                status: 'OPEN'
            }
        });

        // Trigger AI Matching
        triggerMatching(item, 'lost');

        res.status(201).json(item);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create lost item request', details: error.message });
    }
};

exports.getLostItems = async (req, res) => {
    try {
        const items = await prisma.lostItem.findMany({
            orderBy: { createdAt: 'desc' },
            include: { user: { select: { name: true, trustScore: true } } }
        });
        res.json(items);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch lost items' });
    }
};

// --- FOUND ITEMS ---

exports.createFoundItem = async (req, res) => {
    try {
        const { category, foundDate, locationText, latitude, longitude, description, color, storageLocation, finderPreference } = req.body;
        const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

        const item = await prisma.foundItem.create({
            data: {
                userId: req.user.id,
                category,
                foundDate: new Date(foundDate),
                locationText,
                latitude: parseFloat(latitude),
                longitude: parseFloat(longitude),
                description,
                color,
                imageUrl, // Mandatory
                storageLocation,
                finderPreference,
                status: 'OPEN'
            }
        });

        // Trigger AI Matching
        triggerMatching(item, 'found');

        res.status(201).json(item);
    } catch (error) {
        res.status(500).json({ error: 'Failed to report found item', details: error.message });
    }
};

exports.getFoundItems = async (req, res) => {
    try {
        const items = await prisma.foundItem.findMany({
            orderBy: { createdAt: 'desc' },
            include: { user: { select: { name: true, trustScore: true } } }
        });
        res.json(items);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch found items' });
    }
};

exports.getItemById = async (req, res) => {
    try {
        const { type, id } = req.params; // type: 'lost' or 'found'

        let item;
        if (type === 'lost') {
            item = await prisma.lostItem.findUnique({ where: { id }, include: { user: { select: { name: true } } } });
        } else if (type === 'found') {
            item = await prisma.foundItem.findUnique({ where: { id }, include: { user: { select: { name: true } } } });
        } else {
            return res.status(400).json({ error: "Invalid item type" });
        }

        if (!item) return res.status(404).json({ error: 'Item not found' });
        res.json(item);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch item' });
    }
};
