'use client';

import { useState, useEffect } from 'react';

export default function PackageItems({ selectedTemplate, refreshKey }: { selectedTemplate: any; refreshKey: number }) {
  const [items, setItems] = useState<Array<{ ID: string; part_type: string; order_number?: string; description?: string; quantity: number; notes?: string }>>([]);
  const [parts, setParts] = useState<Array<{ ID: string; part_type: string; order_number?: string; description?: string }>>([]);
  const [selectedPartId, setSelectedPartId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (selectedTemplate) {
      fetchItems();
    }
    fetchParts();
  }, [selectedTemplate, refreshKey]);

  const fetchItems = async () => {
    if (!selectedTemplate) return;
    try {
      const res = await fetch(`/api/package-items?templateId=${selectedTemplate.ID}`);
      const data = await res.json();
      setItems(data);
    } catch (error) {
      console.error('Error fetching items:', error);
    }
  };

  const fetchParts = async () => {
    try {
      const res = await fetch('/api/parts-base');
      const data = await res.json();
      setParts(data);
    } catch (error) {
      console.error('Error fetching parts:', error);
    }
  };

  const addItem = async () => {
    if (!selectedTemplate || !selectedPartId) return;

    try {
      const response = await fetch('/api/package-items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          package_template_id: selectedTemplate.ID,
          part_base_id: selectedPartId,
          quantity,
          notes
        })
      });

      if (response.ok) {
        fetchItems();
        setSelectedPartId('');
        setQuantity(1);
        setNotes('');
      } else {
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
    } catch (error) {
      console.error('Error adding item:', error);
      alert('Failed to add item');
    }
  };

  const removeItem = async (itemId: string) => {
    try {
      const response = await fetch(`/api/package-items?id=${itemId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        fetchItems();
      }
    } catch (error) {
      console.error('Error removing item:', error);
    }
  };

  if (!selectedTemplate) {
    return (
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Package Items</h2>
        <p className="text-gray-500">Select a package template to manage items</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">
        Items in "{selectedTemplate.name}"
      </h2>

      {/* Add Item Form */}
      <div className="mb-6 p-4 bg-gray-50 rounded">
        <h3 className="text-lg font-medium mb-3">Add New Item</h3>
        
        <div className="space-y-3">
          <select
            value={selectedPartId}
            onChange={(e) => setSelectedPartId(e.target.value)}
            className="w-full border rounded px-3 py-2"
          >
            <option value="">Select Part</option>
            {parts.map(part => (
              <option key={part.ID} value={part.ID}>
                {part.part_type} - {part.order_number || 'No Order #'} - {part.description || 'No Description'}
              </option>
            ))}
          </select>
          
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              placeholder="Quantity"
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
              className="border rounded px-3 py-2"
              min="1"
            />
            <input
              placeholder="Notes (optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="border rounded px-3 py-2"
            />
          </div>
          
          <button
            onClick={addItem}
            disabled={!selectedPartId}
            className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 disabled:bg-gray-300"
          >
            Add Item to Package
          </button>
        </div>
      </div>

      {/* Items List */}
      <div className="space-y-3">
        <h3 className="text-lg font-medium">Current Items ({items.length})</h3>
        
        {items.length === 0 ? (
          <p className="text-gray-500 italic">No items in this package yet</p>
        ) : (
          items.map(item => (
            <div key={item.ID} className="p-4 border rounded hover:bg-gray-50">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="font-medium text-lg">{item.part_type}</div>
                  <div className="text-gray-600">
                    {item.order_number && `Order: ${item.order_number}`}
                    {item.description && ` | ${item.description}`}
                  </div>
                  <div className="text-sm text-gray-500 mt-1">
                    Quantity: <span className="font-medium">{item.quantity}</span>
                    {item.notes && ` | Notes: ${item.notes}`}
                  </div>
                </div>
                
                <button
                  onClick={() => removeItem(item.ID)}
                  className="ml-4 bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
                >
                  Remove
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}