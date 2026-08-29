'use client';

import React, { useState, useEffect } from 'react';
import { useLang } from '@/lib/lang-context';
import { UploadCloud, FileText, CheckCircle, AlertCircle, X, Download, Loader2 } from 'lucide-react';
import { parseSpreadsheet } from '@/lib/parsers';
import { validateDataset, ValidationResult } from '@/lib/validators';
import { processUpload } from '@/app/actions/upload-actions';
import { createClient } from '@/utils/supabase/client';
import { DATASET_CONFIG, DatasetConfig, RoleId } from '@/lib/dataset-config';
import { useRouter } from 'next/navigation';

// ----------------------------------------------------------------------------
// VIEW SCHEMA MODAL
// ----------------------------------------------------------------------------
function SchemaModal({ dataset, onClose }: { dataset: DatasetConfig; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="bg-[#0b172a] border border-[#1e293b] rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="p-4 border-b border-[#1e293b] flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Schema: {dataset.name}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>
        <div className="p-4 overflow-y-auto">
          <p className="text-sm text-gray-400 mb-4 flex items-center gap-2">
            <span>Upload format: {dataset.acceptedFormats.join(', ')}</span>
            <span className="text-muted-foreground">|</span>
            <span>Owner: <span className="text-blue-400 bg-blue-500/10 px-2 py-1 rounded text-xs">{dataset.ownerRole}</span></span>
          </p>
          <div className="overflow-hidden rounded-lg border border-[#1e293b]">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-gray-400 uppercase bg-[#1e293b]">
                <tr>
                  <th className="px-4 py-3 font-medium">Column (CSV Header)</th>
                  <th className="px-4 py-3 font-medium">Required</th>
                  <th className="px-4 py-3 font-medium">Example</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e293b]">
                {dataset.columns.map((col, idx) => (
                  <tr key={idx} className="hover:bg-[#1e293b]/50 transition-colors">
                    <td className="px-4 py-3 font-medium text-white">{col.csvHeader}</td>
                    <td className="px-4 py-3">
                      {col.required ? <span className="text-red-400 font-medium">Yes</span> : <span className="text-gray-500">No</span>}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-blue-300">{col.example}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="p-4 border-t border-[#1e293b] flex justify-end">
          <button onClick={onClose} className="px-4 py-2 rounded-lg bg-slate-800 text-white hover:bg-slate-700 transition-colors text-sm font-medium">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------------
// DATA UPLOADER MAIN COMPONENT
// ----------------------------------------------------------------------------
export function DataUploader() {
  const { lang } = useLang();
  const router = useRouter();
  
  const [userRole, setUserRole] = useState<RoleId | null>(null);
  const [availableDatasets, setAvailableDatasets] = useState<DatasetConfig[]>([]);
  
  const [activeDataset, setActiveDataset] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  
  const [viewingSchema, setViewingSchema] = useState<DatasetConfig | null>(null);

  // Fetch true user role on mount
  useEffect(() => {
    async function loadRole() {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user?.id) return;
      
      const { data } = await supabase.from('profiles').select('role').eq('id', session.user.id).single();
      if (data?.role) {
        setUserRole(data.role as RoleId);
      }
    }
    loadRole();
  }, []);

  // Determine available datasets based on role
  useEffect(() => {
    if (!userRole) return;
    const datasets = Object.values(DATASET_CONFIG).filter(d => d.ownerRole === userRole || userRole === 'system-admin');
    setAvailableDatasets(datasets);
    if (datasets.length > 0 && !activeDataset) {
      setActiveDataset(datasets[0].id);
    }
  }, [userRole, activeDataset]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && activeDataset) {
      setFile(selectedFile);
      setUploadStatus('idle');
      
      try {
        const parsedData = await parseSpreadsheet(selectedFile, activeDataset);
        const result = validateDataset(activeDataset, parsedData);
        setValidationResult(result);
      } catch (err: any) {
        setValidationResult({ valid: false, errors: [err.message], data: [] });
      }
    }
  };

  const handleUpload = async () => {
    if (!activeDataset || !validationResult?.valid) return;
    
    setIsUploading(true);
    setUploadStatus('idle');
    try {
      const res = await processUpload(activeDataset, validationResult.data);
      if (res.success) {
        setUploadStatus('success');
        setFile(null);
        setValidationResult(null);
        router.refresh();
      } else {
        setUploadStatus('error');
        setErrorMessage(res.error || 'Upload failed');
      }
    } catch (err: any) {
      setUploadStatus('error');
      setErrorMessage(err.message || 'Unknown error');
    }
    setIsUploading(false);
  };

  const downloadTemplate = (dataset: DatasetConfig) => {
    const headers = dataset.columns.map(c => c.csvHeader).join(',');
    const blob = new Blob([headers], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${dataset.id}_template.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!userRole) {
    return <div className="p-8 text-center text-muted-foreground flex justify-center items-center"><Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading permissions...</div>;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* LEFT COLUMN: Upload Area */}
      <div className="lg:col-span-2 space-y-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <h2 className="text-2xl font-bold tracking-tight text-white">
            {lang === 'en' ? 'Upload Data' : 'ഡാറ്റ അപ്‌ലോഡ് ചെയ്യുക'}
          </h2>
        </div>

        {availableDatasets.length === 0 ? (
          <div className="bg-card border border-border rounded-xl shadow-lg p-12 flex flex-col items-center justify-center text-center">
            <div className="bg-slate-800 p-4 rounded-full mb-4">
              <UploadCloud className="h-8 w-8 text-slate-400" />
            </div>
            <h3 className="text-xl font-medium text-white mb-2">No datasets assigned for upload</h3>
            <p className="text-sm text-gray-400 max-w-md">
              Your role ({userRole}) does not have authoritative upload permissions for any operational datasets. You can view the live data on your dashboard.
            </p>
          </div>
        ) : (
          <>
            {/* Dataset Selection */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {availableDatasets.map((ds) => (
                <button
                  key={ds.id}
                  onClick={() => { setActiveDataset(ds.id); setFile(null); setValidationResult(null); setUploadStatus('idle'); }}
                  className={`text-left p-4 rounded-xl border transition-all duration-200 ${
                    activeDataset === ds.id 
                      ? 'border-blue-500 bg-blue-500/10 shadow-[0_0_15px_rgba(59,130,246,0.15)] ring-1 ring-blue-500/50' 
                      : 'border-border bg-card hover:bg-muted/50 hover:border-slate-600'
                  }`}
                >
                  <div className="font-semibold text-card-foreground mb-1">{ds.name}</div>
                  <div className="text-xs text-muted-foreground line-clamp-2">{ds.description}</div>
                </button>
              ))}
            </div>

            {/* Upload Box */}
            {activeDataset && (
              <div className="bg-card border border-border rounded-xl shadow-lg overflow-hidden">
                <div className="p-6 border-b border-border">
                  <h3 className="text-lg font-semibold text-card-foreground flex items-center gap-2">
                    <UploadCloud className="w-5 h-5 text-blue-400" />
                    Upload File: {DATASET_CONFIG[activeDataset].name}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">Select a valid CSV or Excel file matching the schema requirements.</p>
                </div>
                
                <div className="p-6">
                  <div className="border-2 border-dashed border-slate-700 rounded-xl p-8 flex flex-col items-center justify-center text-center transition-colors hover:border-blue-500/50 group bg-slate-950/30">
                    <div className="bg-blue-500/10 p-4 rounded-full mb-4 group-hover:scale-110 transition-transform duration-300">
                      <UploadCloud className="h-8 w-8 text-blue-400" />
                    </div>
                    <h3 className="text-lg font-medium text-white mb-2">
                      {lang === 'en' ? 'Drag & Drop' : 'വലിച്ചിടുക'}
                    </h3>
                    <p className="text-sm text-gray-400 mb-6 max-w-sm">
                      {lang === 'en' ? 'Drag and drop your file here, or click to browse' : 'നിങ്ങളുടെ ഫയൽ ഇവിടെ ഡ്രാഗ് ചെയ്യുക, അല്ലെങ്കിൽ ബ്രൗസ് ചെയ്യാൻ ക്ലിക്ക് ചെയ്യുക'}
                    </p>
                    <div className="flex gap-4">
                      <div className="relative overflow-hidden inline-flex items-center justify-center rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 transition-colors border border-slate-700 hover:border-blue-500/50 cursor-pointer shadow-sm group-hover:shadow-blue-500/10 group-hover:shadow-lg">
                        <span className="flex items-center gap-2 pointer-events-none">
                          <FileText className="w-4 h-4" /> {lang === 'en' ? 'Select File' : 'ഫയൽ തിരഞ്ഞെടുക്കുക'}
                        </span>
                        <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept=".csv,.xlsx,.xls" onChange={handleFileChange} />
                      </div>
                    </div>
                  </div>

                  {/* Validation Status */}
                  {validationResult && (
                    <div className="mt-6 space-y-4">
                      <div className={`p-4 rounded-xl border ${validationResult.valid ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
                        <div className="flex items-start gap-3">
                          {validationResult.valid ? (
                            <CheckCircle className="w-5 h-5 text-emerald-400 mt-0.5" />
                          ) : (
                            <AlertCircle className="w-5 h-5 text-red-400 mt-0.5" />
                          )}
                          <div className="flex-1">
                            <h4 className={`font-medium ${validationResult.valid ? 'text-emerald-400' : 'text-red-400'}`}>
                              {validationResult.valid ? 'File ready to upload' : 'Validation Errors Found'}
                            </h4>
                            <p className="text-sm text-gray-300 mt-1">
                              Parsed {validationResult.data?.length || 0} valid rows.
                            </p>
                            {!validationResult.valid && (
                              <div className="mt-3 space-y-2 max-h-48 overflow-y-auto">
                                {validationResult.errors.map((err, i) => (
                                  <p key={i} className="text-xs text-red-300 font-mono bg-red-950/50 p-2 rounded border border-red-900/50">{err}</p>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      {validationResult.valid && (
                        <button 
                          onClick={handleUpload} 
                          disabled={isUploading} 
                          className="w-full py-3 px-4 rounded-xl font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_20px_rgba(37,99,235,0.3)] transition-all flex justify-center items-center disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isUploading ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Uploading to Supabase...</> : 'Confirm & Import Data'}
                        </button>
                      )}
                    </div>
                  )}

                  {/* Server Status */}
                  {uploadStatus === 'success' && (
                    <div className="mt-4 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2">
                      <CheckCircle className="w-5 h-5 text-emerald-400" />
                      <p className="text-emerald-400 font-medium">Upload successful! Dashboard has been updated.</p>
                    </div>
                  )}
                  {uploadStatus === 'error' && (
                    <div className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start gap-3 animate-in fade-in slide-in-from-bottom-2">
                      <AlertCircle className="w-5 h-5 text-red-400 mt-0.5" />
                      <div>
                        <h4 className="text-red-400 font-medium">Upload failed</h4>
                        <p className="text-red-300 text-sm mt-1">{errorMessage}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* RIGHT COLUMN: Accepted Data Types */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold tracking-tight text-white border-b border-border pb-2">Accepted Data Types</h2>
        
        <div className="space-y-4">
          {availableDatasets.map((ds) => (
            <div key={ds.id} className="bg-card border border-border rounded-xl overflow-hidden shadow-sm hover:border-slate-600 transition-colors">
              <div className="p-4 border-b border-border/50 bg-muted/20">
                <h3 className="font-semibold text-card-foreground">{ds.name}</h3>
                <p className="text-xs text-muted-foreground mt-1">{ds.acceptedFormats.join(' / ')}</p>
              </div>
              <div className="p-4 space-y-4">
                <div>
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Required Columns</span>
                  <p className="text-sm text-card-foreground mt-1 font-mono text-[11px] leading-relaxed">
                    {ds.columns.filter(c => c.required).map(c => c.csvHeader).join(', ')}
                  </p>
                </div>
                
                <div className="flex gap-2 pt-2">
                  <button 
                    onClick={() => setViewingSchema(ds)} 
                    className="flex-1 py-1.5 px-3 bg-slate-800 text-white hover:bg-slate-700 rounded-md text-xs font-medium transition-colors"
                  >
                    View Schema
                  </button>
                  <button 
                    onClick={() => downloadTemplate(ds)} 
                    className="flex-1 py-1.5 px-3 bg-transparent border border-slate-700 text-gray-300 hover:bg-slate-800 hover:text-white rounded-md text-xs font-medium transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-3 h-3" /> Template
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {viewingSchema && (
        <SchemaModal dataset={viewingSchema} onClose={() => setViewingSchema(null)} />
      )}
    </div>
  );
}
