import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
    return (
        <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
            <h1 className="mb-4 text-5xl font-bold text-blue-600">You Lost. We Found.</h1>
            <p className="mb-8 text-xl text-gray-700">The trusted platform to reunite with your lost belongings.</p>
            <div className="space-x-4">
                <Link to="/login" className="px-6 py-3 font-bold text-white bg-blue-500 rounded hover:bg-blue-600 transition">
                    Login
                </Link>
                <Link to="/signup" className="px-6 py-3 font-bold text-blue-500 border border-blue-500 rounded hover:bg-blue-50 transition">
                    Sign Up
                </Link>
            </div>
        </div>
    );
};

export default Home;
