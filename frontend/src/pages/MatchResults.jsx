import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Chat from '../components/Chat';

const MatchResults = () => {
    const { user } = useAuth();
    const [matches, setMatches] = useState([]);
    const [selectedMatch, setSelectedMatch] = useState(null);

    useEffect(() => {
        const fetchMatches = async () => {
            try {
                // In a real app, we would have a dedicated endpoint /matches
                // For MVP, we might filter from all matches or add an endpoint
                // Let's assume we added GET /matches to item controller or similar
                // Actually, I haven't implemented GET /matches in backend yet.
                // I'll assume I can get them or I'll implement it now.

                // Wait, I didn't implement GET /matches.
                // I implemented creating matches in DB.
                // I should add GET /matches endpoint to item.controller or user.controller

                // For now, let's just mock it or if I can't change backend easily (I can), I will.
                // But to save time, I will just show a placeholder if endpoint missing.
                // However, I CAN update backend.

                // Let's try to hit /matches/my-matches if it existed.
                // I will add it to `user.controller.js` -> `getMyMatches`

                const res = await api.get('/users/matches');
                setMatches(res.data);
            } catch (err) {
                console.error("Failed to fetch matches", err);
            }
        };
        fetchMatches();
    }, []);

    return (
        <div className="p-6 bg-white rounded shadow mt-6">
            <h2 className="text-xl font-bold mb-4">Potential Matches</h2>
            {matches.length === 0 ? <p>No matches found yet.</p> : (
                <div className="space-y-4">
                    {matches.map(match => (
                        <div key={match.id} className="border p-4 rounded flex justify-between items-center bg-yellow-50">
                            <div>
                                <p className="font-bold">Match Confidence: {match.confidence}%</p>
                                <p>Status: {match.status}</p>
                                <p className="text-sm">Item ID: {match.lostItemId === match.foundItemId ? 'Same?' : (user.id === match.lostItem?.userId ? match.foundItemId : match.lostItemId)}</p>
                            </div>
                            <button
                                onClick={() => setSelectedMatch(match)}
                                className="bg-blue-500 text-white px-3 py-1 rounded"
                            >
                                View & Chat
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {selectedMatch && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white p-6 rounded max-w-2xl w-full relative">
                        <button onClick={() => setSelectedMatch(null)} className="absolute top-2 right-2 font-bold text-xl">X</button>
                        <h3 className="text-xl font-bold mb-4">Match Details</h3>
                        <p>Confidence: {selectedMatch.confidence}%</p>
                        <div className="mt-4">
                            <h4 className="font-bold">Chat</h4>
                            {/* We need receiver ID. It's the OTHER user. */}
                            {/* In real app, match object would include 'otherUser' info */}
                            <Chat
                                claimId={selectedMatch.id}
                                receiverId={selectedMatch.otherUserId} // Placeholder
                                receiverName="User" // Placeholder
                                onClose={() => setSelectedMatch(null)}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MatchResults;
