'use client';

import React, { useState, useEffect } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL ? `${process.env.NEXT_PUBLIC_API_URL}/api` : 'http://localhost:8080/api';

interface Shipment {
  id: string;
  trackingNumber: string;
  origin: string;
  destination: string;
  recipientName: string;
  status: string;
  weightKg: string | null;
}

export default function LogisticsDashboard() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const fetchShipments = async () => {
    try {
      const res = await fetch(`${API_URL}/shipments`, {
        headers: {
          'ngrok-skip-browser-warning': 'true',
        },
      });
      const data = await res.json();
      setShipments(data.shipments || []);
      setError(null);
    } catch (err) {
      setError('Failed to connect to Logistics API on port 3003');
    }
  };

  useEffect(() => {
    fetchShipments();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/shipments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify({ origin, destination, recipientName }),
      });
      if (!res.ok) throw new Error('Failed to create shipment');
      setOrigin('');
      setDestination('');
      setRecipientName('');
      fetchShipments();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-slate-800">📦 Project Logistics Dashboard</h1>
          <a href="http://localhost:3000" className="text-sm text-blue-600 hover:underline">
            ← Shell Portal
          </a>
        </div>

        {error && <div className="bg-amber-50 text-amber-800 p-4 rounded-lg mb-6 text-sm">{error}</div>}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h2 className="font-semibold mb-4 text-slate-700">Create Shipment</h2>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Origin</label>
                <input
                  type="text"
                  required
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                  placeholder="Warehouse A"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Destination</label>
                <input
                  type="text"
                  required
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                  placeholder="Hub B"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Recipient Name</label>
                <input
                  type="text"
                  required
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                  placeholder="John Doe"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
              >
                Create
              </button>
            </form>
          </div>

          <div className="md:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h2 className="font-semibold mb-4 text-slate-700">Shipments ({shipments.length})</h2>
            <div className="space-y-3">
              {shipments.length === 0 ? (
                <p className="text-slate-400 text-sm">No shipments yet.</p>
              ) : (
                shipments.map((s) => (
                  <div key={s.id} className="p-3 bg-slate-50 border rounded-lg flex justify-between items-center text-sm">
                    <div>
                      <span className="font-mono font-bold text-blue-600">{s.trackingNumber}</span>
                      <div className="text-xs text-slate-500">{s.origin} → {s.destination} ({s.recipientName})</div>
                    </div>
                    <span className="px-2.5 py-1 bg-blue-100 text-blue-800 text-xs rounded-full font-semibold">
                      {s.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
