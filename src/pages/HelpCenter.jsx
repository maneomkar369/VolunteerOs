import React from 'react';
import { PageHeader, Card, Input } from '../components';
import { COLORS } from '../utils/constants';
import { FaSearch, FaBook, FaComments, FaQuestionCircle, FaChevronRight } from 'react-icons/fa';

const HelpCenter = () => {
  const categories = [
    { title: 'Getting Started', icon: FaBook, count: 12, color: COLORS.primary },
    { title: 'Campaign Management', icon: FaSearch, count: 8, color: COLORS.secondary },
    { title: 'Community Guidelines', icon: FaComments, count: 5, color: COLORS.accent },
    { title: 'Account & Security', icon: FaQuestionCircle, count: 10, color: COLORS.error }
  ];

  const faqs = [
    { q: 'How do I join a campaign?', a: 'Browse the dashboard or impact map to find campaigns near you, then click "View Details" and "Join Now".' },
    { q: 'How can I create an NGO account?', a: 'Go to the registration page, select "NGO", and fill in your organization details for verification.' },
    { q: 'Is there a mobile app?', a: 'VolunteerOS is a progressive web app, meaning you can install it on your home screen from your browser.' }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div 
        className="relative overflow-hidden rounded-3xl p-12 text-center text-white"
        style={{ backgroundColor: COLORS.primary }}
      >
        <div className="relative z-10 max-w-2xl mx-auto space-y-6">
          <h1 className="text-4xl font-bold">How can we help you?</h1>
          <div className="relative">
            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search for articles, guides..." 
              className="w-full py-4 pl-12 pr-4 rounded-2xl text-slate-900 outline-none shadow-xl"
            />
          </div>
        </div>
        {/* Background Decorative Circles */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full -ml-20 -mb-20 blur-3xl" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {categories.map((cat, idx) => (
          <Card key={idx} className="hover:shadow-lg transition-shadow cursor-pointer group">
            <div 
              className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
              style={{ backgroundColor: `${cat.color}15`, color: cat.color }}
            >
              <cat.icon size={20} />
            </div>
            <h3 className="font-bold mb-1" style={{ color: COLORS.textDark }}>{cat.title}</h3>
            <p className="text-xs" style={{ color: COLORS.textLight }}>{cat.count} articles</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-2xl font-bold" style={{ color: COLORS.textDark }}>Frequently Asked Questions</h2>
          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <Card key={idx}>
                <details className="group">
                  <summary className="flex items-center justify-between cursor-pointer list-none">
                    <span className="font-bold" style={{ color: COLORS.textDark }}>{faq.q}</span>
                    <FaChevronRight className="transition-transform group-open:rotate-90 text-slate-400" />
                  </summary>
                  <p className="mt-4 text-sm leading-relaxed" style={{ color: COLORS.textLight }}>
                    {faq.a}
                  </p>
                </details>
              </Card>
            ))}
          </div>
        </div>

        <Card title="Still need help?" className="h-fit">
          <p className="text-sm mb-6" style={{ color: COLORS.textLight }}>
            Can't find what you're looking for? Our support team is here to help you.
          </p>
          <div className="space-y-3">
             <button 
                className="w-full py-3 rounded-xl font-bold text-sm transition-all"
                style={{ backgroundColor: COLORS.primary, color: 'white' }}
             >
                Contact Support
             </button>
             <button 
                className="w-full py-3 rounded-xl font-bold text-sm transition-all border"
                style={{ borderColor: COLORS.slate200, color: COLORS.textDark }}
             >
                Community Forum
             </button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default HelpCenter;
