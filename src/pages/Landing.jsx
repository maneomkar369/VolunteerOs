/**
 * Landing/Home Page - Premium Overhaul
 */
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button, Badge, Card, Spinner } from '../components';
import { COLORS } from '../utils/constants';
import { 
  FaUsers, 
  FaBriefcase, 
  FaMapPin, 
  FaChartLine, 
  FaCheckCircle, 
  FaArrowRight, 
  FaShareAlt,
  FaHandHoldingHeart,
  FaGlobe,
  FaStar,
  FaQuoteLeft,
  FaPlus,
  FaMagic,
  FaEnvelope,
  FaPhoneAlt,
  FaWhatsapp,
  FaTwitter,
  FaLinkedin,
  FaInfoCircle
} from 'react-icons/fa';
import { subscribeToTopVolunteers, getDistrictImpactData } from '../services/impactService';
import { toast } from 'react-toastify';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

const Landing = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [topVolunteers, setTopVolunteers] = useState([]);
  const [districtImpact, setDistrictImpact] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [activityLoading, setActivityLoading] = useState(true);
  const [activityError, setActivityError] = useState(null);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    // Real-time listener for recent activity
    const q = query(
      collection(db, 'notifications'), 
      orderBy('timestamp', 'desc'), 
      limit(3)
    );

    const unsubscribeRecent = onSnapshot(q, (snapshot) => {
      if (snapshot.empty) {
        setRecentActivity([]);
        setActivityLoading(false);
        return;
      }
      const activities = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setRecentActivity(activities);
      setActivityLoading(false);
    }, (error) => {
      // Clean up the listener on error to prevent assertion failures
      if (unsubscribeRecent) unsubscribeRecent();
      
      if (error.code === 'permission-denied') {
        console.warn("Firestore permissions insufficient for 'notifications' collection. Please check your security rules.");
        setActivityError("Live updates currently unavailable");
      } else {
        console.error("Error fetching recent activity:", error);
        setActivityError("Unable to load live updates");
      }
      setActivityLoading(false);
    });

    return () => unsubscribeRecent();
  }, []);

  useEffect(() => {
    if (currentUser && currentUser.role) {
      navigate('/dashboard');
    }

    // Subscribe to top volunteers
    const unsubscribe = subscribeToTopVolunteers((volunteers) => {
      setTopVolunteers(volunteers);
    });

    // Fetch district impact
    getDistrictImpactData().then(data => {
      setDistrictImpact(data.slice(0, 5));
    });

    return () => unsubscribe();
  }, [currentUser, navigate]);

  const handleShare = (volunteer) => {
    if (navigator.share) {
      navigator.share({
        title: `Volunteer Hero: ${volunteer.name}`,
        text: `I've contributed ${volunteer.totalHours || 0} hours to social causes through VolunteerOS! Join me in making an impact.`,
        url: window.location.origin
      }).catch(console.error);
    } else {
      toast.info('Sharing not supported on this browser');
    }
  };

  const navLinks = [
    { name: 'Features', href: '#features' },
    { name: 'Impact', href: '#impact' },
    { name: 'Contact', href: '#contact' },
  ];

  return (
    <div className="min-h-screen bg-background dark:bg-slate-950 selection:bg-primary/20 selection:text-primary transition-colors duration-300">
      {/* Premium Glass Header */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass dark:glass-dark border-b border-slate-200/50 dark:border-slate-800/50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <img src="/logo.png" alt="VolunteerOS Logo" className="w-10 h-10 rounded-xl shadow-lg" />
            <h1 className="text-2xl font-bold tracking-tight text-text-dark dark:text-white">
              Volunteer<span className="text-primary">OS</span>
            </h1>
          </div>
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <a 
                key={link.name}
                href={link.href} 
                className="font-medium text-text-light dark:text-slate-400 hover:text-primary dark:hover:text-primary transition-colors focus:ring-2 focus:ring-primary/20 rounded-lg px-2 py-1 outline-none"
              >
                {link.name}
              </a>
            ))}
            <div className="h-6 w-[1px] bg-slate-200 dark:bg-slate-800"></div>
            <button 
              onClick={() => navigate('/login')}
              className="font-semibold text-text-dark dark:text-slate-200 hover:text-primary dark:hover:text-primary transition-colors focus:ring-2 focus:ring-primary/20 rounded-lg px-2 py-1 outline-none"
            >
              Sign In
            </button>
            <Button 
              variant="primary" 
              style={{ boxShadow: `0 10px 15px -3px ${COLORS.primary}33` }}
              onClick={() => navigate('/register/volunteer')}
            >
              Join the movement
            </Button>
          </div>
          
          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden p-2 text-text-dark dark:text-white focus:ring-2 focus:ring-primary/20 rounded-lg outline-none transition-transform active:scale-90"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Mobile Menu"
          >
            <FaPlus className={`transition-transform duration-300 ${mobileMenuOpen ? 'rotate-45' : 'rotate-0'}`} size={24} />
          </button>
        </div>

        {/* Mobile Menu Overlay */}
        <div 
          className={`md:hidden absolute top-full left-0 right-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-xl transition-all duration-300 origin-top ${mobileMenuOpen ? 'opacity-100 scale-y-100' : 'opacity-0 scale-y-0 pointer-events-none'}`}
        >
          <div className="p-6 space-y-4">
            {navLinks.map((link) => (
              <a 
                key={link.name}
                href={link.href} 
                className="block py-3 text-lg font-bold text-text-dark dark:text-white hover:text-primary transition-colors border-b border-slate-50 dark:border-slate-800"
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.name}
              </a>
            ))}
            <div className="grid grid-cols-2 gap-4 pt-4">
              <button 
                onClick={() => { navigate('/login'); setMobileMenuOpen(false); }}
                className="py-4 rounded-2xl font-bold text-text-dark dark:text-white bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 transition-colors"
              >
                Sign In
              </button>
              <Button 
                variant="primary" 
                onClick={() => { navigate('/register/volunteer'); setMobileMenuOpen(false); }}
                className="py-4 rounded-2xl font-bold"
              >
                Join
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full -z-10 opacity-30 pointer-events-none">
          <div className="absolute top-0 right-0 w-[300px] md:w-[500px] h-[300px] md:h-[500px] rounded-full blur-[80px] md:blur-[120px] bg-primary/20 animate-pulse" style={{ animationDuration: '8s' }}></div>
          <div className="absolute bottom-0 left-0 w-[300px] md:w-[500px] h-[300px] md:h-[500px] rounded-full blur-[80px] md:blur-[120px] bg-accent/20 animate-pulse" style={{ animationDuration: '12s' }}></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div 
            className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border border-primary/20 bg-primary/10 text-primary text-sm font-semibold mb-6 animate-fade-in"
          >
            <span className="flex h-2 w-2 rounded-full animate-pulse bg-primary"></span>
            <span>Now powered by Google Gemini AI</span>
          </div>
          
          <h2 className="text-4xl md:text-7xl font-bold mb-8 leading-[1.1] tracking-tight text-text-dark dark:text-white">
            The OS for <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-accent to-primary-light">Global Impact.</span>
          </h2>
          
          <p className="text-lg md:text-xl max-w-3xl mx-auto mb-10 leading-relaxed text-text-light dark:text-slate-400">
            Connect NGOs with passionate volunteers, manage campaigns with precision, 
            and track real-world impact using our intelligent AI-powered matching system.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Button
              variant="primary"
              size="large"
              className="w-full sm:w-auto px-10 py-4 text-lg"
              style={{ boxShadow: `0 10px 15px -3px ${COLORS.primary}4D` }}
              onClick={() => navigate('/register/ngo')}
            >
              Register your NGO
            </Button>
            <Button
              variant="outline"
              size="large"
              className="w-full sm:w-auto px-10 py-4 text-lg bg-white/50 dark:bg-slate-900/50"
              onClick={() => navigate('/register/volunteer')}
            >
              Join as Volunteer
            </Button>
          </div>

          {/* Social Proof Partners */}
              <div className="flex flex-wrap justify-center items-center gap-6 md:gap-16 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
                <div className="flex items-center space-x-2 group animate-float">
                   <FaUsers className="text-xl md:text-2xl group-hover:text-primary transition-colors" />
                   <span className="font-bold text-lg md:text-xl uppercase tracking-widest">UNICEF</span>
                </div>
                <div className="flex items-center space-x-2 group animate-float-delayed">
                   <FaBriefcase className="text-xl md:text-2xl group-hover:text-primary transition-colors" />
                   <span className="font-bold text-lg md:text-xl uppercase tracking-widest">GIVEINDIA</span>
                </div>
                <div className="flex items-center space-x-2 group animate-float-slow">
                   <FaMapPin className="text-xl md:text-2xl group-hover:text-primary transition-colors" />
                   <span className="font-bold text-lg md:text-xl uppercase tracking-widest">RED CROSS</span>
                </div>
             </div>
        </div>
      </header>

      {/* Features Bento Grid */}
      <section id="features" className="py-24 bg-white dark:bg-slate-900 relative transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h3 className="font-bold uppercase tracking-widest text-sm mb-4 text-primary">Core Capabilities</h3>
            <h2 className="text-4xl font-bold text-text-dark dark:text-white">Engineered for Transformation</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 auto-rows-[240px]">
            {/* AI Matching - Feature Box */}
            <div className="md:col-span-8 md:row-span-2 card-premium dark:bg-slate-800 dark:border-slate-700 p-10 flex flex-col justify-end relative overflow-hidden group hover:-translate-y-1 hover:shadow-2xl transition-all duration-300">
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity text-primary">
                <FaChartLine className="text-[200px]" />
              </div>
              <div className="relative z-10">
                <div 
                  className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6 bg-primary/10 text-primary group-hover:scale-110 transition-transform"
                >
                  <FaChartLine className="text-2xl" />
                </div>
                <h4 className="text-2xl font-bold mb-4 text-text-dark dark:text-white group-hover:text-primary transition-colors">AI-Powered Smart Matching</h4>
                <p className="text-lg max-w-md text-text-light dark:text-slate-400">
                  Leverage Google Gemini AI to analyze volunteer skills, location, and availability against NGO requirements with deterministic precision.
                </p>
              </div>
            </div>

            {/* Map Box */}
            <div 
              className="md:col-span-4 md:row-span-1 card-premium p-8 text-white border-none group overflow-hidden bg-slate-900 dark:bg-slate-800 hover:-translate-y-1 hover:shadow-2xl transition-all duration-300"
            >
               <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
               <FaMapPin className="text-3xl mb-4 text-accent group-hover:scale-110 transition-transform" />
               <h4 className="text-xl font-bold mb-2 group-hover:text-accent transition-colors">Live Heatmaps</h4>
               <p className="text-slate-400">Visualize impact distribution across regions in real-time.</p>
            </div>

            {/* Comms Box */}
            <div className="md:col-span-4 md:row-span-1 card-premium dark:bg-slate-800 dark:border-slate-700 p-8 group hover:-translate-y-1 hover:shadow-2xl transition-all duration-300">
               <div 
                 className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 bg-accent/10 text-accent group-hover:scale-110 transition-transform"
               >
                 <FaArrowRight />
               </div>
               <h4 className="text-xl font-bold mb-2 text-text-dark dark:text-white group-hover:text-accent transition-colors">Unified Comms</h4>
               <p className="text-text-light dark:text-slate-400">Integrated SMS & Email workflows via Twilio and EmailJS.</p>
            </div>

            {/* Campaign Management Box */}
            <div className="md:col-span-12 md:row-span-1 card-premium dark:bg-slate-800 dark:border-slate-700 p-8 flex flex-col md:flex-row items-start md:items-center justify-between group hover:-translate-y-1 hover:shadow-2xl transition-all duration-300">
              <div className="max-w-2xl mb-4 md:mb-0">
                <h4 className="text-2xl font-bold mb-2 text-text-dark dark:text-white group-hover:text-primary transition-colors">Full Lifecycle Campaign Management</h4>
                <p className="text-text-light dark:text-slate-400">From creation to impact reporting, manage everything in one unified dashboard.</p>
              </div>
              <div className="hidden lg:flex space-x-2">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="w-10 h-10 rounded-full border-2 border-white dark:border-slate-800 flex items-center justify-center overflow-hidden first:ml-0 -ml-4 bg-slate-200 transition-transform hover:scale-110 hover:z-10">
                    <img src={`https://i.pravatar.cc/100?u=${i}`} alt="User" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof & Leaderboard */}
      <section className="py-24 bg-slate-50 dark:bg-slate-950 relative overflow-hidden transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h3 className="font-bold uppercase tracking-widest text-sm mb-4 text-accent">Community Heroes</h3>
              <h2 className="text-4xl font-bold mb-6 text-text-dark dark:text-white">Top Volunteers by Impact</h2>
              <p className="text-lg mb-8 text-text-light dark:text-slate-400">
                Our community is powered by thousands of dedicated individuals. 
                Meet the heroes leading the charge in social transformation.
              </p>
              
              <div className="space-y-4">
                {(topVolunteers.length > 0 ? topVolunteers : [
                  { name: 'Arjun Mehta', totalHours: 156, district: 'Mumbai', rank: 1 },
                  { name: 'Priya Sharma', totalHours: 142, district: 'Delhi', rank: 2 },
                  { name: 'Suresh Raina', totalHours: 128, district: 'Bangalore', rank: 3 },
                  { name: 'Ananya Iyer', totalHours: 115, district: 'Chennai', rank: 4 },
                  { name: 'Vikram Singh', totalHours: 98, district: 'Pune', rank: 5 }
                ]).map((hero, idx) => (
                  <div key={idx} className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-center justify-between group hover:shadow-md transition-all">
                    <div className="flex items-center space-x-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${
                        idx === 0 ? 'bg-yellow-400' : idx === 1 ? 'bg-slate-300' : idx === 2 ? 'bg-amber-600' : 'bg-slate-200 dark:bg-slate-700 text-text-light dark:text-slate-400'
                      }`}>
                        {idx + 1}
                      </div>
                      <div className="flex items-center space-x-3">
                        <img 
                          src={`https://ui-avatars.com/api/?name=${hero.name}&background=random&color=fff`} 
                          alt={hero.name} 
                          className="w-10 h-10 rounded-full border border-slate-100 dark:border-slate-800"
                        />
                        <div>
                          <h4 className="font-bold text-text-dark dark:text-white">{hero.name}</h4>
                          <p className="text-xs text-text-light dark:text-slate-500">{hero.district}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className="font-bold text-primary">{hero.totalHours} hrs</div>
                        <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Contributed</div>
                      </div>
                      <button 
                        onClick={() => handleShare(hero)}
                        className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-primary transition-colors"
                      >
                        <FaShareAlt />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="relative">
              <div className="absolute -inset-4 bg-gradient-to-tr from-primary/10 to-accent/10 rounded-3xl blur-2xl -z-10"></div>
              <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800">
                <h3 className="text-2xl font-bold mb-6 flex items-center gap-2 text-text-dark dark:text-white">
                  <FaMapPin className="text-primary" /> Impactful Districts
                </h3>
                <div className="space-y-6">
                  {(districtImpact.length > 0 ? districtImpact : [
                    { name: 'Kolar', hours: 4500, campaigns: 12 },
                    { name: 'Tumkur', hours: 3800, campaigns: 9 },
                    { name: 'Mandya', hours: 3200, campaigns: 7 },
                    { name: 'Mysuru', hours: 2900, campaigns: 11 },
                    { name: 'Hassan', hours: 2100, campaigns: 5 }
                  ]).map((district, idx) => (
                    <div key={idx} className="space-y-2">
                      <div className="flex justify-between items-end">
                        <div>
                          <span className="font-bold text-text-dark dark:text-white">{district.name}</span>
                          <span className="text-xs ml-2 text-text-light dark:text-slate-500">{district.campaigns} Campaigns</span>
                        </div>
                        <span className="text-sm font-bold text-primary">{district.hours} hrs</span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full rounded-full bg-primary transition-all duration-1000" 
                          style={{ 
                            width: `${(district.hours / 5000) * 100}%`,
                            opacity: 1 - (idx * 0.15)
                          }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact & Dynamic Feed Section */}
      <section id="contact" className="py-24 bg-white dark:bg-slate-900 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            {/* Contact Info */}
            <div className="space-y-12">
              <div>
                <Badge label="Get In Touch" variant="light" color="#1A3A8F" className="mb-4" />
                <h2 className="text-4xl font-bold mb-6 text-text-dark dark:text-white">
                  We're here to support your impact journey
                </h2>
                <p className="text-lg leading-relaxed text-text-light dark:text-slate-400">
                  Have questions about the platform or need technical assistance? Our team is available 24/7 to ensure your campaigns run smoothly.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 bg-primary/10 text-primary">
                    <FaEnvelope size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold mb-1 text-text-dark dark:text-white">Email Us</h4>
                    <p className="text-sm text-text-light dark:text-slate-500">support@volunteeros.org</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 bg-accent/10 text-accent">
                    <FaPhoneAlt size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold mb-1 text-text-dark dark:text-white">Call Us</h4>
                    <p className="text-sm text-text-light dark:text-slate-500">+91 80 4567 8900</p>
                  </div>
                </div>
              </div>

              <div className="pt-8 border-t border-slate-100 dark:border-slate-800">
                <h4 className="font-bold mb-6 text-text-dark dark:text-white">Follow Our Progress</h4>
                <div className="flex space-x-4">
                  {[
                    { icon: FaWhatsapp, color: 'text-[#25D366]', bgColor: 'bg-[#25D366]/10', label: 'WhatsApp' },
                    { icon: FaTwitter, color: 'text-[#1DA1F2]', bgColor: 'bg-[#1DA1F2]/10', label: 'Twitter' },
                    { icon: FaLinkedin, color: 'text-[#0A66C2]', bgColor: 'bg-[#0A66C2]/10', label: 'LinkedIn' }
                  ].map((social, idx) => (
                    <button 
                      key={idx}
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all hover:scale-110 shadow-sm outline-none focus:ring-2 focus:ring-primary/20 ${social.bgColor} ${social.color}`}
                      title={social.label}
                    >
                      <social.icon size={20} />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Dynamic Activity Feed */}
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-3xl p-8 lg:p-12 transition-colors duration-300">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-bold text-text-dark dark:text-white">Live Activity</h3>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Real-time</span>
                </div>
              </div>

              <div className="space-y-6">
                {activityLoading ? (
                  [1, 2, 3].map(i => (
                    <div key={i} className="flex space-x-4 animate-pulse">
                      <div className="w-12 h-12 bg-slate-200 dark:bg-slate-700 rounded-2xl"></div>
                      <div className="flex-1 space-y-2 py-1">
                        <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
                        <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
                      </div>
                    </div>
                  ))
                ) : activityError ? (
                  <div className="text-center py-12">
                    <FaInfoCircle className="mx-auto mb-4 text-slate-300 dark:text-slate-600" size={40} />
                    <p className="text-slate-500 dark:text-slate-400 font-medium">{activityError}</p>
                    <button 
                      onClick={() => window.location.reload()}
                      className="mt-4 text-sm font-bold text-primary hover:underline"
                    >
                      Try refreshing
                    </button>
                  </div>
                ) : recentActivity.length > 0 ? (
                  recentActivity.map((activity, idx) => (
                    <div key={activity.id} className="flex items-start space-x-4 group">
                      <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110 bg-white dark:bg-slate-700 text-primary shadow-soft dark:shadow-none">
                        <FaHandHoldingHeart size={18} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium leading-relaxed mb-1 text-text-dark dark:text-white">
                          {activity.content || 'New update from our community'}
                        </p>
                        <p className="text-xs text-text-light dark:text-slate-500">
                          {activity.timestamp?.toDate().toLocaleTimeString() || 'Just now'}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <p className="text-slate-500 dark:text-slate-400">No recent activity to show.</p>
                  </div>
                )}
              </div>

              <div className="mt-12">
                <Button 
                  variant="outline" 
                  fullWidth 
                  className="group dark:bg-slate-900 dark:border-slate-700"
                  onClick={() => navigate('/register/volunteer')}
                >
                  Join the movement <FaArrowRight className="ml-2 transition-transform group-hover:translate-x-1" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section id="impact" className="py-24 bg-slate-900 text-white relative overflow-hidden transition-colors duration-300">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary via-transparent to-transparent"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-12 text-center">
            {[
              { label: 'Active NGOs', value: '500+', icon: <FaCheckCircle className="mx-auto mb-4 text-accent" /> },
              { label: 'Volunteers', value: '10,000+', icon: <FaUsers className="mx-auto mb-4 text-primary" /> },
              { label: 'Impact Reach', value: '50,000+', icon: <FaMapPin className="mx-auto mb-4 text-accent" /> },
              { label: 'Hours Tracked', value: '100,000+', icon: <FaChartLine className="mx-auto mb-4 text-accent" /> }
            ].map((stat, idx) => (
              <div key={idx} className="group">
                {stat.icon}
                <div className="text-4xl md:text-5xl font-bold mb-2 tabular-nums">{stat.value}</div>
                <div className="font-medium uppercase tracking-widest text-sm text-slate-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-background dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 py-20 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-2 mb-6">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-primary">
                  <span className="text-white font-bold">V</span>
                </div>
                <h1 className="text-xl font-bold tracking-tight text-text-dark dark:text-white">VolunteerOS</h1>
              </div>
              <p className="max-w-sm text-text-light dark:text-slate-400">
                Empowering the world's most impactful organizations with the tools they need to succeed.
              </p>
            </div>
            <div>
              <h5 className="font-bold mb-6 text-text-dark dark:text-white">Platform</h5>
              <ul className="space-y-4 text-text-light dark:text-slate-400">
                <li><a href="#features" className="hover:text-primary transition-colors">Features</a></li>
                <li><a href="/login" className="hover:text-primary transition-colors">Login</a></li>
                <li><a href="/register/ngo" className="hover:text-primary transition-colors">NGO Portal</a></li>
              </ul>
            </div>
            <div>
              <h5 className="font-bold mb-6 text-text-dark dark:text-white">Legal</h5>
              <ul className="space-y-4 text-text-light dark:text-slate-400">
                <li><a href="#" className="hover:text-primary transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">GDPR</a></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-col md:flex-row justify-between items-center text-sm text-slate-400 dark:text-slate-500">
            <p>&copy; {new Date().getFullYear()} VolunteerOS. All rights reserved.</p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="#" className="transition-colors text-xl hover:text-primary"><FaUsers /></a>
              <a href="#" className="transition-colors text-xl hover:text-primary"><FaBriefcase /></a>
              <a href="#" className="transition-colors text-xl hover:text-primary"><FaChartLine /></a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
