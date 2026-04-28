import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  PageHeader, 
  Card, 
  Button, 
  Input, 
  Select, 
  Badge 
} from '../components';
import { 
  COLORS, 
  CAMPAIGN_TYPES, 
  DISTRICTS, 
  SKILLS 
} from '../utils/constants';
import { createCampaign } from '../services/campaignService';
import { generateCampaignDescription, generateCampaignDescriptionVariants } from '../services/aiService';
import { toast } from 'react-toastify';
import { 
  FaBullhorn, 
  FaCalendarAlt, 
  FaMapMarkerAlt, 
  FaUsers, 
  FaTools, 
  FaMagic, 
  FaPlus,
  FaArrowLeft
} from 'react-icons/fa';

const CreateCampaign = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiVariants, setAiVariants] = useState([]);
  const [showVariants, setShowVariants] = useState(false);
  const [isEditingAi, setIsEditingAi] = useState(false);
  const [tempDescription, setTempDescription] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    type: '',
    startDate: '',
    endDate: '',
    address: '',
    district: '',
    volunteersNeeded: '',
    requiredSkills: [],
    description: '',
    objectives: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSkillToggle = (skill) => {
    setFormData(prev => {
      const skills = prev.requiredSkills.includes(skill)
        ? prev.requiredSkills.filter(s => s !== skill)
        : [...prev.requiredSkills, skill];
      return { ...prev, requiredSkills: skills };
    });
  };

  const handleGenerateAI = async () => {
    if (!formData.title || !formData.type || !formData.objectives) {
      toast.warn('Please provide Title, Type, and Objectives for AI generation.');
      return;
    }

    setAiLoading(true);
    try {
      const variants = await generateCampaignDescriptionVariants(
        formData.title,
        formData.type,
        formData.address || 'Various locations',
        formData.objectives
      );
      setAiVariants(variants);
      setShowVariants(true);
      toast.success('Generated A/B variants with Gemini AI!');
    } catch (error) {
      toast.error('Failed to generate description. Please try again.');
      console.error(error);
    } finally {
      setAiLoading(false);
    }
  };

  const selectVariant = (variant) => {
    setTempDescription(variant);
    setIsEditingAi(true);
    setShowVariants(false);
  };

  const handleApproveAi = () => {
    setFormData(prev => ({ ...prev, description: tempDescription }));
    setIsEditingAi(false);
    toast.success('AI description approved and applied!');
  };

  const handleCancelAi = () => {
    setIsEditingAi(false);
    setTempDescription('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.title || !formData.type || !formData.startDate || !formData.district) {
      toast.error('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    try {
      await createCampaign(currentUser.uid, {
        ...formData,
        volunteersNeeded: parseInt(formData.volunteersNeeded) || 0,
        volunteersAssigned: 0,
        status: 'upcoming',
        createdAt: new Date().toISOString()
      });
      toast.success('Campaign created successfully!');
      navigate('/ngo/dashboard');
    } catch (error) {
      toast.error('Failed to create campaign. Please try again.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
      <div className="flex items-center gap-6">
        <button 
          onClick={() => navigate('/ngo/dashboard')}
          className="p-3 rounded-2xl bg-white border border-slate-100 shadow-premium hover:shadow-premium-hover hover:scale-105 transition-all duration-300 text-text-light hover:text-primary"
        >
          <FaArrowLeft size={18} />
        </button>
        <PageHeader 
          title="Create New Campaign" 
          subtitle="Launch a new initiative and start making an impact."
        />
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Basic Info */}
        <div className="lg:col-span-2 space-y-10">
          <Card title="Campaign Details" subtitle="Fundamental information about your initiative">
            <div className="space-y-8">
              <Input 
                label="Campaign Title" 
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="e.g., Rural Healthcare Drive 2026"
                icon={FaBullhorn}
                required
              />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Select 
                  label="Campaign Type"
                  name="type"
                  value={formData.type}
                  onChange={handleInputChange}
                  options={CAMPAIGN_TYPES.map(t => ({ label: t, value: t }))}
                  required
                />
                <Input 
                  label="Volunteers Needed"
                  name="volunteersNeeded"
                  type="number"
                  value={formData.volunteersNeeded}
                  onChange={handleInputChange}
                  placeholder="e.g., 50"
                  icon={FaUsers}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Input 
                  label="Start Date"
                  name="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={handleInputChange}
                  icon={FaCalendarAlt}
                  required
                />
                <Input 
                  label="End Date"
                  name="endDate"
                  type="date"
                  value={formData.endDate}
                  onChange={handleInputChange}
                  icon={FaCalendarAlt}
                />
              </div>
            </div>
          </Card>

          <Card title="Location & Reach" subtitle="Where will this impact happen?">
            <div className="space-y-8">
              <Select 
                label="District"
                name="district"
                value={formData.district}
                onChange={handleInputChange}
                options={DISTRICTS.map(d => ({ label: d, value: d }))}
                required
              />
              <Input 
                label="Full Address"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                placeholder="e.g., Primary Health Center, Kengeri..."
                icon={FaMapMarkerAlt}
              />
            </div>
          </Card>

          <Card title="Impact & AI Strategy" subtitle="Define your goals and optimize reach">
            <div className="space-y-8">
              <div className="space-y-2.5">
                <label className="text-sm font-bold text-text-dark ml-1">
                  Campaign Objectives
                </label>
                <textarea
                  name="objectives"
                  value={formData.objectives}
                  onChange={handleInputChange}
                  className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 transition-all min-h-[120px] text-text-dark font-medium placeholder:text-text-light/50"
                  placeholder="What do you want to achieve with this campaign? (Required for AI generation)"
                />
              </div>

              <div className="relative">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                  <label className="text-sm font-bold text-text-dark ml-1">
                    Full Description
                  </label>
                  <Button 
                    type="button"
                    variant="outline"
                    size="small"
                    onClick={handleGenerateAI}
                    loading={aiLoading}
                    className="flex items-center gap-2.5 border-primary/20 text-primary hover:bg-primary/5"
                  >
                    <FaMagic /> Optimize with Gemini AI
                  </Button>
                </div>

                {showVariants && (
                  <div className="mb-8 grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-top-4 duration-500">
                    {aiVariants.map((variant, index) => (
                      <div 
                        key={index}
                        className="p-6 rounded-[20px] border border-slate-100 shadow-premium cursor-pointer hover:border-primary/30 hover:shadow-premium-hover transition-all duration-300 bg-white group"
                        onClick={() => selectVariant(variant)}
                      >
                        <div className="flex justify-between items-center mb-4">
                          <span className="text-[10px] font-bold px-3 py-1 rounded-full bg-primary/5 text-primary uppercase tracking-widest">
                            Variant {index + 1}
                          </span>
                          <span className="text-[10px] font-bold text-primary opacity-0 group-hover:opacity-100 transition-opacity uppercase tracking-widest">
                            Select & Edit
                          </span>
                        </div>
                        <p className="text-sm text-text-light leading-relaxed line-clamp-4 font-medium">{variant}</p>
                      </div>
                    ))}
                  </div>
                )}

                {isEditingAi && (
                  <div className="mb-8 p-8 rounded-[24px] border-2 border-primary/10 bg-primary/5 animate-in zoom-in duration-500">
                    <div className="flex justify-between items-center mb-6">
                      <h4 className="font-bold text-primary flex items-center gap-2.5 tracking-tight">
                        <div className="p-2 bg-white rounded-xl shadow-sm"><FaMagic /></div>
                        Content Review Workflow
                      </h4>
                      <Badge label="Drafting" variant="solid" className="font-bold text-[10px]" />
                    </div>
                    <textarea
                      value={tempDescription}
                      onChange={(e) => setTempDescription(e.target.value)}
                      className="w-full p-6 rounded-2xl border border-primary/10 outline-none focus:ring-4 focus:ring-primary/10 transition-all min-h-[220px] bg-white text-text-dark font-medium leading-relaxed"
                      placeholder="Refine the AI generated content here..."
                    />
                    <div className="flex justify-end gap-3 mt-6">
                      <Button variant="outline" size="small" onClick={handleCancelAi} className="border-slate-200">
                        Discard
                      </Button>
                      <Button variant="primary" size="small" onClick={handleApproveAi}>
                        Approve & Apply
                      </Button>
                    </div>
                  </div>
                )}

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 transition-all min-h-[220px] text-text-dark font-medium leading-relaxed placeholder:text-text-light/50"
                  placeholder="The full campaign description. You can generate this with AI or write it manually."
                />
              </div>
            </div>
          </Card>
        </div>

        {/* Sidebar Controls */}
        <div className="lg:col-span-1 space-y-10">
          <Card title="Required Skills" subtitle="Targeted recruitment">
            <div className="flex flex-wrap gap-2.5">
              {SKILLS.map((skill, idx) => {
                const isSelected = formData.requiredSkills.includes(skill);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSkillToggle(skill)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 border ${
                      isSelected
                        ? 'bg-primary text-white border-primary shadow-premium scale-105'
                        : 'bg-white text-text-light border-slate-100 hover:border-primary/30 hover:text-primary hover:bg-primary/5'
                    }`}
                  >
                    {skill}
                  </button>
                );
              })}
            </div>
            <div className="mt-6 pt-6 border-t border-slate-50">
              <p className="text-xs font-medium text-text-light leading-relaxed">
                Matching the right skills ensures maximum impact for your initiative.
              </p>
            </div>
          </Card>

          <div className="sticky top-24 space-y-6">
            <Card className="bg-primary shadow-primary-hover border-none overflow-hidden group">
              <div className="absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
              <div className="relative z-10 space-y-8">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-[18px] bg-white/20 backdrop-blur-md flex items-center justify-center text-white shadow-inner">
                    <FaPlus size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-white tracking-tight">Ready to Launch?</h4>
                    <p className="text-xs text-white/70 font-medium">Publish your initiative now.</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <Button 
                    type="submit" 
                    fullWidth 
                    size="large" 
                    variant="primary" 
                    loading={loading}
                    className="bg-white text-primary hover:bg-slate-50 border-none shadow-xl"
                  >
                    Launch Campaign
                  </Button>
                  <Button 
                    type="button" 
                    fullWidth 
                    variant="outline" 
                    onClick={() => navigate('/ngo/dashboard')}
                    disabled={loading}
                    className="border-white/20 text-white hover:bg-white/10"
                  >
                    Save as Draft
                  </Button>
                </div>
              </div>
            </Card>

            <div className="p-6 rounded-[24px] bg-accent/5 border border-accent/10 flex items-center gap-4">
              <div className="p-3 bg-accent/10 rounded-xl text-accent"><FaMagic /></div>
              <p className="text-xs font-bold text-accent-dark leading-relaxed">
                AI optimization is available for all fields to help you reach more volunteers.
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CreateCampaign;
