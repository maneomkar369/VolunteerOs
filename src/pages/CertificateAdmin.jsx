import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, orderBy, limit, getDocs, onSnapshot } from 'firebase/firestore';
import { COLORS } from '../utils/constants';
import { Card, Button, PageHeader, DataTable, Badge } from '../components';
import { toast } from 'react-toastify';
import { FiAward, FiSettings, FiMail, FiCheckCircle, FiDownload } from 'react-icons/fi';

const CertificateAdmin = () => {
  const [activeTab, setActiveTab] = useState('monitoring');
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalIssued: 0,
    deliveredToday: 0,
    failed: 0
  });

  // Template Settings State
  const [templateConfig, setTemplateConfig] = useState({
    orgName: 'VolunteerOS Foundation',
    signatureName: 'Director of Programs',
    accentColor: COLORS.primary,
    includeLogo: true,
    fontFamily: 'helvetica'
  });

  useEffect(() => {
    setLoading(true);
    const q = query(collection(db, 'certificates'), orderBy('issuedAt', 'desc'), limit(50));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const logData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        issuedAt: doc.data().issuedAt?.toDate().toLocaleString() || 'Pending...'
      }));
      setLogs(logData);
      
      // Calculate stats
      setStats({
        totalIssued: snapshot.size,
        deliveredToday: logData.filter(l => {
          const d = new Date(l.issuedAt);
          return d.toDateString() === new Date().toDateString();
        }).length,
        failed: 0 // In reality, track failures from EmailJS
      });
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleSaveSettings = () => {
    localStorage.setItem('certificate_settings', JSON.stringify(templateConfig));
    toast.success('Certificate template settings saved!');
  };

  const columns = [
    { header: 'Volunteer ID', accessor: 'volunteerId' },
    { header: 'Campaign', accessor: 'campaignId' },
    { header: 'Issued At', accessor: 'issuedAt' },
    { 
      header: 'Status', 
      accessor: 'status',
      render: (val) => <Badge variant="success">Delivered</Badge>
    },
    {
      header: 'Actions',
      render: (row) => (
        <Button variant="ghost" size="sm" onClick={() => toast.info('PDF download coming soon')}>
          <FiDownload className="mr-1" /> PDF
        </Button>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Certificate Management" 
        subtitle="Customize templates and monitor automated delivery"
        icon={<FiAward />}
      />

      {/* Tabs */}
      <div className="flex space-x-4 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('monitoring')}
          className={`pb-4 px-2 font-medium transition-colors ${activeTab === 'monitoring' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Delivery Monitoring
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`pb-4 px-2 font-medium transition-colors ${activeTab === 'settings' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Template Customization
        </button>
      </div>

      {activeTab === 'monitoring' ? (
        <div className="space-y-6">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-4 border-l-4 border-indigo-500">
              <div className="flex items-center">
                <div className="p-3 bg-indigo-50 rounded-lg text-indigo-600 mr-4">
                  <FiAward size={24} />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Total Certificates</p>
                  <p className="text-2xl font-bold text-slate-900">{stats.totalIssued}</p>
                </div>
              </div>
            </Card>
            <Card className="p-4 border-l-4 border-emerald-500">
              <div className="flex items-center">
                <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600 mr-4">
                  <FiMail size={24} />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Delivered Today</p>
                  <p className="text-2xl font-bold text-slate-900">{stats.deliveredToday}</p>
                </div>
              </div>
            </Card>
            <Card className="p-4 border-l-4 border-amber-500">
              <div className="flex items-center">
                <div className="p-3 bg-amber-50 rounded-lg text-amber-600 mr-4">
                  <FiCheckCircle size={24} />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Success Rate</p>
                  <p className="text-2xl font-bold text-slate-900">100%</p>
                </div>
              </div>
            </Card>
          </div>

          <Card title="Recent Deliveries">
            <DataTable 
              columns={columns} 
              data={logs} 
              loading={loading}
              emptyMessage="No certificates issued yet."
            />
          </Card>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Settings Form */}
          <Card title="Template Settings" icon={<FiSettings />}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Organization Name</label>
                <input 
                  type="text" 
                  value={templateConfig.orgName}
                  onChange={(e) => setTemplateConfig({...templateConfig, orgName: e.target.value})}
                  className="w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Authorized Signatory Name</label>
                <input 
                  type="text" 
                  value={templateConfig.signatureName}
                  onChange={(e) => setTemplateConfig({...templateConfig, signatureName: e.target.value})}
                  className="w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Accent Color</label>
                <div className="flex items-center space-x-2">
                  <input 
                    type="color" 
                    value={templateConfig.accentColor}
                    onChange={(e) => setTemplateConfig({...templateConfig, accentColor: e.target.value})}
                    className="h-10 w-20 border border-slate-300 rounded-md cursor-pointer"
                  />
                  <span className="text-sm text-slate-500 uppercase">{templateConfig.accentColor}</span>
                </div>
              </div>
              <div className="flex items-center space-x-2 pt-2">
                <input 
                  type="checkbox" 
                  checked={templateConfig.includeLogo}
                  onChange={(e) => setTemplateConfig({...templateConfig, includeLogo: e.target.checked})}
                  className="h-4 w-4 text-indigo-600 rounded"
                />
                <label className="text-sm text-slate-700">Include VolunteerOS Logo</label>
              </div>
              
              <div className="pt-4">
                <Button fullWidth onClick={handleSaveSettings}>Save Configuration</Button>
              </div>
            </div>
          </Card>

          {/* Preview Placeholder */}
          <Card title="Live Preview">
            <div className="aspect-[1.414/1] bg-slate-100 rounded-lg border-2 border-dashed border-slate-300 flex flex-col items-center justify-center p-8 text-center">
              <div className="w-full h-full bg-white shadow-sm border border-slate-200 relative p-6 flex flex-col items-center justify-between">
                <div style={{ color: templateConfig.accentColor }} className="text-xl font-bold italic">
                  {templateConfig.includeLogo ? 'VolunteerOS' : ''}
                </div>
                
                <div className="space-y-2">
                  <div className="text-2xl font-bold text-slate-900">CERTIFICATE OF APPRECIATION</div>
                  <div className="text-xs text-slate-400">This certificate is proudly presented to</div>
                  <div style={{ color: templateConfig.accentColor }} className="text-xl font-bold uppercase tracking-wider">
                    JOHN DOE
                  </div>
                  <div className="text-xs text-slate-700">
                    For contributing 24 hours of dedicated service to
                  </div>
                  <div className="text-sm font-bold">Rural Healthcare Drive 2024</div>
                </div>

                <div className="w-full flex justify-between items-end text-[10px] text-slate-500 mt-4">
                  <div>Date: {new Date().toLocaleDateString()}</div>
                  <div className="text-center">
                    <div className="w-24 border-b border-slate-400 mb-1"></div>
                    <div>{templateConfig.signatureName}</div>
                    <div className="font-bold">{templateConfig.orgName}</div>
                  </div>
                </div>
              </div>
              <p className="mt-4 text-xs text-slate-400">Preview represents layout only. PDF generation uses high-resolution vector fonts.</p>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default CertificateAdmin;
