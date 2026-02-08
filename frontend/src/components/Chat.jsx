import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Send, User } from 'lucide-react';

const Chat = ({ claimId, receiverName, receiverId, onClose }) => {
    const { user } = useAuth();
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');

    useEffect(() => {
        // Fetch messages between current user and receiver
        // Or fetch by claimId if supported
        const fetchMessages = async () => {
            try {
                const res = await api.get(`/chat/${receiverId}`);
                // Filter by claimId if we want to separate chats per claim
                // For MVP, just show all messages with that user
                setMessages(res.data);
            } catch (err) {
                console.error("Failed to fetch messages");
            }
        };
        fetchMessages();
        const interval = setInterval(fetchMessages, 3000); // Polling for MVP
        return () => clearInterval(interval);
    }, [receiverId]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;
        try {
            await api.post('/chat', {
                receiverId,
                content: newMessage,
                claimId
            });
            setNewMessage('');
            // Optimistic update or wait for poll
            setMessages(prev => [...prev, {
                id: Date.now(),
                senderId: user.id,
                receiverId,
                content: newMessage,
                createdAt: new Date().toISOString()
            }]);
        } catch (err) {
            console.error("Failed to send");
        }
    };

    return (
        <div className="fixed bottom-4 right-4 w-80 h-96 bg-white border rounded shadow-xl flex flex-col z-50">
            <div className="bg-blue-600 text-white p-3 font-bold flex justify-between rounded-t">
                <span>Chat with {receiverName}</span>
                <button onClick={onClose} className="hover:text-gray-200">X</button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-gray-50">
                {messages.map(msg => (
                    <div key={msg.id} className={`flex ${msg.senderId === user.id ? 'justify-end' : 'justify-start'}`}>
                        <div className={`p-2 rounded max-w-[80%] ${msg.senderId === user.id ? 'bg-blue-500 text-white' : 'bg-gray-200 text-black'}`}>
                            {msg.content}
                        </div>
                    </div>
                ))}
            </div>

            <form onSubmit={handleSend} className="p-2 border-t flex">
                <input
                    className="flex-1 border p-1 rounded"
                    value={newMessage}
                    onChange={e => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                />
                <button type="submit" className="ml-2 text-blue-600"><Send size={20} /></button>
            </form>
        </div>
    );
};

export default Chat;
