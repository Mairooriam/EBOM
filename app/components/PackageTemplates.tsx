'use client';

import { useState, useEffect } from 'react';

export default function PackageTemplates({ onTemplateSelect, refreshKey }: { onTemplateSelect: (template: any) => void; refreshKey: string | number }) {
  const [templates, setTemplates] = useState<any[]>([]);
  const [newTemplate, setNewTemplate] = useState({ name: '', description: '' });

  useEffect(() => {
    fetchTemplates();
  }, [refreshKey]);

  const fetchTemplates = async () => {
    const res = await fetch('/api/package-templates');
    const data = await res.json();
    setTemplates(data);
  };

  const createTemplate = async () => {
    const response = await fetch('/api/package-templates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newTemplate)
    });

    if (response.ok) {
      setNewTemplate({ name: '', description: '' });
      fetchTemplates();
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">Package Templates</h2>
      
      {/* Create New Template */}
      <div className="mb-4 space-y-2">
        <input
          placeholder="Template Name"
          value={newTemplate.name}
          onChange={(e) => setNewTemplate(prev => ({...prev, name: e.target.value}))}
          className="w-full border rounded px-3 py-2"
        />
        <input
          placeholder="Description"
          value={newTemplate.description}
          onChange={(e) => setNewTemplate(prev => ({...prev, description: e.target.value}))}
          className="w-full border rounded px-3 py-2"
        />
        <button 
          onClick={createTemplate}
          className="w-full bg-green-500 text-white py-2 rounded hover:bg-green-600"
        >
          Create Template
        </button>
      </div>

      {/* Templates List */}
      <div className="space-y-2">
        {templates.map(template => (
          <div 
            key={template.ID} 
            onClick={() => onTemplateSelect(template)}
            className="p-3 border rounded cursor-pointer hover:bg-gray-50"
          >
            <div className="font-medium">{template.name}</div>
            <div className="text-sm text-gray-600">{template.description}</div>
          </div>
        ))}
      </div>
    </div>
  );
}