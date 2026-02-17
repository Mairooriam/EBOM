'use client';

import { useState, useEffect } from 'react';

export default function PartSelector({ onPartCreated }: { onPartCreated: () => void }) {
  const [partType, setPartType] = useState('');
  const [circuitBreakerTypes, setCircuitBreakerTypes] = useState<{ ID: string; curve: string; phases: string; In: string; Ik: string }[]>([]);
  const [manufacturers, setManufacturers] = useState<{ ID: string; name: string }[]>([]);
  const [selectedTypeId, setSelectedTypeId] = useState('');
  const [selectedManufacturerId, setSelectedManufacturerId] = useState('');
  const [partDetails, setPartDetails] = useState({
    orderNumber: '',
    sahkonumero: '',
    price: '',
    description: ''
  });

  useEffect(() => {
    fetchManufacturers();
    if (partType === 'circuit_breaker') {
      fetchCircuitBreakerTypes();
    }
  }, [partType]);

  const fetchManufacturers = async () => {
    const res = await fetch('/api/manufacturers');
    const data = await res.json();
    setManufacturers(data);
  };

  const fetchCircuitBreakerTypes = async () => {
    const res = await fetch('/api/circuit-breaker-types');
    const data = await res.json();
    setCircuitBreakerTypes(data);
  };

  const handleCreatePart = async () => {
    const response = await fetch('/api/parts-base', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        partType,
        typeId: selectedTypeId,
        manufacturerId: selectedManufacturerId,
        ...partDetails
      })
    });

    if (response.ok) {
      alert('Part created successfully!');
      onPartCreated();
      setPartType('');
      setSelectedTypeId('');
      setSelectedManufacturerId('');
      setPartDetails({ orderNumber: '', sahkonumero: '', price: '', description: '' });
    } else {
      const error = await response.json();
      alert(`Error: ${error.error}`);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">Create New Part</h2>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Part Type</label>
          <select 
            value={partType} 
            onChange={(e) => setPartType(e.target.value)}
            className="w-full border rounded px-3 py-2"
          >
            <option value="">Select Part Type</option>
            <option value="circuit_breaker">Circuit Breaker</option>
            <option value="contactor">Contactor</option>
            <option value="wire">Wire</option>
          </select>
        </div>

        {partType === 'circuit_breaker' && (
          <div>
            <label className="block text-sm font-medium mb-1">Circuit Breaker Type</label>
            <select 
              value={selectedTypeId} 
              onChange={(e) => setSelectedTypeId(e.target.value)}
              className="w-full border rounded px-3 py-2"
            >
              <option value="">Select Type</option>
              {circuitBreakerTypes.map(type => (
                <option key={type.ID} value={type.ID}>
                  {type.curve}-{type.phases}P-{type.In}A (Ik:{type.Ik}kA)
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium mb-1">Manufacturer</label>
          <select 
            value={selectedManufacturerId} 
            onChange={(e) => setSelectedManufacturerId(e.target.value)}
            className="w-full border rounded px-3 py-2"
          >
            <option value="">Select Manufacturer</option>
            {manufacturers.map(mfg => (
              <option key={mfg.ID} value={mfg.ID}>{mfg.name}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <input
            placeholder="Order Number"
            value={partDetails.orderNumber}
            onChange={(e) => setPartDetails(prev => ({...prev, orderNumber: e.target.value}))}
            className="border rounded px-3 py-2"
          />
          <input
            placeholder="Sahkonumero"
            value={partDetails.sahkonumero}
            onChange={(e) => setPartDetails(prev => ({...prev, sahkonumero: e.target.value}))}
            className="border rounded px-3 py-2"
          />
          <input
            placeholder="Price"
            type="number"
            value={partDetails.price}
            onChange={(e) => setPartDetails(prev => ({...prev, price: e.target.value}))}
            className="border rounded px-3 py-2"
          />
          <input
            placeholder="Description"
            value={partDetails.description}
            onChange={(e) => setPartDetails(prev => ({...prev, description: e.target.value}))}
            className="border rounded px-3 py-2"
          />
        </div>

        <button 
          onClick={handleCreatePart}
          disabled={!partType || !selectedTypeId || !selectedManufacturerId}
          className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 disabled:bg-gray-300"
        >
          Create Part
        </button>
      </div>
    </div>
  );
}