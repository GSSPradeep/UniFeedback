
import React, { useState } from 'react';
import { mockBackend } from '../../services/mockBackend';
import { Download, Database, AlertCircle, CheckCircle, FileJson, ShieldAlert } from 'lucide-react';

export const SystemBackup = () => {
  const [loading, setLoading] = useState(false);
  const [lastBackup, setLastBackup] = useState<string | null>(null);

  const handleExport = async () => {
    setLoading(true);
    try {
      const data = await mockBackend.getSystemBackup();
      const jsonString = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = `unifeedback-backup-${new Date().toISOString().slice(0,10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setLastBackup(new Date().toLocaleTimeString());
    } catch (e) {
      alert("Failed to generate backup");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
       <div>
          <h1 className="text-2xl font-bold text-slate-800">System Backup & Export</h1>
          <p className="text-slate-500">Download a complete snapshot of the database for archiving or migration.</p>
       </div>

       <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-8 flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 mb-6">
                  <Database size={32} />
              </div>
              
              <h2 className="text-xl font-bold text-slate-800 mb-2">Full System Export</h2>
              <p className="text-slate-500 max-w-md mb-8">
                  This action will generate a JSON file containing all Users, Forms, Responses, and System Configuration settings.
              </p>

              <button 
                onClick={handleExport} 
                disabled={loading}
                className="flex items-center gap-2 px-8 py-3.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-200 hover:shadow-blue-300 transition-all transform active:scale-[0.98] disabled:opacity-70 disabled:transform-none"
              >
                {loading ? (
                    'Generating Snapshot...'
                ) : (
                    <>
                        <Download size={20} /> Download Backup JSON
                    </>
                )}
              </button>

              {lastBackup && (
                  <div className="mt-6 flex items-center gap-2 text-sm text-green-600 bg-green-50 px-4 py-2 rounded-full animate-in fade-in slide-in-from-bottom-2">
                      <CheckCircle size={16} />
                      <span>Backup generated successfully at {lastBackup}</span>
                  </div>
              )}
          </div>
          
          <div className="bg-slate-50 border-t border-slate-100 p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-white border border-slate-200 rounded-lg flex items-center gap-3">
                  <div className="p-2 bg-purple-100 text-purple-600 rounded-lg"><FileJson size={18} /></div>
                  <div>
                      <p className="text-xs font-bold text-slate-400 uppercase">Format</p>
                      <p className="text-sm font-bold text-slate-700">Standard JSON</p>
                  </div>
              </div>
              <div className="p-4 bg-white border border-slate-200 rounded-lg flex items-center gap-3">
                  <div className="p-2 bg-orange-100 text-orange-600 rounded-lg"><ShieldAlert size={18} /></div>
                  <div>
                      <p className="text-xs font-bold text-slate-400 uppercase">Security</p>
                      <p className="text-sm font-bold text-slate-700">Contains PII</p>
                  </div>
              </div>
              <div className="p-4 bg-white border border-slate-200 rounded-lg flex items-center gap-3">
                  <div className="p-2 bg-blue-100 text-blue-600 rounded-lg"><Database size={18} /></div>
                  <div>
                      <p className="text-xs font-bold text-slate-400 uppercase">Scope</p>
                      <p className="text-sm font-bold text-slate-700">Entire Database</p>
                  </div>
              </div>
          </div>
       </div>

       <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3 text-amber-800">
           <AlertCircle size={20} className="shrink-0 mt-0.5" />
           <div className="text-sm">
               <p className="font-bold mb-1">Security Warning</p>
               <p className="opacity-90">
                   The exported file contains sensitive institution data including user emails and feedback content. 
                   Store this file in a secure location. Do not share this file via unsecured channels.
               </p>
           </div>
       </div>
    </div>
  );
};
