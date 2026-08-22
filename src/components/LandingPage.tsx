import React, { useState } from 'react';
import { 
  ArrowRight, Users, Sparkles, FileText, Layers, Compass, 
  Briefcase, Heart, Check, ArrowUpRight, BarChart3, 
  Clock, ShieldCheck, Mail, Phone, CalendarCheck
} from 'lucide-react';

interface LandingPageProps {
  onStartNow: () => void;
  onSignIn: () => void;
  onGoToDashboard: () => void;
  isLoggedIn: boolean;
}

interface AppInfo {
  name: string;
  category: 'finance' | 'sales' | 'ops' | 'hr';
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  description: string;
}

const APPS_LIST: AppInfo[] = [
  { name: 'Accounting', category: 'finance', icon: BarChart3, color: 'text-emerald-500 bg-emerald-50 border-emerald-100', description: 'Track finances & invoices' },
  { name: 'Sign', category: 'finance', icon: FileText, color: 'text-indigo-500 bg-indigo-50 border-indigo-100', description: 'Sign contracts electronically' },
  { name: 'Subscriptions', category: 'finance', icon: Layers, color: 'text-blue-500 bg-blue-50 border-blue-100', description: 'Manage recurring billing' },
  
  { name: 'CRM', category: 'sales', icon: Users, color: 'text-violet-500 bg-violet-50 border-violet-100', description: 'Track customer relationships' },
  { name: 'Studio', category: 'sales', icon: Compass, color: 'text-amber-500 bg-amber-50 border-amber-100', description: 'Build custom apps instantly' },
  { name: 'Sales', category: 'sales', icon: Briefcase, color: 'text-rose-500 bg-rose-50 border-rose-100', description: 'Quotations & sales orders' },
  
  { name: 'Project', category: 'ops', icon: CalendarCheck, color: 'text-sky-500 bg-sky-50 border-sky-100', description: 'Visual agile project manager' },
  { name: 'Timesheets', category: 'ops', icon: Clock, color: 'text-cyan-500 bg-cyan-50 border-cyan-100', description: 'Log working hours easily' },
  { name: 'Discuss', category: 'ops', icon: Mail, color: 'text-teal-500 bg-teal-50 border-teal-100', description: 'Internal team communication' },
  
  { name: 'HR Directory', category: 'hr', icon: ShieldCheck, color: 'text-fuchsia-500 bg-fuchsia-50 border-fuchsia-100', description: 'Manage employee directory' },
  { name: 'Time Off', category: 'hr', icon: Heart, color: 'text-pink-500 bg-pink-50 border-pink-100', description: 'Leave requests & approvals' },
  { name: 'Attendance', category: 'hr', icon: Clock, color: 'text-purple-500 bg-purple-50 border-purple-100', description: 'Track daily checks & shifts' },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onStartNow,
  onSignIn,
  onGoToDashboard,
  isLoggedIn,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'finance' | 'sales' | 'ops' | 'hr'>('all');
  const [demoAiQuestion, setDemoAiQuestion] = useState('How many days was Arivu present in August 2026?');
  const [demoAiAnswer, setDemoAiAnswer] = useState('');
  const [isAiAnswering, setIsAiAnswering] = useState(false);

  const filteredApps = selectedCategory === 'all' 
    ? APPS_LIST 
    : APPS_LIST.filter(app => app.category === selectedCategory);

  const triggerDemoAi = () => {
    if (isAiAnswering) return;
    setIsAiAnswering(true);
    setDemoAiAnswer('');
    
    const responses: Record<string, string> = {
      'How many days was Arivu present in August 2026?': 'Arivu Selvan was present for 17.5 days in August 2026, had 1 approved paid leave, and logged 3 half-day shifts. (Net payable days: 18.5 / 21)',
      'What is the status of leave requests today?': 'There are currently 2 pending leave requests (Sick Leave for John Doe and Annual Leave for Sarah Miller). All other requests are approved.',
      'Show the project pipeline completion rate.': 'The HRMS integration project is at 94% completion. Build validation, database schemas, and multi-tab container adjustments are fully completed.',
    };

    const targetText = responses[demoAiQuestion] || 'I can assist you with all payroll, attendance logs, and leave parameters inside Odoo HRMS.';
    let currentText = '';
    let index = 0;

    const timer = setInterval(() => {
      if (index < targetText.length) {
        currentText += targetText[index];
        setDemoAiAnswer(currentText);
        index++;
      } else {
        clearInterval(timer);
        setIsAiAnswering(false);
      }
    }, 15);
  };

  return (
    <div className="w-full min-h-screen bg-slate-50 flex flex-col font-sans overflow-x-hidden text-left selection:bg-[#604058]/15 selection:text-[#604058]">
      
      {/* 1. Header Navigation Bar */}
      <header className="sticky top-0 bg-white border-b border-gray-150 z-40 select-none shadow-sm/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            {/* Logo */}
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              <img src="/logo.png" alt="Odoo Logo" className="h-8 w-auto object-contain" />
            </div>

            {/* Menu Links */}
            <nav className="hidden md:flex items-center gap-6 text-[13px] font-bold text-gray-600">
              <a href="#apps" className="hover:text-[#604058] transition-colors">Apps</a>
              <a href="#features" className="hover:text-[#604058] transition-colors">Industries</a>
              <a href="#testimonials" className="hover:text-[#604058] transition-colors">Community</a>
              <a href="#footer" className="hover:text-[#604058] transition-colors">Pricing</a>
              <a href="#footer" className="hover:text-[#604058] transition-colors">Help</a>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            {isLoggedIn ? (
              <button 
                onClick={onGoToDashboard}
                className="px-4 py-2 bg-[#604058] hover:bg-[#4d3346] text-white text-xs font-bold rounded-lg shadow-sm transition-all flex items-center gap-1"
              >
                Go to Dashboard
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <>
                <button 
                  onClick={onSignIn} 
                  className="text-xs font-bold text-gray-600 hover:text-[#604058] transition-colors"
                >
                  Sign in
                </button>
                <button 
                  onClick={onStartNow}
                  className="px-4 py-2 bg-[#604058] hover:bg-[#4d3346] text-white text-xs font-bold rounded-lg shadow-sm transition-all"
                >
                  Try it free
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 2. Banner Ticker */}
      <div className="bg-[#604058]/5 border-b border-[#604058]/10 py-2.5 text-center text-xs font-bold text-[#604058]">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-center gap-2 flex-wrap">
          <span className="inline-block px-1.5 py-0.5 bg-[#604058] text-white text-[9px] uppercase tracking-wider rounded font-extrabold leading-none">Event</span>
          <span>🇮🇳 Odoo Developers Forum Day 2026</span>
          <span className="text-gray-400 font-normal">|</span>
          <span>September 11, 2026</span>
          <a href="#register" className="underline hover:text-[#4d3346] transition-colors flex items-center gap-0.5 ml-1">
            Register Now
            <ArrowUpRight className="w-3.5 h-3.5 inline-block" />
          </a>
        </div>
      </div>

      {/* 3. Hero Section */}
      <section className="bg-gradient-to-b from-white to-slate-50 py-16 md:py-24 border-b border-gray-150 relative select-none">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-6">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-gray-900 tracking-tight leading-[1.1] font-sans">
            All your business on <br className="hidden sm:inline" />
            <span className="relative inline-block z-10">
              <span className="absolute inset-x-0 -bottom-1 -top-1 bg-amber-200/60 -rotate-1 rounded -z-10 px-2" />
              one platform.
            </span>
          </h1>

          <p className="text-xl sm:text-2xl font-extrabold text-gray-800 tracking-tight leading-normal">
            Simple, efficient, yet{' '}
            <span className="relative inline-block">
              affordable!
              <span className="absolute inset-x-0 -bottom-1 h-1 bg-sky-400 rounded-full" />
            </span>
          </p>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-4 relative max-w-md mx-auto">
            <button 
              onClick={onStartNow}
              className="w-full sm:w-auto px-8 py-3.5 bg-[#604058] hover:bg-[#4d3346] text-white text-sm font-bold rounded-xl shadow-md hover:shadow-lg transition-all text-center cursor-pointer shrink-0 uppercase tracking-wider"
            >
              Start now - It's free
            </button>
            <a 
              href="#apps"
              className="w-full sm:w-auto px-8 py-3.5 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 text-sm font-bold rounded-xl shadow-sm transition-all text-center cursor-pointer shrink-0"
            >
              Meet an advisor
            </a>

            {/* Price annotation tag */}
            <div className="absolute top-full sm:top-1/2 left-1/2 sm:left-full -translate-x-1/2 sm:translate-x-4 sm:-translate-y-1/2 mt-4 sm:mt-0 bg-white border border-gray-200 shadow-lg rounded-2xl p-3 text-left w-48 z-10 shrink-0 rotate-3">
              <div className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-0.5">Special pricing</div>
              <div className="text-xs font-black text-gray-800">580.00 Rs / month</div>
              <div className="text-[9px] text-[#604058] font-bold">for ALL apps unlimited</div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. App Directory Filter Grid */}
      <section id="apps" className="py-20 max-w-7xl mx-auto px-6 space-y-12">
        <div className="text-center space-y-3 max-w-xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">Focus on what matters</h2>
          <p className="text-xs text-gray-500 font-semibold leading-relaxed">
            Replace dozens of separate software tools with a single integrated ERP system. Seamlessly transition between daily tasks, payroll, timesheets, and HR directories.
          </p>
        </div>

        {/* Tab categories filter switcher */}
        <div className="flex flex-wrap items-center justify-center gap-2 border-b border-gray-200 pb-2 select-none">
          {[
            { id: 'all', label: 'All Apps' },
            { id: 'finance', label: 'Finance & Payments' },
            { id: 'sales', label: 'Sales & Growth' },
            { id: 'ops', label: 'Operations' },
            { id: 'hr', label: 'HR & Workforces' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setSelectedCategory(tab.id as any)}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                selectedCategory === tab.id
                  ? 'bg-[#604058] text-white shadow-md shadow-[#604058]/10'
                  : 'text-gray-500 hover:bg-gray-200 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* App cards grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredApps.map((app, idx) => {
            const Icon = app.icon;
            return (
              <div 
                key={idx}
                className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-[#604058]/35 transition-all flex items-start gap-4 text-left group cursor-pointer animate-fadeIn"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${app.color} transition-transform group-hover:scale-105`}>
                  <Icon className="w-5.5 h-5.5" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-gray-950 flex items-center gap-1">
                    {app.name}
                    <Check className="w-3.5 h-3.5 text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </h4>
                  <p className="text-[10px] text-gray-400 leading-snug mt-0.5">{app.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Spotlight: AI & Automation Assistant */}
      <section id="features" className="bg-slate-100/60 py-20 border-y border-gray-150 select-none">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* Left column: Test Drive AI chat simulator */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-md flex flex-col gap-4 text-left">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold text-gray-800">Odoo AI Assistant (Live Trial)</span>
              </div>
              <Sparkles className="w-4 h-4 text-[#604058]" />
            </div>

            <div className="space-y-3">
              <label className="block text-[10px] uppercase font-bold text-gray-400">Ask the assistant</label>
              <div className="flex flex-col gap-2">
                {[
                  'How many days was Arivu present in August 2026?',
                  'What is the status of leave requests today?',
                  'Show the project pipeline completion rate.',
                ].map((q, idx) => (
                  <button
                    key={idx}
                    disabled={isAiAnswering}
                    onClick={() => setDemoAiQuestion(q)}
                    className={`w-full text-left px-3 py-2 border rounded-lg text-xs font-bold transition-all ${
                      demoAiQuestion === q
                        ? 'border-[#604058] bg-[#604058]/5 text-[#604058]'
                        : 'border-gray-200 hover:bg-slate-50 text-gray-700'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={triggerDemoAi}
              disabled={isAiAnswering}
              className="py-2.5 bg-[#604058] hover:bg-[#4d3346] disabled:bg-gray-300 text-white text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-sm uppercase tracking-wide cursor-pointer"
            >
              {isAiAnswering ? 'Assistant Typing...' : 'Query Database'}
            </button>

            {/* Answer Display */}
            <div className="bg-slate-50 border border-gray-200 rounded-xl p-4 min-h-[90px] flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-[#604058] text-white flex items-center justify-center shrink-0 font-bold text-xs">AI</div>
              <div className="min-w-0">
                <span className="text-[10px] text-gray-400 font-bold block mb-1 uppercase">Response</span>
                {demoAiAnswer ? (
                  <p className="text-xs text-gray-800 leading-normal font-mono whitespace-pre-wrap">{demoAiAnswer}</p>
                ) : (
                  <p className="text-xs text-gray-400 leading-normal italic">Click "Query Database" above to view live mock calculations...</p>
                )}
              </div>
            </div>
          </div>

          {/* Right column: Description */}
          <div className="space-y-6 text-left lg:pl-6">
            <div className="inline-flex items-center gap-1 px-2.5 py-1 bg-sky-50 border border-sky-100 text-sky-700 text-[10px] font-bold uppercase tracking-wider rounded-lg">
              <Sparkles className="w-3.5 h-3.5 text-sky-600" />
              Native AI Integration
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight leading-tight">
              An intelligent assistant across all operations
            </h2>
            <p className="text-xs text-gray-500 font-semibold leading-relaxed">
              Odoo matches your timesheets, logs, profiles, and leave calendar with machine learning widgets. Instantly ask questions about payouts, calculate holiday deductions, and get real-time analysis logs.
            </p>

            <div className="space-y-3 pt-2">
              {[
                'Automated shift attendance and timesheet matching',
                'One-click payslip locks and release processing',
                'Beautiful timeline view switchers with calendar highlighting',
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-2.5 text-xs text-gray-700 font-bold">
                  <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* 6. Social Proof / Customers */}
      <section id="testimonials" className="py-20 border-b border-gray-150 select-none">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-8">
          <div className="space-y-2">
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Join 70 million users</h2>
            <p className="text-xs text-gray-500 font-bold">Enterprise software done right, trusted worldwide.</p>
          </div>

          {/* Testimonial Quote */}
          <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm text-left relative max-w-2xl mx-auto">
            <span className="text-5xl text-[#604058]/15 font-serif absolute top-3 left-4 select-none leading-none">“</span>
            <p className="text-xs text-gray-600 italic font-semibold leading-relaxed relative z-10 pt-2 pl-4">
              We replaced 12 different tools with Odoo's employee database and timesheet tracker. The interface is simple, our team adopted it in under 24 hours, and payouts are calculated perfectly now!
            </p>
            <div className="mt-4 pl-4 flex items-center gap-3 border-t border-gray-100 pt-4 shrink-0">
              <div className="w-9 h-9 rounded-full bg-[#604058] text-white flex items-center justify-center font-bold text-xs select-none">VM</div>
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-gray-800">Vivek Mehta</h4>
                <p className="text-[10px] text-gray-400">Head of Operations, Odoo TechLabs</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Footer CTA */}
      <section className="bg-[#604058] py-16 text-center text-white select-none">
        <div className="max-w-xl mx-auto px-6 space-y-6">
          <h2 className="text-3xl font-black tracking-tight">Unleash your growth potential</h2>
          <p className="text-xs text-purple-100 font-medium leading-relaxed max-w-sm mx-auto">
            Get started today with Odoo HRMS Portal. Setup is fully instant and free for unlimited users on your first application.
          </p>
          <div className="pt-2">
            <button 
              onClick={onStartNow}
              className="px-8 py-3 bg-white text-[#604058] hover:bg-slate-50 text-sm font-black rounded-xl shadow-lg transition-all cursor-pointer uppercase tracking-wider"
            >
              Start now - It's free
            </button>
          </div>
        </div>
      </section>

      {/* 8. Main Dark Footer */}
      <footer id="footer" className="bg-[#1e293b] text-slate-400 text-xs py-12 select-none border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <h4 className="text-white text-xs font-extrabold uppercase tracking-wider">Solutions</h4>
            <ul className="space-y-1.5 text-slate-400 font-medium">
              <li><a href="#apps" className="hover:text-white transition-colors">Accounting</a></li>
              <li><a href="#apps" className="hover:text-white transition-colors">Timesheets</a></li>
              <li><a href="#apps" className="hover:text-white transition-colors">Time Off Management</a></li>
              <li><a href="#apps" className="hover:text-white transition-colors">Employee Directory</a></li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4 className="text-white text-xs font-extrabold uppercase tracking-wider">Services</h4>
            <ul className="space-y-1.5 text-slate-400 font-medium">
              <li><a href="#advisor" className="hover:text-white transition-colors">Contact Support</a></li>
              <li><a href="#advisor" className="hover:text-white transition-colors">Meet an Advisor</a></li>
              <li><a href="#forum" className="hover:text-white transition-colors">Odoo Developers Forum</a></li>
              <li><a href="#partner" className="hover:text-white transition-colors">Find a Partner</a></li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4 className="text-white text-xs font-extrabold uppercase tracking-wider">Company</h4>
            <ul className="space-y-1.5 text-slate-400 font-medium">
              <li><a href="#about" className="hover:text-white transition-colors">About Us</a></li>
              <li><a href="#jobs" className="hover:text-white transition-colors">Careers</a></li>
              <li><a href="#privacy" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="#terms" className="hover:text-white transition-colors">Terms of Service</a></li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4 className="text-white text-xs font-extrabold uppercase tracking-wider">Contact</h4>
            <ul className="space-y-1.5 text-slate-400 font-medium">
              <li className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-slate-500" /> +91 99999 88888</li>
              <li className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-slate-500" /> support@odooindia.com</li>
              <li className="pt-2 text-[10px] text-slate-500 font-normal leading-relaxed">
                Odoo India Headquarters<br />
                Gandhinagar, Gujarat, India
              </li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 border-t border-slate-800 mt-12 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] font-medium text-slate-500">
          <div>© {new Date().getFullYear()} Odoo India. All rights reserved.</div>
          <div className="flex items-center gap-4">
            <a href="#privacy" className="hover:text-white transition-colors">Terms</a>
            <a href="#privacy" className="hover:text-white transition-colors">Privacy</a>
            <a href="#privacy" className="hover:text-white transition-colors">Security</a>
          </div>
        </div>
      </footer>

    </div>
  );
};
