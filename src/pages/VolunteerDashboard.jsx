/**
 * Volunteer Dashboard - Main Overview
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getCampaigns } from '../services/campaignService';
import { 
  Spinner, 
  PageHeader, 
  MetricsGrid, 
  DataTable, 
  Badge,
  QRScanner,
  Card,
  Skeleton
} from '../components';
import { 
  FaSearch, 
  FaHistory, 
  FaHeart, 
  FaTools, 
  FaExternalLinkAlt,
  FaMapMarkerAlt,
  FaQrcode,
  FaArrowRight,
  FaFire,
  FaStar,
  FaCalendarCheck
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { COLORS } from '../utils/constants';
import { checkInVolunteer } from '../services/applicationService';

const VolunteerDashboard = () => {
  const { userData, currentUser } = useAuth();
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showScanner, setShowScanner] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, [userData?.uid]);

  const loadDashboardData = async () => {
    try {
      const allCampaigns = await getCampaigns();
      // Filter for active/ongoing campaigns
      const activeCampaigns = allCampaigns.filter(c => c.status === 'ongoing' || c.status === 'active' || c.status === 'upcoming');
      setCampaigns(activeCampaigns);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleScanSuccess = async (decodedText) => {
    try {
      const data = JSON.parse(decodedText);
      if (data.type === 'volunteer-checkin' && data.campaignId) {
        setShowScanner(false);
        setLoading(true);
        await checkInVolunteer(currentUser.uid, data.campaignId);
        toast.success('Successfully checked in! Hours logged.');
        await loadDashboardData();
      }
    } catch (error) {
      console.error('QR Scan Error:', error);
      toast.error('Invalid QR code');
    } finally {
      setLoading(false);
    }
  };

  const metrics = [
    {
      label: 'Contributions',
      value: userData?.stats?.campaignsJoined || 0,
      icon: <FaCalendarCheck />,
      trend: { type: 'up', value: 5 },
      bgColor: '#1A3A8F',
      iconColor: '#1A3A8F'
    },
    {
      label: 'Hours Logged',
      value: userData?.stats?.hoursContributed || 0,
      icon: <FaHeart />,
      trend: { type: 'up', value: 12 },
      bgColor: '#00C853',
      iconColor: '#00C853'
    },
    {
      label: 'Impact Score',
      value: userData?.stats?.impactCreated || 0,
      icon: <FaFire />,
      bgColor: '#FFAB00',
      iconColor: '#FFAB00'
    },
    {
      label: 'Skills Earned',
      value: userData?.skills?.length || 0,
      icon: <FaStar />,
      bgColor: '#7C4DFF',
      iconColor: '#7C4DFF'
    }
  ];

  const columns = [
    { 
      key: 'title', 
      label: 'Opportunity', 
      sortable: true,
      render: (val, row) => (
        <div className="flex flex-col gap-1">
          <span className="text-text-dark font-bold tracking-tight">{val}</span>
          <div className="flex items-center gap-2 text-[10px] text-text-light font-medium">
            <FaMapMarkerAlt size={10} className="text-accent" />
            {row.location || row.district}
          </div>
        </div>
      )
    },
    { 
      key: 'campaignType', 
      label: 'Category', 
      sortable: true,
      render: (val) => (
        <Badge label={val} variant="light" type="primary" className="capitalize text-[10px] tracking-widest" />
      )
    },
    { 
      key: 'status', 
      label: 'Status', 
      sortable: true,
      render: (val) => (
        <Badge 
          label={val} 
          variant="outline" 
          type={val === 'active' || val === 'ongoing' ? 'success' : 'info'} 
          className="capitalize text-[9px] font-bold" 
        />
      )
    },
    {
      key: 'actions',
      label: '',
      render: (_, row) => (
        <button 
          onClick={() => navigate(`/campaigns/${row.id}`)}
          className="p-2 rounded-xl bg-slate-50 text-text-light hover:bg-primary hover:text-white transition-all duration-300 group"
        >
          <FaArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
        </button>
      )
    }
  ];

  if (loading) return (
    <div className="space-y-10">
      <div className="flex justify-between items-center">
        <div>
          <Skeleton width="200px" height="32px" className="mb-2" />
          <Skeleton width="300px" height="18px" />
        </div>
        <div className="flex gap-4">
          <Skeleton width="120px" height="48px" radius="16px" />
          <Skeleton width="120px" height="48px" radius="16px" />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="bg-white p-8 rounded-[24px] shadow-premium border border-slate-50">
            <Skeleton circle width="48px" height="48px" className="mb-6" />
            <Skeleton width="60%" height="28px" className="mb-2" />
            <Skeleton width="40%" height="18px" />
          </div>
        ))}
      </div>
      <Skeleton height="400px" radius="32px" />
    </div>
  );

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <PageHeader 
        title={`Welcome back, ${userData?.name?.split(' ')[0] || 'Volunteer'}! 👋`}
        subtitle={userData?.district ? `Showing impact opportunities in ${userData.district}` : "Ready to make an impact today?"}
        actions={[
          {
            label: 'Check-in QR',
            icon: <FaQrcode />,
            variant: 'outline',
            onClick: () => setShowScanner(true)
          },
          {
            label: 'Find Campaigns',
            icon: <FaSearch />,
            variant: 'primary',
            onClick: () => navigate('/impact-map')
          }
        ]}
      />

      {showScanner && (
        <QRScanner 
          onScanSuccess={handleScanSuccess}
          onScanError={(err) => console.log(err)}
          onClose={() => setShowScanner(false)}
        />
      )}

      <MetricsGrid metrics={metrics} />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
        <div className="xl:col-span-2">
          <DataTable 
            title="Recommended for You"
            subtitle="Based on your location and skills"
            columns={columns}
            data={campaigns}
            itemsPerPage={5}
            emptyMessage="No opportunities found in your area yet. Check back soon!"
          />
        </div>

        <div className="space-y-10">
          <Card 
            title="My Progress" 
            subtitle="Weekly activity tracking"
            className="h-full"
          >
            <div className="space-y-8">
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-end">
                  <span className="text-xs font-bold text-text-light uppercase tracking-widest">Weekly Goal</span>
                  <span className="text-sm font-bold text-primary">8 / 10 Hours</span>
                </div>
                <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: '80%' }} />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-50 space-y-4">
                <h4 className="text-[10px] font-bold text-text-light uppercase tracking-widest">Recent Achievements</h4>
                <div className="flex items-center gap-4 p-4 rounded-2xl bg-accent/5 border border-accent/10">
                  <div className="p-2.5 rounded-xl bg-accent text-white shadow-lg shadow-accent/20">
                    <FaStar size={16} />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-text-dark">Quick Responder</div>
                    <div className="text-[10px] text-accent font-bold uppercase tracking-widest">Badge Earned</div>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => navigate('/profile')}
                className="w-full py-4 rounded-2xl border border-slate-100 text-text-light font-bold text-xs uppercase tracking-widest hover:bg-slate-50 hover:text-primary transition-all duration-300 flex items-center justify-center gap-2 group"
              >
                View Full Profile
                <FaArrowRight size={10} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default VolunteerDashboard;

