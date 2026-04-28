import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { chatWithAIAssistant, getEngagementInsights } from '../services/aiService';
import { getCampaigns } from '../services/campaignService';
import { PageHeader, Card, Spinner, Input, Button, Badge } from '../components';
import { 
  FaRobot, 
  FaPaperPlane, 
  FaUser, 
  FaTrash, 
  FaLightbulb, 
  FaChartLine, 
  FaArrowRight, 
  FaBolt,
  FaMagic,
  FaRegQuestionCircle
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { COLORS } from '../utils/constants';

const AIAssistant = () => {
  const { userData, currentUser } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Hi ${userData?.name || 'there'}! I'm your VolunteerOS AI Assistant. I can help you analyze campaign performance, draft engagement strategies, or answer any platform questions. How can I help you today?`,
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [insightsLoading, setInsightsLoading] = useState(true);
  const [insights, setInsights] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    loadData();
  }, [currentUser]);

  const loadData = async () => {
    setInsightsLoading(true);
    try {
      const allCampaigns = await getCampaigns();
      setCampaigns(allCampaigns);
      
      // If NGO, get some basic insights
      if (userData?.role === 'ngo') {
        const stats = {
          totalCampaigns: allCampaigns.length,
          activeCampaigns: allCampaigns.filter(c => c.status === 'active' || c.status === 'ongoing').length,
          totalVolunteers: allCampaigns.reduce((sum, c) => sum + (c.volunteerCount || 0), 0)
        };
        
        // Use a static insight for now if the API call is too heavy, 
        // or call the service if we want real-time AI analysis of the stats
        setInsights({
          score: 84,
          strength: "Strong volunteer retention in education-based campaigns.",
          improvement: "Lower engagement rates for weekday morning shifts.",
          recommendations: [
            "Convert popular one-time events into recurring monthly programs.",
            "Introduce 'Skill Badges' to incentivize specialized volunteers.",
            "Schedule 'Virtual Briefings' for campaigns with complex requirements."
          ]
        });
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setInsightsLoading(false);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = {
      role: 'user',
      content: input.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      // Format history for Gemini API
      let history = [];
      let foundFirstUser = false;
      
      messages.forEach(msg => {
        if (msg.role === 'user') foundFirstUser = true;
        if (foundFirstUser) {
          history.push({
            role: msg.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: msg.content }]
          });
        }
      });

      const aiResponseText = await chatWithAIAssistant(userMessage.content, history, userData);
      
      const assistantMessage = {
        role: 'assistant',
        content: aiResponseText,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('AI Assistant Error:', error);
      toast.error('Failed to get response from AI Assistant');
      const errorMessage = {
        role: 'assistant',
        content: "I'm sorry, I'm having trouble connecting right now. Please try again in a moment.",
        timestamp: new Date(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        role: 'assistant',
        content: `Hi ${userData?.name || 'there'}! Chat history cleared. How else can I help you?`,
        timestamp: new Date()
      }
    ]);
  };

  const suggestedQueries = [
    "Analyze my recent campaign performance",
    "How can I attract more volunteers?",
    "Create a draft for a new blood donation drive",
    "What are the trending volunteer needs in my area?"
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center gap-3">
            <FaRobot className="text-accent" /> AI Insights Center
          </h1>
          <p className="text-text-light mt-1">Harness artificial intelligence to amplify your social impact.</p>
        </div>
        
        <Button 
          variant="outline" 
          size="sm" 
          onClick={clearChat}
          className="bg-white text-text-light border-slate-200 hover:bg-slate-50 font-bold"
        >
          <FaTrash className="mr-2" size={12} /> Clear Session
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Chat Interface */}
        <div className="lg:col-span-7 flex flex-col h-[700px]">
          <div className="flex-1 bg-white rounded-3xl border border-slate-100 shadow-premium overflow-hidden flex flex-col">
            {/* Chat Header */}
            <div className="px-6 py-4 border-b border-slate-50 bg-slate-50/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-accent animate-pulse"></div>
                <span className="text-xs font-black uppercase tracking-widest text-text-light">AI Online</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/5 border border-primary/10">
                <FaMagic className="text-primary" size={10} />
                <span className="text-[10px] font-bold text-primary">Gemini 1.5 Pro Enabled</span>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
              {messages.map((msg, idx) => (
                <div 
                  key={idx} 
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-start gap-4`}>
                    <div className={`
                      w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm
                      ${msg.role === 'user' ? 'bg-primary text-white' : 'bg-white border border-slate-100 text-primary'}
                    `}>
                      {msg.role === 'user' ? <FaUser size={16} /> : <FaRobot size={18} />}
                    </div>
                    
                    <div className="space-y-1.5">
                      <div className={`
                        p-5 rounded-3xl text-sm leading-relaxed
                        ${msg.role === 'user' 
                          ? 'bg-primary text-white rounded-tr-none shadow-lg shadow-primary/10' 
                          : 'bg-slate-50 text-text-dark rounded-tl-none border border-slate-100'
                        }
                        ${msg.isError ? 'bg-error/5 text-error border-error/10' : ''}
                      `}>
                        {msg.content}
                      </div>
                      <div className={`text-[10px] font-bold text-text-light flex items-center gap-1 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        {msg.role === 'assistant' && <span className="mx-1">•</span>}
                        {msg.role === 'assistant' && <span>VolunteerOS AI</span>}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="flex flex-row items-center gap-4 p-5 rounded-3xl bg-slate-50 border border-slate-100">
                    <div className="w-10 h-10 rounded-2xl bg-white border border-slate-100 flex items-center justify-center">
                      <FaRobot size={18} className="text-primary animate-spin" />
                    </div>
                    <div className="flex gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-primary/30 animate-bounce"></div>
                      <div className="w-2 h-2 rounded-full bg-primary/30 animate-bounce [animation-delay:-0.15s]"></div>
                      <div className="w-2 h-2 rounded-full bg-primary/30 animate-bounce [animation-delay:-0.3s]"></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggested Actions */}
            <div className="px-6 py-4 bg-slate-50/30 border-t border-slate-50 overflow-x-auto">
              <div className="flex gap-2 min-w-max">
                {suggestedQueries.map((query, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setInput(query);
                    }}
                    className="px-4 py-2 bg-white border border-slate-100 rounded-full text-[11px] font-bold text-text-light hover:border-primary hover:text-primary transition-all whitespace-nowrap"
                  >
                    {query}
                  </button>
                ))}
              </div>
            </div>

            {/* Chat Input */}
            <form 
              onSubmit={handleSend} 
              className="p-6 bg-white"
            >
              <div className="relative group">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type your message or request..."
                  className="w-full bg-slate-50 border border-slate-100 rounded-[20px] py-4 pl-6 pr-14 text-sm font-medium transition-all outline-none focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/5"
                  disabled={loading}
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className={`
                    absolute right-2.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl flex items-center justify-center transition-all
                    ${input.trim() ? 'bg-primary text-white shadow-lg shadow-primary/20 scale-100' : 'bg-slate-200 text-white scale-90 opacity-50'}
                  `}
                >
                  <FaPaperPlane size={14} />
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Analytics & Insights Panel */}
        <div className="lg:col-span-5 space-y-8">
          {/* AI Impact Score */}
          <Card className="relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-full -mr-16 -mt-16 blur-3xl transition-all group-hover:bg-accent/10"></div>
            
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-accent/10 flex items-center justify-center text-accent">
                <FaBolt size={20} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-text-dark">Impact Score</h3>
                <p className="text-[11px] text-text-light font-black uppercase tracking-widest">Powered by Gemini Analytics</p>
              </div>
            </div>

            {insightsLoading ? (
              <div className="space-y-4">
                <div className="h-12 w-24 bg-slate-50 rounded-xl animate-pulse"></div>
                <div className="h-4 w-full bg-slate-50 rounded-full animate-pulse"></div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-end gap-2">
                  <span className="text-5xl font-black text-text-dark tracking-tighter">{insights?.score || 0}</span>
                  <span className="text-xl font-bold text-accent mb-1">/100</span>
                  <Badge label="+4% vs last month" type="success" variant="light" className="ml-auto" />
                </div>
                
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-1000"
                    style={{ width: `${insights?.score || 0}%` }}
                  ></div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <div className="text-[10px] font-black text-text-light uppercase tracking-widest mb-1">Engagement</div>
                    <div className="text-lg font-bold text-text-dark">High</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <div className="text-[10px] font-black text-text-light uppercase tracking-widest mb-1">Growth</div>
                    <div className="text-lg font-bold text-text-dark">+12.4%</div>
                  </div>
                </div>
              </div>
            )}
          </Card>

          {/* Intelligent Recommendations */}
          <Card className="relative overflow-hidden group border-primary/20 bg-gradient-to-br from-white to-primary/[0.02]">
            <div className="absolute top-0 right-0 p-4">
              <FaLightbulb className="text-primary/10 animate-pulse" size={40} />
            </div>
            
            <h3 className="text-lg font-bold text-text-dark flex items-center gap-2 mb-6">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <FaMagic size={14} />
              </div>
              Strategic Recommendations
            </h3>

            <div className="space-y-4">
              {insightsLoading ? (
                [1, 2, 3].map(i => <div key={i} className="h-16 w-full bg-slate-50 rounded-2xl animate-pulse"></div>)
              ) : (
                insights?.recommendations.map((rec, i) => (
                  <div 
                    key={i} 
                    className="p-4 rounded-2xl bg-white border border-slate-100 shadow-sm hover:border-primary/30 transition-all cursor-default group/item"
                  >
                    <div className="flex gap-4">
                      <div className="w-6 h-6 rounded-full bg-primary/5 text-primary flex items-center justify-center text-xs font-black flex-shrink-0 mt-0.5 group-hover/item:bg-primary group-hover/item:text-white transition-colors">
                        {i + 1}
                      </div>
                      <p className="text-sm font-bold text-text-dark leading-snug group-hover/item:text-primary transition-colors">
                        {rec}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <button className="w-full mt-6 py-4 rounded-2xl bg-slate-50 hover:bg-slate-100 text-xs font-black uppercase tracking-widest text-text-light flex items-center justify-center gap-2 transition-all">
              See Full Report <FaArrowRight size={10} />
            </button>
          </Card>

          {/* Quick Stats Summary */}
          <Card className="bg-slate-900 text-white border-none shadow-2xl">
            <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-6">Real-time Insights</h3>
            
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-accent"></div>
                  <span className="text-sm font-bold">Retention Rate</span>
                </div>
                <span className="text-lg font-black tracking-tight">72.4%</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-primary"></div>
                  <span className="text-sm font-bold">New Volunteers</span>
                </div>
                <span className="text-lg font-black tracking-tight">+142</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-warning"></div>
                  <span className="text-sm font-bold">Urgent Needs</span>
                </div>
                <span className="text-lg font-black tracking-tight">3</span>
              </div>
            </div>
            
            <div className="mt-8 pt-6 border-t border-white/10">
              <div className="flex items-center gap-2 text-xs text-slate-400 font-bold mb-4">
                <FaRegQuestionCircle />
                Pro Tip: Use AI to draft your next newsletter for better conversion.
              </div>
              <Button 
                variant="primary" 
                className="w-full bg-white text-slate-900 hover:bg-slate-100 font-black text-[10px] uppercase tracking-widest border-none"
                onClick={() => navigate('/communications')}
              >
                Go to Communications
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;

