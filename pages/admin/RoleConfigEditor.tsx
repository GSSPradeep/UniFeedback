import React, { useState, useEffect } from 'react';
import { mockBackend } from '../../services/mockBackend';
import { Save, RotateCcw } from 'lucide-react';
import { INITIAL_ROLE_CONFIG } from '../../constants';

export const RoleConfigEditor = () => {
  const [configStr, setConfigStr] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    mockBackend.getRoleConfig().then(c => setConfigStr(JSON.stringify(c, null, 2)));
  }, []);

  const handleSave = async () => {
      try {
          const parsed = JSON.parse(configStr);
          if (!parsed.roles) throw new Error("Missing 'roles' key");
          await mockBackend.updateRoleConfig(parsed);
          setError('');
          alert('Role configuration updated successfully. Permissions applied immediately.');
      } catch (e: any) {
          setError(e.message);
      }
  };

  const handleReset = () => {
      setConfigStr(JSON.stringify(INITIAL_ROLE_CONFIG, null, 2));
  };

  return (
    <div className="space-y-4">
        <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-slate-800">Role Configuration (roles.json)</h2>
            <div className="flex gap-2">
                <button onClick={handleReset} className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded hover:bg-slate-200">
                    <RotateCcw size={16} /> Reset Default
                </button>
                <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                    <Save size={16} /> Save Config
                </button>
            </div>
        </div>
        
        <p className="text-sm text-slate-500">
            This JSON controls the RBAC middleware. Adding a permission string here allows the role to access protected routes or actions.
            This mimics the Base44 features for rapid permission updates.
        </p>

        {error && (
            <div className="p-3 bg-red-50 text-red-600 text-sm rounded border border-red-100">
                JSON Error: {error}
            </div>
        )}

        <textarea 
            className="w-full h-[500px] font-mono text-sm p-4 bg-slate-900 text-slate-50 rounded-lg border border-slate-700 focus:ring-2 focus:ring-blue-500 outline-none"
            value={configStr}
            onChange={e => setConfigStr(e.target.value)}
            spellCheck={false}
        />
    </div>
  );
};