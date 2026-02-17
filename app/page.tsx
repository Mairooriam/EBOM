'use client';

import { useState } from 'react';
import PartSelector from './components/PartSelector';
import PackageTemplates from './components/PackageTemplates';
import PackageItems from './components/PackageItems';

export default function Dashboard() {
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Database Manager</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <PartSelector onPartCreated={() => setRefreshKey(prev => prev + 1)} />
          { <PackageTemplates 
            onTemplateSelect={setSelectedTemplate}
            refreshKey={refreshKey}
          /> }
        </div>
        
        <div>
          { <PackageItems 
            selectedTemplate={selectedTemplate}
            refreshKey={refreshKey}
          /> }
        </div>
      </div>
    </div>
  );
}