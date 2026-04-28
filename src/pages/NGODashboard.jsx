/**
 * NGO Dashboard - Main Overview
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
  Skeleton
} from '../components';
import HeatmapSection from '../components/HeatmapSection';
import { COLORS } from '../utils/constants';
import { 
  FaPlus, 
  FaBullhorn, 
  FaUsers, 
  FaCheckCircle, 
  FaClock,
  FaExternalLinkAlt
} from 'react-icons/fa';
import { toast } from 'react-toastify';

const NGODashboard = () => {
  const { userData } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [userData?.uid]);

  const loadDashboardData = async () => {
    try {
      if (userData?.uid) {
        const allCampaigns = await getCampaigns();
        // In a real app, we'd filter by NGO ID: .filter(c => c.ngoId === userData.uid)
        setCampaigns(allCampaigns);
        
        const campaignStats = {
          totalCampaigns: allCampaigns.length,
          activeCampaigns: allCampaigns.filter(c => c.status === 'active' || c.status === 'ongoing').length,
          totalVolunteers: allCampaigns.reduce((sum, c) => sum + (c.volunteerCount || 0), 0),
          completedCampaigns: allCampaigns.filter(c => c.status === 'completed').length,
        };
        setStats(campaignStats);
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const metrics = [
    {
      label: 'Active Campaigns',
      value: stats?.activeCampaigns || 0,
      icon: <FaBullhorn />,
      trend: { type: 'up', value: 12 },
      bgColor: '#F59E0B',
      iconColor: '#F59E0B'
    },
    {
      label: 'Total Volunteers',
      value: stats?.totalVolunteers || 0,
      icon: <FaUsers />,
      trend: { type: 'up', value: 8 },
      bgColor: '#3B82F6',
      iconColor: '#3B82F6'
    },
    {
      label: 'Completed',
      value: stats?.completedCampaigns || 0,
      icon: <FaCheckCircle />,
      bgColor: '#10B981',
      iconColor: '#10B981'
    },
    {
      label: 'Total Reach',
      value: stats?.totalCampaigns || 0,
      icon: <FaClock />,
      bgColor: '#8B5CF6',
      iconColor: '#8B5CF6'
    }
  ];

  const columns = [
    { 
      key: 'title', 
      label: 'Campaign Name', 
      sortable: true,
      render: (val, row) => (
        <div className="flex flex-col gap-1">
          <span className="text-text-dark font-bold tracking-tight">{val}</span>
          <span className="text-text-light text-xs font-medium">{row.location}</span>
        </div>
      )
    },
    { 
      key: 'campaignType', 
      label: 'Type', 
      sortable: true,
      render: (val) => (
        <Badge label={val} variant="outline" className="capitalize font-bold text-[10px]" />
      )
    },
    { 
      key: 'status', 
      label: 'Status', 
      sortable: true,
      render: (val) => {
        const isActive = val === 'active' || val === 'ongoing';
        const isCompleted = val === 'completed';
        return (
          <Badge 
            label={val}
            variant={isActive ? 'solid' : isCompleted ? 'light' : 'outline'}
            color={isActive ? COLORS.primary : isCompleted ? COLORS.success : COLORS.textLight}
            className="font-bold text-[10px]"
          />
        );
      }
    },
    { 
      key: 'volunteerCount', 
      label: 'Volunteers', 
      render: (val) => (
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2.5">
            {[1, 2, 3].map(i => (
              <div 
                key={i} 
                className="w-7 h-7 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[10px] font-bold text-text-light"
              >
                {i}
              </div>
            ))}
          </div>
          <span className="text-text-dark text-xs font-bold">+{val || 0}</span>
        </div>
      )
    },
    {
      key: 'actions',
      label: '',
      render: (_, row) => (
        <button 
          onClick={() => navigate(`/campaigns/${row.id}`)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/5 text-primary text-xs font-bold hover:bg-primary hover:text-white transition-all duration-300"
        >
          Manage <FaExternalLinkAlt size={10} />
        </button>
      )
    }
  ];

  const handleCreateCampaign = () => {
    navigate('/campaigns/create');
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <PageHeader 
        title={`Welcome back, ${userData?.name || 'NGO'}`} 
        subtitle="Here's what's happening with your campaigns today."
        actions={[
          {
            label: 'Create Campaign',
            icon: <FaPlus />,
            variant: 'primary',
            onClick: handleCreateCampaign
          }
        ]}
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-white p-8 rounded-[24px] shadow-premium border border-slate-50">
              <Skeleton circle width="48px" height="48px" className="mb-6" />
              <Skeleton width="60%" height="28px" className="mb-2" />
              <Skeleton width="40%" height="18px" />
            </div>
          ))}
        </div>
      ) : (
        <MetricsGrid metrics={metrics} />
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
        <div className="xl:col-span-2 space-y-10">
          {loading ? (
            <div className="bg-white p-10 rounded-[24px] shadow-premium border border-slate-50 space-y-6">
              <Skeleton width="30%" height="32px" className="mb-8" />
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="flex justify-between items-center py-5 border-b border-slate-50 last:border-0">
                  <div className="flex gap-8 w-full">
                    <Skeleton width="40%" height="20px" />
                    <Skeleton width="20%" height="20px" />
                    <Skeleton width="20%" height="20px" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <DataTable 
              title="Campaign Overview" 
              subtitle="Monitor and manage your active social initiatives"
              columns={columns} 
              data={campaigns} 
              emptyMessage="No campaigns found. Create your first campaign to get started!"
            />
          )}
          
          <HeatmapSection />
        </div>

        <div className="space-y-10">
          <Card 
            title="Quick Actions" 
            subtitle="Frequently used tools"
            className="sticky top-24"
          >
            <div className="grid grid-cols-1 gap-4">
              {[
                { label: 'New Campaign', icon: <FaPlus />, color: 'bg-primary/10 text-primary', path: '/campaigns/create' },
                { label: 'Volunteer List', icon: <FaUsers />, color: 'bg-accent/10 text-accent', path: '/volunteers' },
                { label: 'Reports', icon: <FaBullhorn />, color: 'bg-warning/10 text-warning', path: '/analytics' },
              ].map((action, i) => (
                <button
                  key={i}
                  onClick={() => navigate(action.path)}
                  className="flex items-center gap-4 p-4 rounded-2xl border border-slate-50 hover:border-primary/20 hover:bg-slate-50/50 transition-all duration-300 group"
                >
                  <div className={`p-3 rounded-xl ${action.color} group-hover:scale-110 transition-transform duration-300`}>
                    {React.cloneElement(action.icon, { size: 18 })}
                  </div>
                  <span className="font-bold text-text-dark text-sm">{action.label}</span>
                </button>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default NGODashboard;
