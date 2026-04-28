import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  getCampaignById, 
  updateCampaign, 
  completeCampaign 
} from '../services/campaignService';
import { 
  createApplication, 
  getCampaignApplications 
} from '../services/applicationService';
import { getUserById } from '../services/userService';
import { 
  Spinner, 
  PageHeader, 
  Card, 
  Button, 
  Badge, 
  QRGenerator,
  DataTable,
  Skeleton
} from '../components';
import { COLORS } from '../utils/constants';
import { 
  FaCalendarAlt, 
  FaMapMarkerAlt, 
  FaUsers, 
  FaTools, 
  FaArrowLeft, 
  FaCheckCircle,
  FaQrcode,
  FaShareAlt,
  FaClock,
  FaHandHoldingHeart
} from 'react-icons/fa';
import { toast } from 'react-toastify';

const CampaignDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser, userData } = useAuth();
  const [campaign, setCampaign] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [showQR, setShowQR] = useState(false);

  useEffect(() => {
    loadCampaignData();
  }, [id]);

  const loadCampaignData = async () => {
    try {
      const data = await getCampaignById(id);
      setCampaign(data);
      
      if (userData?.role === 'ngo') {
        const apps = await getCampaignApplications(id);
        // Fetch volunteer details for each application
        const appsWithDetails = await Promise.all(apps.map(async (app) => {
          const volunteer = await getUserById(app.volunteerId);
          return {
            ...app,
            volunteerName: volunteer?.name || 'Unknown',
            volunteerEmail: volunteer?.email || '',
            volunteerAvatar: volunteer?.photoURL || null
          };
        }));
        setApplications(appsWithDetails);
      }
    } catch (error) {
      console.error('Error loading campaign:', error);
      toast.error('Failed to load campaign details');
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    setJoining(true);
    try {
      await createApplication(currentUser.uid, id);
      toast.success('Successfully applied to campaign!');
      loadCampaignData();
    } catch (error) {
      toast.error('Failed to join campaign');
    } finally {
      setJoining(false);
    }
  };

  const handleComplete = async () => {
    if (!window.confirm('Are you sure you want to complete this campaign? This will send thank-you certificates to all volunteers.')) return;
    
    setLoading(true);
    try {
      const volunteerData = applications
        .filter(app => app.status === 'approved' || app.checkedIn)
        .map(app => ({
          id: app.volunteerId,
          name: app.volunteerName || 'Volunteer',
          email: app.volunteerEmail,
          hoursContributed: app.hoursContributed || 0,
          campaignTitle: campaign.title
        }));

      await completeCampaign(id, volunteerData);
      toast.success('Campaign completed and certificates sent!');
      loadCampaignData();
    } catch (error) {
      toast.error('Failed to complete campaign');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="space-y-10">
      <div className="flex items-center gap-4">
        <Skeleton width="40px" height="40px" radius="12px" />
        <div className="flex-1">
          <Skeleton width="40%" height="32px" className="mb-2" />
          <Skeleton width="20%" height="18px" />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-10">
          <Skeleton height="400px" radius="24px" />
          <Skeleton height="200px" radius="24px" />
        </div>
        <div className="space-y-10">
          <Skeleton height="300px" radius="24px" />
          <Skeleton height="200px" radius="24px" />
        </div>
      </div>
    </div>
  );

  if (!campaign) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
      <div className="p-6 rounded-full bg-slate-50 text-slate-300">
        <FaHandHoldingHeart size={48} />
      </div>
      <h2 className="text-2xl font-bold text-text-dark">Campaign not found</h2>
      <p className="text-text-light">The campaign you're looking for might have been removed or is unavailable.</p>
      <Button variant="primary" onClick={() => navigate(-1)}>Go Back</Button>
    </div>
  );

  const isNGO = userData?.role === 'ngo';
  const hasJoined = applications.some(app => app.volunteerId === currentUser.uid);

  const volunteerColumns = [
    {
      key: 'volunteerName',
      label: 'Volunteer',
      render: (val, row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs overflow-hidden">
            {row.volunteerAvatar ? (
              <img src={row.volunteerAvatar} alt={val} className="w-full h-full object-cover" />
            ) : (
              val.charAt(0)
            )}
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-text-dark text-sm">{val}</span>
            <span className="text-[10px] text-text-light">{row.volunteerEmail}</span>
          </div>
        </div>
      )
    },
    {
      key: 'status',
      label: 'Status',
      render: (val) => (
        <Badge 
          label={val} 
          type={val === 'approved' ? 'success' : val === 'pending' ? 'warning' : 'info'}
          variant="light"
          className="uppercase tracking-widest text-[9px]"
        />
      )
    },
    {
      key: 'checkedIn',
      label: 'Attendance',
      render: (val) => (
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${val ? 'bg-success' : 'bg-slate-200'}`} />
          <span className="text-xs font-medium text-text-light">{val ? 'Checked In' : 'Not Present'}</span>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      {/* Header & Breadcrumb */}
      <div className="flex flex-col gap-6">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-text-light hover:text-primary transition-colors font-bold text-xs uppercase tracking-widest group w-fit"
        >
          <div className="p-2 rounded-lg bg-white border border-slate-100 group-hover:border-primary/20 group-hover:bg-primary/5 transition-all">
            <FaArrowLeft size={12} />
          </div>
          Back to Dashboard
        </button>

        <PageHeader 
          title={campaign.title} 
          subtitle={
            <div className="flex items-center gap-3 mt-1">
              <Badge label={campaign.type} variant="outline" type="primary" className="uppercase tracking-widest text-[10px]" />
              <div className="w-1 h-1 rounded-full bg-slate-300" />
              <span className="text-text-light text-sm font-medium">{campaign.district}</span>
            </div>
          }
          actions={
            isNGO && campaign.status !== 'completed' ? [
              {
                label: 'Complete Campaign',
                icon: <FaCheckCircle />,
                variant: 'primary',
                onClick: handleComplete
              }
            ] : !isNGO && !hasJoined && campaign.status === 'upcoming' ? [
              {
                label: 'Join Campaign',
                icon: <FaPlus />,
                variant: 'primary',
                onClick: handleJoin,
                loading: joining
              }
            ] : !isNGO && hasJoined ? [
              {
                label: 'Share Campaign',
                icon: <FaShareAlt />,
                variant: 'outline',
                onClick: () => {
                  navigator.clipboard.writeText(window.location.href);
                  toast.info('Link copied to clipboard!');
                }
              }
            ] : []
          }
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-10">
          {/* Hero / Placeholder */}
          <div className="relative h-64 md:h-80 rounded-[32px] overflow-hidden bg-slate-900 group shadow-premium">
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />
            <img 
              src={`https://images.unsplash.com/photo-1559027615-cd9d732ff94a?q=80&w=2074&auto=format&fit=crop`} 
              alt="Campaign" 
              className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute bottom-8 left-8 z-20">
              <div className="flex items-center gap-4 mb-3">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-[10px] font-bold uppercase tracking-widest">
                  <FaClock className="text-accent" /> {campaign.status}
                </div>
              </div>
              <h1 className="text-3xl font-bold text-white tracking-tight">{campaign.title}</h1>
            </div>
          </div>

          <Card 
            title="About the Initiative" 
            subtitle="Understand the goal and requirements"
          >
            <div className="space-y-8">
              <div className="prose prose-slate max-w-none">
                <p className="text-text-light leading-relaxed text-lg font-medium">
                  {campaign.description}
                </p>
              </div>
              
              {campaign.objectives && (
                <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100">
                  <h4 className="font-bold text-text-dark mb-4 flex items-center gap-2">
                    <div className="w-1.5 h-6 rounded-full bg-primary" />
                    Key Objectives
                  </h4>
                  <p className="text-text-light text-sm leading-relaxed font-medium">
                    {campaign.objectives}
                  </p>
                </div>
              )}
            </div>
          </Card>

          {isNGO && (
            <div className="space-y-10">
              <DataTable 
                title="Volunteer Management" 
                subtitle="Track and manage participant applications"
                columns={volunteerColumns}
                data={applications}
                emptyMessage="No applications yet. Share your campaign to attract volunteers!"
              />

              <Card 
                title="Attendance & Check-in" 
                subtitle="Manage on-site volunteer verification"
              >
                <div className="flex flex-col md:flex-row items-center gap-10">
                  <div className="flex-1 space-y-4 text-center md:text-left">
                    <h4 className="font-bold text-text-dark text-lg">
                      Digital Check-in System
                    </h4>
                    <p className="text-text-light text-sm font-medium leading-relaxed">
                      Volunteers can scan this QR code using their dashboard to automatically log their attendance and contribution hours.
                    </p>
                    <Button 
                      variant={showQR ? 'outline' : 'primary'} 
                      onClick={() => setShowQR(!showQR)}
                      className="flex items-center gap-2 mx-auto md:mx-0"
                    >
                      <FaQrcode /> {showQR ? 'Hide Check-in QR' : 'Show Check-in QR'}
                    </Button>
                  </div>
                  
                  {showQR && (
                    <div className="p-6 rounded-[24px] bg-white border border-slate-100 shadow-premium animate-in zoom-in-95 duration-300">
                      <QRGenerator campaignId={id} campaignTitle={campaign.title} />
                    </div>
                  )}
                </div>
              </Card>
            </div>
          )}
        </div>

        {/* Sidebar Info */}
        <div className="space-y-10">
          <Card title="Event Details" subtitle="Location and timing info">
            <div className="space-y-8">
              {[
                { 
                  icon: <FaCalendarAlt />, 
                  label: 'Date & Time', 
                  value: `${new Date(campaign.startDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`,
                  subValue: campaign.endDate ? `Ends: ${new Date(campaign.endDate).toLocaleDateString()}` : 'One-day event',
                  color: 'text-primary',
                  bg: 'bg-primary/10'
                },
                { 
                  icon: <FaMapMarkerAlt />, 
                  label: 'Location', 
                  value: campaign.address || campaign.district,
                  subValue: campaign.district,
                  color: 'text-accent',
                  bg: 'bg-accent/10'
                },
                { 
                  icon: <FaUsers />, 
                  label: 'Capacity', 
                  value: `${campaign.volunteerCount || 0} / ${campaign.volunteersNeeded || '∞'}`,
                  subValue: 'Volunteers joined',
                  color: 'text-warning',
                  bg: 'bg-warning/10'
                }
              ].map((item, idx) => (
                <div key={idx} className="flex items-start gap-4">
                  <div className={`p-3 rounded-2xl ${item.bg} ${item.color}`}>
                    {React.cloneElement(item.icon, { size: 18 })}
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-widest text-text-light mb-1">{item.label}</div>
                    <div className="font-bold text-text-dark">{item.value}</div>
                    <div className="text-xs text-text-light font-medium">{item.subValue}</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Skills Required" subtitle="Expertise we're looking for">
            <div className="flex flex-wrap gap-3">
              {campaign.requiredSkills?.length > 0 ? (
                campaign.requiredSkills.map((skill, idx) => (
                  <Badge 
                    key={idx} 
                    label={skill} 
                    type="primary" 
                    variant="light" 
                    className="px-4 py-2 rounded-xl text-[10px] uppercase tracking-widest" 
                  />
                ))
              ) : (
                <div className="flex flex-col items-center py-6 w-full text-center space-y-2">
                  <div className="p-3 rounded-full bg-slate-50 text-slate-300">
                    <FaTools size={24} />
                  </div>
                  <p className="text-sm text-text-light font-medium italic">Open to all skill levels</p>
                </div>
              )}
            </div>
          </Card>

          {!isNGO && (
            <Card title="Organizer Info" className="bg-primary text-white border-0 overflow-hidden relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16" />
              <div className="relative z-10 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center font-bold text-xl border border-white/20">
                    {campaign.ngoName?.charAt(0) || 'N'}
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-widest opacity-60">Organized by</div>
                    <div className="font-bold text-lg leading-tight">{campaign.ngoName || 'Verified NGO'}</div>
                  </div>
                </div>
                <p className="text-sm text-white/70 font-medium leading-relaxed">
                  Join this initiative and help us create a positive impact in our community.
                </p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default CampaignDetails;

