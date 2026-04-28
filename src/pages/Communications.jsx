import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { sendSMS, sendEmail, getNotificationHistory } from '../services/notificationService';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase';
import { PageHeader, Card, Button, Input, DataTable, Spinner, Badge } from '../components';
import { FaSms, FaEnvelope, FaHistory, FaUsers, FaPaperPlane, FaRobot, FaCheckCircle, FaExclamationCircle } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { COLORS } from '../utils/constants';

const Communications = () => {
  const { userData, currentUser } = useAuth();
  const [volunteers, setVolunteers] = useState([]);
  const [selectedVolunteers, setSelectedVolunteers] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [activeTab, setActiveTab] = useState('send'); // 'send' or 'history'
  
  const [messageType, setMessageType] = useState('email'); // 'sms' or 'email'
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);

  useEffect(() => {
    fetchData();
  }, [currentUser]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch volunteers
      const vQuery = query(collection(db, 'users'), where('role', '==', 'volunteer'));
      const vSnapshot = await getDocs(vQuery);
      const vData = vSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setVolunteers(vData);

      // Fetch history
      if (currentUser?.uid) {
        const historyData = await getNotificationHistory(currentUser.uid);
        setHistory(historyData);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleAiDraft = () => {
    setAiGenerating(true);
    // Simulate AI generation
    setTimeout(() => {
      const drafts = {
        email: {
          subject: "Upcoming Volunteer Opportunity: Join our Mission!",
          body: `Dear Volunteer,\n\nWe have an exciting new campaign coming up and we'd love for you to be a part of it! Your skills and dedication make a real difference in our community.\n\nPlease check the dashboard for more details and to sign up.\n\nBest regards,\n${userData?.name || 'The Team'}`
        },
        sms: {
          body: `Hi! We've launched a new volunteer campaign. We'd love your support! Check the VolunteerOS app for details. - ${userData?.name || 'The Team'}`
        }
      };
      
      const draft = drafts[messageType];
      if (messageType === 'email') setSubject(draft.subject);
      setMessage(draft.body);
      setAiGenerating(false);
      toast.success('AI Draft generated!');
    }, 1500);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (selectedVolunteers.length === 0) {
      toast.warning('Please select at least one volunteer');
      return;
    }
    if (!message.trim()) {
      toast.warning('Please enter a message');
      return;
    }
    if (messageType === 'email' && !subject.trim()) {
      toast.warning('Please enter a subject for the email');
      return;
    }

    setSending(true);
    try {
      if (messageType === 'sms') {
        const phoneNumbers = selectedVolunteers.map(v => v.phone).filter(p => !!p);
        await sendSMS(phoneNumbers, message, currentUser.uid);
        toast.success(`SMS sent to ${phoneNumbers.length} volunteers`);
      } else {
        const emails = selectedVolunteers.map(v => v.email);
        await sendEmail(emails, subject, message, currentUser.uid);
        toast.success(`Email sent to ${emails.length} volunteers`);
      }
      
      // Reset form
      setMessage('');
      setSubject('');
      setSelectedVolunteers([]);
      fetchData(); // Refresh history
    } catch (error) {
      console.error('Send error:', error);
      toast.error('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const volunteerColumns = [
    { 
      key: 'name', 
      label: 'Volunteer', 
      sortable: true,
      render: (val, row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
            {val.charAt(0)}
          </div>
          <div>
            <div className="font-bold text-text-dark">{val}</div>
            <div className="text-[10px] text-text-light">{row.email}</div>
          </div>
        </div>
      )
    },
    { 
      key: 'district', 
      label: 'Location', 
      sortable: true,
      render: (val) => <Badge label={val} type="info" variant="light" />
    },
    { 
      key: 'select', 
      label: 'Select', 
      render: (val, row) => (
        <div className="flex justify-center">
          <input 
            type="checkbox" 
            checked={selectedVolunteers.some(v => v.id === row.id)}
            onChange={(e) => {
              if (e.target.checked) {
                setSelectedVolunteers([...selectedVolunteers, row]);
              } else {
                setSelectedVolunteers(selectedVolunteers.filter(v => v.id !== row.id));
              }
            }}
            className="w-5 h-5 rounded-lg border-slate-300 text-primary focus:ring-primary transition-all cursor-pointer"
          />
        </div>
      )
    }
  ];

  const historyColumns = [
    { 
      key: 'type', 
      label: 'Channel', 
      render: (val) => (
        <div className="flex items-center gap-2">
          {val === 'sms' ? (
            <div className="p-2 rounded-lg bg-info/10 text-info">
              <FaSms size={14} />
            </div>
          ) : (
            <div className="p-2 rounded-lg bg-accent/10 text-accent">
              <FaEnvelope size={14} />
            </div>
          )}
          <span className="font-bold text-text-dark capitalize">{val}</span>
        </div>
      )
    },
    { 
      key: 'content', 
      label: 'Message Preview', 
      render: (val) => (
        <span className="truncate max-w-[200px] block text-sm text-text-light italic">
          "{val}"
        </span>
      ) 
    },
    { 
      key: 'recipients', 
      label: 'Audience', 
      render: (val) => (
        <div className="flex items-center gap-1.5">
          <FaUsers className="text-slate-400" size={12} />
          <span className="font-bold text-text-dark">{val?.length || 0}</span>
          <span className="text-[10px] text-text-light uppercase tracking-wider">Recipients</span>
        </div>
      )
    },
    { 
      key: 'timestamp', 
      label: 'Sent Date', 
      render: (val) => (
        <div className="text-xs font-medium text-text-light">
          {val?.toDate().toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
        </div>
      ) 
    },
    { 
      key: 'status', 
      label: 'Delivery',
      render: (val) => (
        <Badge 
          label={val.toUpperCase()} 
          type={val === 'sent' || val === 'success' ? 'success' : 'warning'} 
          variant="light" 
        />
      )
    }
  ];

  if (loading) return <div className="h-[60vh] flex items-center justify-center"><Spinner /></div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center gap-3">
            <FaPaperPlane className="text-accent" /> Communications
          </h1>
          <p className="text-text-light mt-1">Direct engagement tools for your volunteer network.</p>
        </div>

        <div className="flex bg-white rounded-xl p-1 shadow-sm border border-border">
          <button 
            onClick={() => setActiveTab('send')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${
              activeTab === 'send' 
                ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                : 'text-text-light hover:bg-slate-50'
            }`}
          >
            <FaPaperPlane size={14} /> Send Message
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${
              activeTab === 'history' 
                ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                : 'text-text-light hover:bg-slate-50'
            }`}
          >
            <FaHistory size={14} /> History
          </button>
        </div>
      </div>

      {activeTab === 'send' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Volunteer Selection */}
          <div className="lg:col-span-7">
            <DataTable 
              title="Select Recipients"
              subtitle={`${selectedVolunteers.length} volunteers targeted`}
              columns={volunteerColumns}
              data={volunteers}
              searchable={true}
              actions={
                <div className="flex items-center gap-2">
                  <Button 
                    size="sm" 
                    variant="outline"
                    className="text-[10px] uppercase tracking-wider font-black px-3"
                    onClick={() => setSelectedVolunteers(selectedVolunteers.length === volunteers.length ? [] : [...volunteers])}
                  >
                    {selectedVolunteers.length === volunteers.length ? 'Deselect All' : 'Select All'}
                  </Button>
                </div>
              }
            />
          </div>

          {/* Message Form */}
          <div className="lg:col-span-5 space-y-6">
            <Card className="relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-2xl"></div>
              
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-lg font-bold text-text-dark flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                    <FaPaperPlane size={14} />
                  </div>
                  Composer
                </h3>
                <button 
                  onClick={handleAiDraft}
                  disabled={aiGenerating}
                  className="flex items-center gap-2 text-xs font-bold text-primary hover:text-primary-dark transition-colors px-3 py-1.5 rounded-lg bg-primary/5 hover:bg-primary/10"
                >
                  <FaRobot className={aiGenerating ? 'animate-spin' : ''} />
                  {aiGenerating ? 'Generating...' : 'AI Draft'}
                </button>
              </div>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-[11px] font-black text-text-light uppercase tracking-widest mb-3">Delivery Channel</label>
                  <div className="flex gap-3">
                    <button 
                      onClick={() => setMessageType('email')}
                      className={`flex-1 py-4 rounded-2xl border flex flex-col items-center gap-2 transition-all group ${
                        messageType === 'email' 
                          ? 'bg-primary/5 border-primary shadow-sm' 
                          : 'bg-white border-border hover:border-primary/30'
                      }`}
                    >
                      <FaEnvelope className={messageType === 'email' ? 'text-primary' : 'text-slate-300 group-hover:text-primary/50'} />
                      <span className={`text-xs font-bold ${messageType === 'email' ? 'text-primary' : 'text-text-light'}`}>Email</span>
                    </button>
                    <button 
                      onClick={() => setMessageType('sms')}
                      className={`flex-1 py-4 rounded-2xl border flex flex-col items-center gap-2 transition-all group ${
                        messageType === 'sms' 
                          ? 'bg-primary/5 border-primary shadow-sm' 
                          : 'bg-white border-border hover:border-primary/30'
                      }`}
                    >
                      <FaSms className={messageType === 'sms' ? 'text-primary' : 'text-slate-300 group-hover:text-primary/50'} />
                      <span className={`text-xs font-bold ${messageType === 'sms' ? 'text-primary' : 'text-text-light'}`}>SMS</span>
                    </button>
                  </div>
                </div>

                {messageType === 'email' && (
                  <div className="animate-in slide-in-from-top-2 duration-300">
                    <label className="block text-[11px] font-black text-text-light uppercase tracking-widest mb-2">Subject Line</label>
                    <input 
                      type="text"
                      placeholder="e.g. Action Required: Weekend Food Drive"
                      className="w-full bg-slate-50 border border-border rounded-xl px-4 py-3 text-sm font-medium focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                    />
                  </div>
                )}

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-[11px] font-black text-text-light uppercase tracking-widest">Message Content</label>
                    {messageType === 'sms' && (
                      <span className={`text-[10px] font-bold ${message.length > 160 ? 'text-error' : 'text-text-light'}`}>
                        {message.length}/160 chars
                      </span>
                    )}
                  </div>
                  <textarea 
                    className="w-full bg-slate-50 border border-border rounded-2xl p-4 text-sm font-medium transition-all outline-none min-h-[180px] focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10"
                    placeholder={messageType === 'sms' ? "Keep it concise and actionable..." : "Write your professional email here..."}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>

                <div className="pt-2">
                  <Button 
                    className={`w-full py-4 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl transition-all active:scale-95 ${
                      selectedVolunteers.length > 0 ? 'shadow-primary/20' : ''
                    }`}
                    disabled={sending || selectedVolunteers.length === 0}
                    loading={sending}
                    onClick={handleSend}
                  >
                    🚀 Blast to {selectedVolunteers.length} Volunteers
                  </Button>
                  <p className="text-[10px] text-center text-text-light mt-4 font-medium italic">
                    {selectedVolunteers.length === 0 
                      ? "Select recipients from the list to enable sending." 
                      : `Your message will be sent via ${messageType.toUpperCase()}.`}
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      ) : (
        <div className="animate-in slide-in-from-bottom-4 duration-500">
          <DataTable 
            title="Transmission Log"
            subtitle="Review your past communication performance"
            columns={historyColumns}
            data={history}
            searchable={true}
          />
        </div>
      )}
    </div>
  );
};

export default Communications;
