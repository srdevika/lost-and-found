import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { User, Shield, Package, Search, MessageSquare } from 'lucide-react';
import MatchResults from './MatchResults';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const [myLostItems, setMyLostItems] = useState([]);
    const [myFoundItems, setMyFoundItems] = useState([]);

    useEffect(() => {
        // Fetch user items
        // In a real app we'd have dedicated endpoints or filter by user ID
        // For MVP we might need to adjust backend to support 'my items' or filter on client
        // Let's assume backend ItemController supports filtering by current user implicitly or explicitly
        // Actually, I didn't implement 'getMyItems' in item controller explicitly, but getLostItems returns ALL.
        // I should probably add filters or just filter client side for MVP since data is small.

        // Better: Add /my-items endpoint or just use the generic get and filter. 
        // Let's filter client side for now to speed up.

        const fetchItems = async () => {
            try {
                const lostRes = await api.get('/items/lost');
                const foundRes = await api.get('/items/found');
                setMyLostItems(lostRes.data.filter(i => i.userId === user.id));
                setMyFoundItems(foundRes.data.filter(i => i.userId === user.id));
            } catch (err) {
                console.error("Failed to fetch items", err);
            }
        };

        if (user) fetchItems();
    }, [user]);

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Navbar */}
            <nav className="bg-white shadow">
                <div className="container px-6 py-4 mx-auto flex justify-between items-center">
                    <div className="text-xl font-bold text-blue-600">You Lost. We Found.</div>
                    <div className="flex items-center space-x-4">
                        <span className="text-gray-700 flex items-center">
                            <User className="w-4 h-4 mr-2" /> {user?.name}
                        </span>
                        <span className="text-green-600 flex items-center font-bold">
                            <Shield className="w-4 h-4 mr-1" /> TS: {user?.trustScore?.score || 100}
                        </span>
                        <button onClick={logout} className="text-red-500 hover:text-red-700">Logout</button>
                    </div>
                </div>
            </nav>

            <div className="container px-6 py-8 mx-auto">

                {/* Actions */}
                <div className="flex space-x-6 mb-8">
                    <Link to="/report-lost" className="flex-1 bg-red-500 text-white p-6 rounded-lg shadow hover:bg-red-600 transition flex flex-col items-center">
                        <Search className="w-12 h-12 mb-2" />
                        <span className="text-xl font-bold">I Lost Something</span>
                    </Link>
                    <Link to="/report-found" className="flex-1 bg-green-500 text-white p-6 rounded-lg shadow hover:bg-green-600 transition flex flex-col items-center">
                        <Package className="w-12 h-12 mb-2" />
                        <span className="text-xl font-bold">I Found Something</span>
                    </Link>
                </div>

                <MatchResults />

                {/* Status */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white p-6 rounded shadow">
                        <h3 className="text-lg font-bold mb-4 border-b pb-2">My Lost Reports</h3>
                        {myLostItems.length === 0 ? <p className="text-gray-500">No active reports</p> : (
                            <ul>
                                {myLostItems.map(item => (
                                    <li key={item.id} className="mb-2 p-2 border rounded hover:bg-gray-50">
                                        <span className="font-bold">{item.name}</span> - {item.status}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <div className="bg-white p-6 rounded shadow">
                        <h3 className="text-lg font-bold mb-4 border-b pb-2">My Found Reports</h3>
                        {myFoundItems.length === 0 ? <p className="text-gray-500">No active reports</p> : (
                            <ul>
                                {myFoundItems.map(item => (
                                    <li key={item.id} className="mb-2 p-2 border rounded hover:bg-gray-50">
                                        <span className="font-bold">{item.category}</span> - {item.status}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Dashboard;
