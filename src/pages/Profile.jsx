import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { PageHeader, Card, Button, Input, Badge, Skeleton } from '../components';
import { COLORS } from '../utils/constants';
import { updateUserProfile } from '../services/userService';
import { toast } from 'react-toastify';
import { 
  FaUser, 
  FaEnvelope, 
  FaMapMarkerAlt, 
  FaPhone, 
  FaGlobe, 
  FaBuilding, 
  FaTag, 
  FaClock, 
  FaTools,
  FaQuoteLeft,
  FaEdit,
  FaTimes,
  FaCheck,
  FaAward,
  FaStar,
  FaGem,
  FaMedal,
  FaTrophy,
  FaCrown,
  FaPlus,
  FaTrashAlt,
  FaCamera,
  FaCalendarAlt,
  FaHeart
} from 'react-icons/fa';

const Profile = () => {
  const { userData, currentUser, refreshUserData } = useAuth();
  const isNGO = userData?.role === 'ngo';
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [formData, setFormData] = useState({});
  const [newSkill, setNewSkill] = useState('');

  const ACHIEVEMENT_LEVELS = [
    { name: 'Rookie', min: 0, icon: FaStar, color: '#94a3b8' },
    { name: 'Bronze', min: 10, icon: FaMedal, color: '#b45309' },
    { name: 'Iron', min: 50, icon: FaTools, color: '#475569' },
    { name: 'Silver', min: 100, icon: FaMedal, color: '#64748b' },
    { name: 'Gold', min: 250, icon: FaAward, color: '#d97706' },
    { name: 'Diamond', min: 500, icon: FaGem, color: '#0ea5e9' },
    { name: 'Master', min: 1000, icon: FaTrophy, color: '#8b5cf6' },
    { name: 'Elite', min: 2500, icon: FaCrown, color: '#f59e0b' }
  ];

  const getAchievement = (hours = 0) => {
    return [...ACHIEVEMENT_LEVELS].reverse().find(level => hours >= level.min) || ACHIEVEMENT_LEVELS[0];
  };

  useEffect(() => {
    if (userData) {
      setFormData({
        name: userData.name || '',
        email: userData.email || '',
        phone: userData.phone || '',
        district: userData.district || '',
        website: userData.website || '',
        address: userData.address || '',
        description: userData.description || userData.bio || '',
        skills: userData.skills || [],
        focusAreas: userData.focusAreas || [],
        availabilityDays: userData.availabilityDays || [],
        availabilityHours: userData.availabilityHours || []
      });
    }
  }, [userData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleArrayAdd = (field, value) => {
    if (!value.trim()) return;
    if (formData[field]?.includes(value.trim())) {
      toast.info('Item already exists');
      return;
    }
    setFormData(prev => ({
      ...prev,
      [field]: [...(prev[field] || []), value.trim()]
    }));
  };

  const handleArrayRemove = (field, index) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  const toggleDay = (day) => {
    setFormData(prev => {
      const currentDays = prev.availabilityDays || [];
      const newDays = currentDays.includes(day)
        ? currentDays.filter(d => d !== day)
        : [...currentDays, day];
      return { ...prev, availabilityDays: newDays };
    });
  };

  const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      await updateUserProfile(currentUser.uid, formData);
      await refreshUserData();
      toast.success('Profile updated successfully');
      setIsEditing(false);
    } catch (error) {
      toast.error('Failed to update profile');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (!userData && !fetching) {
    return (
      <div className="space-y-10">
        <div className="flex justify-between items-center">
          <Skeleton width="300px" height="40px" />
          <Skeleton width="120px" height="48px" radius="16px" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-1 space-y-10">
            <Skeleton height="400px" radius="32px" />
            <Skeleton height="300px" radius="32px" />
          </div>
          <div className="lg:col-span-2 space-y-10">
            <Skeleton height="200px" radius="32px" />
            <Skeleton height="500px" radius="32px" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <PageHeader 
          title="Profile & Settings" 
          subtitle="Manage your public identity and volunteer presence."
        />
        <div className="flex gap-4">
          {!isEditing ? (
            <Button 
              variant="primary"
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-2"
            >
              <FaEdit /> Edit Profile
            </Button>
          ) : (
            <>
              <Button 
                variant="outline" 
                onClick={() => setIsEditing(false)}
                className="flex items-center gap-2"
                disabled={loading}
              >
                <FaTimes /> Cancel
              </Button>
              <Button 
                variant="primary" 
                onClick={handleSave}
                className="flex items-center gap-2"
                loading={loading}
              >
                <FaCheck /> Save Changes
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left Column - Identity Card */}
        <div className="lg:col-span-1 space-y-10">
          <Card className="text-center pt-10 pb-8 overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-primary/10 to-accent/10" />
            
            <div className="relative flex flex-col items-center z-10">
              <div className="relative mb-6">
                <div className="w-32 h-32 rounded-[32px] overflow-hidden border-4 border-white shadow-premium relative group">
                  <img 
                    src={`https://ui-avatars.com/api/?name=${userData?.name}&size=128&background=${COLORS.primary.replace('#', '')}&color=fff&bold=true`} 
                    alt={userData?.name}
                    className="w-full h-full object-cover"
                  />
                  {isEditing && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                      <FaCamera className="text-white" size={24} />
                    </div>
                  )}
                </div>
                <div 
                  className={`absolute -bottom-2 -right-2 w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-lg border-2 border-white ${isNGO ? 'bg-primary' : 'bg-accent'}`}
                >
                  {isNGO ? <FaBuilding size={16} /> : <FaUser size={16} />}
                </div>
              </div>

              <h2 className="text-2xl font-bold text-text-dark tracking-tight">{userData?.name}</h2>
              <div className="flex items-center gap-2 mt-2">
                <Badge 
                  label={userData?.role} 
                  type={isNGO ? 'primary' : 'accent'} 
                  variant="light" 
                  className="uppercase tracking-widest text-[9px] px-3"
                />
                <span className="text-[10px] font-bold text-text-light uppercase tracking-widest">
                  Member since 2026
                </span>
              </div>
              
              <div className="mt-8 w-full grid grid-cols-2 gap-4">
                 <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <div className="text-[10px] font-bold text-text-light uppercase tracking-widest mb-1">Status</div>
                    <div className="text-sm font-bold text-success flex items-center justify-center gap-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                      Active
                    </div>
                 </div>
                 <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <div className="text-[10px] font-bold text-text-light uppercase tracking-widest mb-1">
                      {isNGO ? 'Campaigns' : 'Total Hours'}
                    </div>
                    <div className="text-sm font-bold text-text-dark">
                      {isNGO ? (userData?.totalCampaigns || 0) : (userData?.totalHours || 0)}
                    </div>
                 </div>
              </div>
            </div>
          </Card>

          {/* Achievement Section */}
          {!isNGO && (
            <Card title="Impact & Achievement" subtitle="Track your contribution levels">
              <div className="flex flex-col items-center">
                {(() => {
                  const achievement = getAchievement(userData?.totalHours || 0);
                  const Icon = achievement.icon;
                  return (
                    <div className="text-center w-full space-y-6">
                      <div className="relative">
                        <div 
                          className="mx-auto w-24 h-24 rounded-full flex items-center justify-center shadow-inner relative z-10"
                          style={{ backgroundColor: `${achievement.color}15`, border: `2px solid ${achievement.color}` }}
                        >
                          <Icon size={44} style={{ color: achievement.color }} />
                        </div>
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-slate-50 rounded-full -z-0 opacity-50" />
                      </div>

                      <div>
                        <h3 className="text-xl font-bold tracking-tight" style={{ color: achievement.color }}>{achievement.name} Level</h3>
                        <p className="text-xs font-medium text-text-light mt-1">
                          Consistently creating social impact
                        </p>
                      </div>
                      
                      <div className="space-y-3 bg-slate-50 p-5 rounded-2xl border border-slate-100">
                        <div className="flex justify-between items-end mb-1">
                          <span className="text-[10px] font-bold text-text-light uppercase tracking-widest">Progress to Next Level</span>
                          <span className="text-xs font-bold text-text-dark">
                            {userData?.totalHours || 0} / {ACHIEVEMENT_LEVELS[ACHIEVEMENT_LEVELS.findIndex(l => l.name === achievement.name) + 1]?.min || 'MAX'} hrs
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-white rounded-full overflow-hidden border border-slate-100">
                          {(() => {
                            const currentIndex = ACHIEVEMENT_LEVELS.findIndex(l => l.name === achievement.name);
                            const nextLevel = ACHIEVEMENT_LEVELS[currentIndex + 1];
                            if (!nextLevel) return <div className="h-full bg-accent w-full shadow-lg shadow-accent/20"></div>;
                            
                            const progress = ((userData?.totalHours || 0) - achievement.min) / (nextLevel.min - achievement.min) * 100;
                            return <div className="h-full bg-accent transition-all duration-700 shadow-lg shadow-accent/20" style={{ width: `${Math.min(100, progress)}%` }}></div>;
                          })()}
                        </div>
                        {(() => {
                          const currentIndex = ACHIEVEMENT_LEVELS.findIndex(l => l.name === achievement.name);
                          const nextLevel = ACHIEVEMENT_LEVELS[currentIndex + 1];
                          if (!nextLevel) return null;
                          return (
                            <p className="text-center text-[10px] font-bold text-accent uppercase tracking-widest">
                              {nextLevel.min - (userData?.totalHours || 0)} hours until {nextLevel.name}
                            </p>
                          );
                        })()}
                      </div>
                    </div>
                  );
                })()}
              </div>
            </Card>
          )}

          {/* Role Specific Tags */}
          <Card 
            title={isNGO ? "Focus Areas" : "Expertise & Skills"}
            subtitle={isEditing ? "Add or remove items" : "Verified skill sets"}
          >
            <div className="space-y-6">
              <div className="flex flex-wrap gap-2.5">
                {(isEditing ? (isNGO ? formData.focusAreas : formData.skills) : (isNGO ? userData?.focusAreas : userData?.skills))?.map((item, idx) => (
                  <div key={idx} className="relative group">
                    <Badge 
                      label={item} 
                      type={isNGO ? 'primary' : 'accent'} 
                      variant="light"
                      className="px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest"
                    />
                    {isEditing && (
                      <button 
                        onClick={() => handleArrayRemove(isNGO ? 'focusAreas' : 'skills', idx)}
                        className="absolute -top-1.5 -right-1.5 bg-error text-white rounded-full p-1 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <FaTimes size={8} />
                      </button>
                    )}
                  </div>
                )) || (
                  <div className="py-8 w-full flex flex-col items-center justify-center space-y-3 opacity-40">
                    <FaTools size={32} />
                    <p className="text-xs font-bold uppercase tracking-widest">No skills added</p>
                  </div>
                )}
              </div>
              
              {isEditing && (
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      placeholder={`Add ${isNGO ? 'focus area' : 'skill'}...`}
                      className="input-premium w-full !py-3 !text-xs"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleArrayAdd(isNGO ? 'focusAreas' : 'skills', newSkill);
                          setNewSkill('');
                        }
                      }}
                    />
                  </div>
                  <button
                    onClick={() => {
                      handleArrayAdd(isNGO ? 'focusAreas' : 'skills', newSkill);
                      setNewSkill('');
                    }}
                    className={`p-3 rounded-2xl text-white shadow-lg transition-all active:scale-95 ${isNGO ? 'bg-primary shadow-primary/20' : 'bg-accent shadow-accent/20'}`}
                  >
                    <FaPlus size={14} />
                  </button>
                </div>
              )}
            </div>
          </Card>

        </div>

        {/* Right Column - Details & Forms */}
        <div className="lg:col-span-2 space-y-10">
          <Card 
            title="Professional Bio" 
            subtitle="Describe your mission and goals"
          >
            <div className="relative p-8 rounded-3xl bg-slate-50 border border-slate-100 group">
              <FaQuoteLeft className="absolute top-6 left-6 opacity-5 group-hover:opacity-100 transition-opacity" size={48} style={{ color: isNGO ? COLORS.primary : COLORS.accent }} />
              {isEditing ? (
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="w-full bg-transparent text-base leading-relaxed relative z-10 outline-none min-h-[140px] font-medium placeholder:text-slate-300"
                  style={{ color: COLORS.textDark }}
                  placeholder="Tell the community more about your organization's mission or your personal journey as a volunteer..."
                />
              ) : (
                <p className="text-base leading-relaxed relative z-10 font-medium text-text-light italic">
                  {userData?.description || userData?.bio || 'No description provided yet. Share your story with the community!'}
                </p>
              )}
            </div>
          </Card>

          <Card title="Account Information" subtitle="Keep your details up to date">
            <form className="space-y-8" onSubmit={handleSave}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-text-light uppercase tracking-widest ml-1">
                    {isNGO ? 'Organization Name' : 'Full Name'}
                  </label>
                  <Input 
                    name="name"
                    value={isEditing ? formData.name : (userData?.name || '')} 
                    onChange={handleInputChange}
                    icon={isNGO ? FaBuilding : FaUser} 
                    readOnly={!isEditing}
                    className={isEditing ? 'input-premium' : ''}
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-text-light uppercase tracking-widest ml-1">Email Address</label>
                  <Input 
                    name="email"
                    value={userData?.email || ''} 
                    icon={FaEnvelope} 
                    readOnly={true}
                    className="opacity-60 grayscale cursor-not-allowed"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-text-light uppercase tracking-widest ml-1">Phone Number</label>
                  <Input 
                    name="phone"
                    value={isEditing ? formData.phone : (userData?.phone || '')} 
                    onChange={handleInputChange}
                    icon={FaPhone} 
                    readOnly={!isEditing}
                    placeholder="Enter phone number"
                    className={isEditing ? 'input-premium' : ''}
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-text-light uppercase tracking-widest ml-1">
                    {isNGO ? 'Website URL' : 'Primary District'}
                  </label>
                  <Input 
                    name={isNGO ? 'website' : 'district'}
                    value={isEditing ? (isNGO ? formData.website : formData.district) : ((isNGO ? userData?.website : userData?.district) || '')} 
                    onChange={handleInputChange}
                    icon={isNGO ? FaGlobe : FaMapMarkerAlt} 
                    readOnly={!isEditing}
                    placeholder={isNGO ? "https://..." : "Select district"}
                    className={isEditing ? 'input-premium' : ''}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-bold text-text-light uppercase tracking-widest ml-1">Physical Address</label>
                <Input 
                  name="address"
                  value={isEditing ? formData.address : (userData?.address || '')} 
                  onChange={handleInputChange}
                  icon={FaMapMarkerAlt} 
                  readOnly={!isEditing}
                  placeholder="Street address, City, Country"
                  className={isEditing ? 'input-premium' : ''}
                />
              </div>

              {!isNGO && (
                <div className="pt-8 border-t border-slate-50 space-y-8">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-accent/10 text-accent">
                      <FaCalendarAlt size={18} />
                    </div>
                    <div>
                      <h4 className="font-bold text-text-dark tracking-tight">Volunteer Availability</h4>
                      <p className="text-[10px] text-text-light font-bold uppercase tracking-widest">Help NGOs plan their campaigns</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-4">
                      <p className="text-[10px] font-bold text-text-light uppercase tracking-widest">Preferred Days</p>
                      <div className="grid grid-cols-4 md:grid-cols-2 xl:grid-cols-4 gap-2">
                        {WEEKDAYS.map(day => {
                          const isSelected = isEditing 
                            ? formData.availabilityDays?.includes(day)
                            : userData?.availabilityDays?.includes(day);
                          
                          return (
                            <button
                              key={day}
                              type="button"
                              onClick={() => isEditing && toggleDay(day)}
                              className={`text-[10px] font-bold py-2 px-3 rounded-xl border transition-all duration-300 ${
                                isSelected 
                                  ? 'bg-accent text-white border-accent shadow-md shadow-accent/20' 
                                  : 'bg-white text-text-light border-slate-100 hover:border-accent/30'
                              } ${!isEditing && 'cursor-default'}`}
                            >
                              {day.substring(0, 3)}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <p className="text-[10px] font-bold text-text-light uppercase tracking-widest">Preferred Time Slots</p>
                      <div className="flex flex-wrap gap-2">
                        {(isEditing ? formData.availabilityHours : userData?.availabilityHours)?.map((hour, idx) => (
                          <div key={idx} className="relative group">
                            <Badge 
                              label={hour} 
                              type="accent" 
                              variant="light"
                              className="px-4 py-2 rounded-xl text-[10px] font-bold"
                            />
                            {isEditing && (
                              <button 
                                type="button"
                                onClick={() => handleArrayRemove('availabilityHours', idx)}
                                className="absolute -top-1.5 -right-1.5 bg-error text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <FaTimes size={8} />
                              </button>
                            )}
                          </div>
                        ))}
                        {isEditing && (
                          <select
                            className="text-[10px] font-bold bg-white border border-slate-100 rounded-xl px-4 py-2 outline-none hover:border-accent/30 transition-colors"
                            onChange={(e) => {
                              if (e.target.value) {
                                handleArrayAdd('availabilityHours', e.target.value);
                                e.target.value = '';
                              }
                            }}
                          >
                            <option value="">+ Add Slot</option>
                            <option value="Morning (9 AM - 12 PM)">Morning (9 AM - 12 PM)</option>
                            <option value="Afternoon (12 PM - 3 PM)">Afternoon (12 PM - 3 PM)</option>
                            <option value="Evening (3 PM - 6 PM)">Evening (3 PM - 6 PM)</option>
                            <option value="Night (6 PM - 9 PM)">Night (6 PM - 9 PM)</option>
                            <option value="Full Day">Full Day</option>
                          </select>
                        )}
                        {!(isEditing ? formData.availabilityHours : userData?.availabilityHours)?.length && !isEditing && (
                          <p className="text-xs italic text-text-light">Not specified</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Profile;
