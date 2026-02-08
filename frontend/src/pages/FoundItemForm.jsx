import React, { useState } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';

import MapPicker from '../components/MapPicker';

const FoundItemForm = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        category: 'Electronics', foundDate: '', locationText: '',
        latitude: 20.5937, longitude: 78.9629,
        description: '', color: '', image: null, storageLocation: '',
        finderPreference: 'MEET'
    });

    const handleChange = (e) => {
        if (e.target.name === 'image') {
            setFormData({ ...formData, image: e.target.files[0] });
        } else {
            setFormData({ ...formData, [e.target.name]: e.target.value });
        }
    };

    const handleLocationSelect = (latlng) => {
        setFormData(prev => ({ ...prev, latitude: latlng.lat, longitude: latlng.lng }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = new FormData();
            Object.keys(formData).forEach(key => {
                data.append(key, formData[key]);
            });

            await api.post('/items/found', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            alert('Found Item Reported! Thank you for your honesty.');
            navigate('/dashboard');
        } catch (error) {
            alert('Failed to report item');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
            <form onSubmit={handleSubmit} className="bg-white p-8 rounded shadow-md w-full max-w-lg">
                <h2 className="text-2xl font-bold mb-6">Report Found Item</h2>

                <div className="grid gap-4">
                    <select name="category" onChange={handleChange} className="border p-2 rounded">
                        <option>Electronics</option>
                        <option>Wallet/ID</option>
                        <option>Keys</option>
                        <option>Other</option>
                    </select>
                    <input name="foundDate" type="date" onChange={handleChange} className="border p-2 rounded" required />
                    <input name="locationText" placeholder="Found Location" onChange={handleChange} className="border p-2 rounded" required />

                    <label className="text-sm font-bold text-gray-700">Pin Location on Map</label>
                    <MapPicker onLocationSelect={handleLocationSelect} />

                    <textarea name="description" placeholder="Description" onChange={handleChange} className="border p-2 rounded h-24" />
                    <input name="storageLocation" placeholder="Current Storage (e.g. My house, Police Station)" onChange={handleChange} className="border p-2 rounded" />

                    <input type="file" name="image" onChange={handleChange} className="border p-2 rounded" accept="image/*" required />

                    <select name="finderPreference" onChange={handleChange} className="border p-2 rounded">
                        <option value="MEET">Meet in Person</option>
                        <option value="POLICE_STATION">Drop at Police Station</option>
                        <option value="COURIER">Courier</option>
                    </select>

                    <button type="submit" className="bg-green-500 text-white p-3 rounded font-bold hover:bg-green-600">Submit</button>
                    <button type="button" onClick={() => navigate('/dashboard')} className="text-gray-500 text-sm list-none hover:underline text-center">Cancel</button>
                </div>
            </form>
        </div>
    );
};

export default FoundItemForm;
