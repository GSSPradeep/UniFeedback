
import React, { useEffect, useState } from 'react';
import { mockBackend } from '../../services/mockBackend';
import { FeedbackForm } from '../../types';
import { FormBuilder } from '../../components/FormBuilder';
import { Edit, Plus, History, Clock, Archive } from 'lucide-react';

export const FormList = () => {
  const [forms, setForms] = useState<FeedbackForm[]>([]);
  const [viewMode, setViewMode] = useState<'list' | 'create' | 'edit'>('list');
  const [selectedForm, setSelectedForm] = useState<FeedbackForm | undefined>(undefined);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());

  const loadForms = () => {
      mockBackend.getForms().then(setForms);
  };

  useEffect(() => {
    loadForms();
  }, [viewMode]);

  // Group forms by groupId
  const groupedForms = forms.reduce((acc, form) => {
      if (!acc[form.groupId]) acc[form.groupId] = [];
      acc[form.groupId].push(form);
      return acc;
  }, {} as Record<string, FeedbackForm[]>);

  const toggleGroup = (groupId: string) => {
      const next = new Set(expandedGroups);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      setExpandedGroups(next);
  };

  const handleEdit = (form: FeedbackForm) => {
      setSelectedForm(form);
      setViewMode('edit');
  };

  if (viewMode === 'create' || viewMode === 'edit') {
      return (
          <div className="space-y-6">
               <FormBuilder 
                    initialData={viewMode === 'edit' ? selectedForm : undefined}
                    onCancel={() => { setViewMode('list'); setSelectedForm(undefined); }} 
               />
          </div>
      );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800">Form Management</h1>
        <button onClick={() => setViewMode('create')} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700">
            <Plus size={20} /> Create Form
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="grid grid-cols-12 gap-4 p-4 bg-slate-50 border-b border-slate-100 font-medium text-slate-500 text-sm">
              <div className="col-span-5">Title</div>
              <div className="col-span-2">Status</div>
              <div className="col-span-2">Version</div>
              <div className="col-span-3 text-right">Actions</div>
          </div>
          
          <div className="divide-y divide-slate-100">
              {Object.entries(groupedForms).map(([groupId, groupForms]) => {
                  // Sort group: Latest version first
                  const sortedGroup = groupForms.sort((a, b) => b.version - a.version);
                  const latest = sortedGroup[0];
                  const isExpanded = expandedGroups.has(groupId);
                  const hasHistory = sortedGroup.length > 1;

                  return (
                      <React.Fragment key={groupId}>
                          {/* Main Row (Latest Version) */}
                          <div className="grid grid-cols-12 gap-4 p-4 hover:bg-slate-50 items-center">
                              <div className="col-span-5 flex items-center gap-3">
                                  {hasHistory && (
                                      <button onClick={() => toggleGroup(groupId)} className="p-1 text-slate-400 hover:text-blue-600 transition-colors">
                                          <History size={16} className={isExpanded ? 'rotate-180 transform transition-transform' : ''} />
                                      </button>
                                  )}
                                  <div>
                                      <p className="font-medium text-slate-800">{latest.title}</p>
                                      <p className="text-xs text-slate-500 capitalize">{latest.formType}</p>
                                  </div>
                              </div>
                              <div className="col-span-2">
                                  <span className={`px-2 py-1 rounded text-xs font-medium capitalize ${
                                      latest.status === 'open' ? 'bg-green-100 text-green-700' : 
                                      latest.status === 'draft' ? 'bg-yellow-100 text-yellow-700' : 'bg-slate-100 text-slate-600'
                                  }`}>
                                      {latest.status}
                                  </span>
                              </div>
                              <div className="col-span-2 text-sm text-slate-600 flex items-center gap-1">
                                  <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded text-xs font-mono">v{latest.version}</span>
                              </div>
                              <div className="col-span-3 flex justify-end gap-2">
                                  <button onClick={() => handleEdit(latest)} className="flex items-center gap-1 px-3 py-1.5 border border-slate-200 rounded text-sm hover:bg-white hover:border-blue-300 text-slate-600 hover:text-blue-600 transition-colors">
                                      <Edit size={14} /> Edit
                                  </button>
                              </div>
                          </div>

                          {/* History Rows */}
                          {isExpanded && sortedGroup.slice(1).map(historyForm => (
                              <div key={historyForm.id} className="grid grid-cols-12 gap-4 p-3 bg-slate-50/50 border-l-4 border-slate-200 items-center text-sm">
                                  <div className="col-span-5 pl-10 text-slate-500 flex items-center gap-2">
                                      <Clock size={14} /> {new Date(historyForm.openDate).toLocaleDateString()}
                                  </div>
                                  <div className="col-span-2">
                                      <span className="text-xs text-slate-400 capitalize">{historyForm.status}</span>
                                  </div>
                                  <div className="col-span-2">
                                      <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded text-xs font-mono">v{historyForm.version}</span>
                                  </div>
                                  <div className="col-span-3 flex justify-end">
                                      <button onClick={() => handleEdit(historyForm)} className="text-xs text-slate-400 hover:text-slate-600 underline">View Snapshot</button>
                                  </div>
                              </div>
                          ))}
                      </React.Fragment>
                  );
              })}
              {Object.keys(groupedForms).length === 0 && (
                  <div className="p-8 text-center text-slate-400">No forms found. Create one to get started.</div>
              )}
          </div>
      </div>
    </div>
  );
};
