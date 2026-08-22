import React, { useState } from 'react';
import { Users, ClipboardList, Calendar, ShieldCheck } from 'lucide-react';
import { OrbitImages } from './OrbitImages';

interface LandingPageProps {
  onStartNow: () => void;
  onSignIn: () => void;
  onGoToDashboard: () => void;
  isLoggedIn: boolean;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onStartNow,
  onSignIn,
  onGoToDashboard,
  isLoggedIn,
}) => {
  const [isDark] = useState<boolean>(false);
  const [faqOpenIndex, setFaqOpenIndex] = useState<number | null>(null);

  const toggleFAQ = (index: number) => {
    setFaqOpenIndex(faqOpenIndex === index ? null : index);
  };

  const partnerLogos = [
    {
      name: 'Docker',
      icon: (
        <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor">
          <path d="M13.962 6.075h-1.228V4.847h1.228v1.228zm-1.89 0H10.84V4.847h1.23v1.228zm-1.891 0H8.953V4.847h1.228v1.228zm-1.89 0H6.955V4.847h1.228v1.228zm-1.9 0H4.966V4.847h1.228v1.228zm7.571-1.89h-1.228V2.957h1.228v1.228zm-1.89 0H10.84V2.957h1.23V4.185zm-1.891 0H8.953V2.957h1.228v1.228zm5.671-1.89h-1.228V1.067h1.228V2.295zm-9.46 7.57h-1.228V8.637h1.228v1.228zm1.89 0H6.955V8.637h1.228v1.228zm1.89 0H8.953V8.637h1.228v1.228zm1.891 0H10.84V8.637h1.23v1.228zm1.89 0h-1.228V8.637h1.228v1.228zm1.89 0h-1.228V8.637h1.228v1.228zm1.891 0h-1.228V8.637h1.228v1.228zm1.89 0h-1.228V8.637h1.228v1.228zm3.565 1.55c-.218-.118-.544-.19-.893-.19-.496 0-.96.22-1.309.537-.215.19-.387.45-.494.75-.403 2.76-2.615 4.88-5.358 4.88h-9.98c-.143 0-.28-.014-.41-.041l-.155.45c-.32 1 .387 1.83 1.258 1.83h9.45c4.78 0 8.78-3.41 9.42-7.85.22-.05.42-.14.59-.26.23-.16.42-.36.56-.59.13-.23.16-.48.06-.71-.05-.12-.13-.25-.26-.37v.004z" />
        </svg>
      ),
      color: 'text-sky-500 hover:text-sky-600',
    },
    {
      name: 'GitLab',
      icon: (
        <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor">
          <path d="M23.953 12.03a.5.5 0 00-.173-.343L12.5.54a.5.5 0 00-.674 0L.22 11.687a.5.5 0 00-.173.343c-.024.168.03.337.148.455l11.53 10.97a.5.5 0 00.674 0l11.53-10.97a.5.5 0 00.148-.455l-.174-.343z" />
        </svg>
      ),
      color: 'text-orange-500 hover:text-orange-600',
    },
    {
      name: 'JavaScript',
      icon: (
        <svg className="w-6 h-6 rounded" viewBox="0 0 24 24" fill="currentColor">
          <path d="M0 0h24v24H0V0zm19.67 17.72c-.17-.92-.76-1.52-2.12-1.52-1.18 0-1.86.6-1.86 1.48 0 1.22 1.05 1.57 2.38 2.05 1.83.67 2.92 1.23 2.92 3.12 0 1.87-1.46 3.15-3.83 3.15-2.23 0-3.6-1.07-3.95-2.82h2.2c.18.73.68 1.15 1.72 1.15.93 0 1.57-.42 1.57-1.18 0-.9-.72-1.25-1.92-1.73-1.63-.67-3.38-1.2-3.38-3.4 0-1.75 1.33-2.92 3.42-2.92 2.05 0 3.32.97 3.73 2.63h-2.2v-.02zm-7.6-6.17h2.2v9.38c0 1.95-.9 3.08-3.08 3.08-2 0-2.88-.93-2.88-2.65h2.18c0 .88.35 1.08.7 1.08.45 0 .7-.25.7-.93v-9.96z" />
        </svg>
      ),
      color: 'text-yellow-500 hover:text-yellow-600',
    },
    {
      name: 'Tailwind CSS',
      icon: (
        <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12.001 4.8c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C13.666 10.618 15.027 12 18.001 12c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C16.337 6.182 14.976 4.8 12.001 4.8zm-6 7.2c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624 1.177 1.194 2.538 2.576 5.512 2.576 3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C10.336 13.382 8.975 12 5.999 12z" />
        </svg>
      ),
      color: 'text-teal-400 hover:text-teal-500',
    },
    {
      name: 'React',
      icon: (
        <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 1.956c-5.542 0-10.038 4.496-10.038 10.038 0 5.541 4.496 10.038 10.038 10.038 5.541 0 10.038-4.497 10.038-10.038 0-5.542-4.497-10.038-10.038-10.038zm0 18.068c-4.428 0-8.03-3.602-8.03-8.03 0-4.428 3.602-8.03 8.03-8.03 4.428 0 8.03 3.602 8.03 8.03 0 4.428-3.602 8.03-8.03 8.03z" />
          <path d="M12 9.027c-1.642 0-2.973 1.33-2.973 2.973 0 1.642 1.33 2.973 2.973 2.973 1.642 0 2.973-1.33 2.973-2.973 0-1.642-1.33-2.973-2.973-2.973zm0 4.459c-.82 0-1.486-.667-1.486-1.486s.667-1.486 1.486-1.486 1.486.667 1.486 1.486-.667 1.486-1.486-1.486z" />
        </svg>
      ),
      color: 'text-sky-400 hover:text-sky-500',
    },
    {
      name: 'Python',
      icon: (
        <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor">
          <path d="M11.928 0C5.7 0 5.863 2.7 5.863 2.7l.016 2.785h6.143v.868H3.593S0 6.822 0 12.07c0 5.25 3.12 5.093 3.12 5.093l1.863-.01v-2.617s-.066-3.13 3.092-3.13h6.082V5.41s.145-5.41-2.229-5.41zm.144 24c6.228 0 6.065-2.7 6.065-2.7l-.016-2.785h-6.143v-.868h8.43s3.593-.47 3.593-5.718c0-5.25-3.12-5.093-3.12-5.093l-1.863.01v2.617s.066 3.13-3.092 3.13H8.86v6.082s-.145 5.41 2.212 5.41zM9.403 2.756a.885.885 0 11-.001 1.77.885.885 0 010-1.77zm5.21 16.732a.885.885 0 110 1.77.885.885 0 010-1.77z" />
        </svg>
      ),
      color: 'text-amber-500 hover:text-amber-600',
    },
  ];

  const partnerIcons = partnerLogos.map((partner) => (
    <div 
      className={`relative flex items-center justify-center p-1 rounded-full transition-all duration-300 w-full h-full ${partner.color}`}
      title={partner.name}
    >
      {partner.icon}
    </div>
  ));

  const testimonials = [
    {
      stars: 5,
      quote: "DayFlow has transformed how we manage our team directory. The live check-in features alone have saved us hours of coordination and brought transparency to our hybrid work model.",
      name: "Sarah Chen",
      role: "CEO at TechStart",
      avatarBg: "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
      avatarInitials: "SC"
    },
    {
      stars: 5,
      quote: "The leave management system is incredibly straightforward. Employees apply in seconds, and as an HR lead, I can approve requests with quick comments from my central tab.",
      name: "Robert Taylor",
      role: "HR Lead at FinanceFlow",
      avatarBg: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
      avatarInitials: "RT"
    },
    {
      stars: 5,
      quote: "Onboarding was immediate. We seeded our company directory and our employees were clocking in on day one. Having a unified view of team presences is a game-changer.",
      name: "James Wilson",
      role: "Engineering Manager at TechBridge",
      avatarBg: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
      avatarInitials: "JW"
    },
  ];

  const faqs = [
    {
      question: "Is DayFlow free to use?",
      answer: "Yes, DayFlow is completely free for personal and commercial team management. Setup your company and start logging immediately."
    },
    {
      question: "How does the real-time Check-In / Out widget work?",
      answer: "DayFlow features a built-in systray widget. Employees toggle check-in when they start and check-out when done. The dashboard logs their total hours worked and live presence status automatically."
    },
    {
      question: "What roles are supported in DayFlow?",
      answer: "We support HR Managers and standard Employees. HR managers can register new employees and approve or reject time-off requests. Employees can clock in/out, view the directory, and submit leave requests."
    },
    {
      question: "Can employees update their own profiles?",
      answer: "Yes! Every employee has a secure portal where they can update their personal details, phone number, year of joining, and view their attendance records."
    }
  ];

  const scrollSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className={`w-full min-h-screen transition-colors duration-300 font-sans antialiased relative overflow-hidden text-left ${isDark ? 'dark bg-slate-950 text-slate-100' : 'bg-white text-slate-700'}`}>
      
      {/* Background Decorative Glow Blobs */}
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-gradient-to-br from-blue-400/20 to-purple-500/20 blur-3xl -z-10 pointer-events-none transition-opacity duration-500 dark:from-blue-500/10 dark:to-purple-600/10" />
      <div className="absolute top-[40%] left-[-15%] w-[600px] h-[600px] rounded-full bg-gradient-to-tr from-cyan-400/15 to-teal-500/15 blur-3xl -z-10 pointer-events-none dark:from-cyan-500/5 dark:to-teal-600/5" />
      <div className="absolute bottom-[10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-gradient-to-br from-indigo-400/15 to-pink-500/15 blur-3xl -z-10 pointer-events-none dark:from-indigo-500/5 dark:to-pink-600/5" />

      {/* Header */}
      <header className={`flex justify-between items-center py-4 px-6 md:px-12 sticky top-0 z-50 transition-colors backdrop-blur-md border-b ${isDark ? 'bg-slate-950/80 border-slate-800' : 'bg-white/80 border-slate-100'}`}>
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <img 
            alt="DayFlow Logo" 
            className="h-10 w-auto object-contain" 
            src="/logo.png" 
          />
        </div>
        
        {/* Right side controls */}
        <div className="flex items-center gap-4">
          {isLoggedIn ? (
            <button 
              onClick={onGoToDashboard}
              className="inline-flex justify-center items-center px-5 py-2 rounded-lg bg-[#604058] hover:bg-[#4d3346] text-white font-bold transition-all shadow-sm cursor-pointer border-none text-xs"
            >
              Go to Dashboard
            </button>
          ) : (
            <>
              <button 
                onClick={onSignIn}
                className={`text-xs font-bold bg-transparent border-none cursor-pointer px-2 transition-colors ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'}`}
              >
                Sign in
              </button>
              <button 
                onClick={onStartNow}
                className="inline-flex justify-center items-center px-5 py-2 rounded-lg bg-[#604058] hover:bg-[#4d3346] text-white font-bold transition-all shadow-sm cursor-pointer border-none text-xs"
              >
                Start now
              </button>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 pt-24 pb-20 px-6 max-w-6xl mx-auto text-center flex flex-col items-center overflow-visible">
        {/* Heading */}
        <h1 className={`text-4xl md:text-6xl font-black tracking-tight leading-[1.1] mb-6 max-w-4xl ${isDark ? 'text-white' : 'text-slate-900'}`}>
          Streamline Your Workforce <br className="hidden md:inline" />
          <span className="bg-[#604058] bg-clip-text text-transparent">with DayFlow</span>
        </h1>

        {/* Subheading */}
        <p className={`text-lg md:text-xl font-medium max-w-2xl mb-10 leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-650'}`}>
          A unified workspace solution for employee directory tracking, real-time clock-in/out records, and automated time-off approvals. Built for modern teams.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center w-full sm:w-auto">
          {isLoggedIn ? (
            <button 
              onClick={onGoToDashboard}
              className="w-full sm:w-auto inline-flex justify-center items-center px-8 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-850 text-white dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 font-bold transition-all shadow-md hover:shadow-lg hover:scale-102 border-none cursor-pointer text-sm"
            >
              Go to Dashboard
            </button>
          ) : (
            <button 
              onClick={onStartNow}
              className="w-full sm:w-auto inline-flex justify-center items-center px-8 py-3.5 rounded-xl bg-[#604058] hover:bg-[#4d3346] text-white font-bold transition-all shadow-md hover:shadow-lg hover:scale-102 border-none cursor-pointer text-sm"
            >
              Start now - It's free
            </button>
          )}
          
          <button 
            onClick={() => scrollSection('features')}
            className={`w-full sm:w-auto inline-flex justify-center items-center px-8 py-3.5 rounded-xl font-bold transition-all border cursor-pointer text-sm ${isDark ? 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800/80 hover:text-white' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'}`}
          >
            Learn features
          </button>
        </div>

        {/* Floating Dashboard Mockup Overlay */}
        <div className="mt-16 w-full max-w-4xl relative">
          
          {/* Main Visual Placeholder Card */}
          <div className={`w-full aspect-[16/9] rounded-2xl border shadow-2xl overflow-hidden flex flex-col relative ${isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-slate-50/50 border-slate-200/80'}`}>
            <div className={`px-4 py-3 border-b flex items-center gap-1.5 ${isDark ? 'border-slate-800 bg-slate-950/40' : 'border-slate-200 bg-slate-100/40'}`}>
              <div className="w-3 h-3 rounded-full bg-red-400"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
              <div className="w-3 h-3 rounded-full bg-green-400"></div>
              <div className={`h-4 w-40 rounded-full ml-4 ${isDark ? 'bg-slate-850' : 'bg-slate-200'}`} />
            </div>
            <div className="flex-1 p-6 md:p-10 flex flex-col justify-center items-center relative overflow-hidden bg-gradient-to-br from-[#604058]/5 to-transparent">
              <span className="text-6xl md:text-8xl opacity-10 absolute font-serif select-none top-4 left-6">“</span>
              <p className={`text-xl md:text-2xl font-serif italic text-center max-w-3xl leading-relaxed relative z-10 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                "Simplify attendance log calculations, manage employee leaves transparently, and streamline workflows with ease."
              </p>
              <div className="mt-6 flex flex-col items-center">
                <span className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Odoo Hackathon Project</span>
                <span className="text-xs text-slate-500 mt-1">Built with React, Tailwind & Framer Motion</span>
              </div>
            </div>
          </div>

          {/* Floating Review Card Overlay */}
          <div className="absolute top-[-30px] right-[4%] md:right-[6%] w-[260px] md:w-[320px] rounded-2xl border shadow-xl p-5 md:p-6 backdrop-blur-md transition-all hover:-translate-y-1 hover:shadow-2xl z-20 text-left bg-white/90 border-slate-100 text-slate-700 dark:bg-slate-950/90 dark:border-slate-850 dark:text-slate-300">
            <div className="flex gap-0.5 text-amber-400 mb-2.5">
              {[...Array(5)].map((_, i) => (
                <svg key={i} className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <p className="text-xs md:text-sm font-medium leading-relaxed italic mb-4">
              "The check-in/out logging gives us a clean snapshot of daily presence. Clocking hours is now a single-click task."
            </p>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-slate-150 text-slate-700 font-extrabold flex items-center justify-center text-xs dark:bg-slate-800 dark:text-slate-200">
                SC
              </div>
              <div>
                <h4 className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Sarah Chen</h4>
                <p className="text-[10px] text-slate-500 font-semibold">CEO at TechStart</p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Partners Section (Orbital Animation) */}
      <section className={`py-12 border-y overflow-hidden relative ${isDark ? 'bg-slate-950/40 border-slate-900' : 'bg-slate-50/50 border-slate-100'}`}>
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-xs font-bold tracking-widest uppercase text-slate-400 mb-8">Supported Stacks & Integrations</h2>
          
          <OrbitImages
            images={partnerIcons}
            shape="ellipse"
            radiusX={340}
            radiusY={80}
            rotation={-6}
            duration={25}
            itemSize={64}
            responsive={true}
            radius={150}
            direction="normal"
            showPath={true}
            paused={false}
          >
            <div className="w-16 h-16 rounded-full bg-white border border-gray-200 flex items-center justify-center p-2.5 shadow-lg backdrop-blur-md relative overflow-hidden">
              <img src="/logo.png" alt="DayFlow" className="w-full h-full object-contain relative z-10" />
              <div className="absolute inset-0 bg-[#604058]/5 animate-ping rounded-full" />
            </div>
          </OrbitImages>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className={`text-sm font-bold tracking-widest uppercase text-[#604058] dark:text-purple-400 mb-3`}>DayFlow Features</h2>
          <h3 className={`text-3xl md:text-5xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Everything you need to <br className="hidden md:inline" />
            manage your workforce in one place.
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[
            {
              icon: <Users className="w-6 h-6 text-white" />,
              title: "Interactive Employee Directory",
              desc: "Manage team directory records in an elegant grid. View custom profiles, contact info, status badges (Present, Absent, Leave), and search instantly.",
              bg: "bg-purple-500"
            },
            {
              icon: <ClipboardList className="w-6 h-6 text-white" />,
              title: "Attendance Check-In / Out",
              desc: "Enable real-time check-in and check-out widgets for employees. Calculate exact working hours, log histories, and monitor live attendance statuses.",
              bg: "bg-emerald-500"
            },
            {
              icon: <Calendar className="w-6 h-6 text-white" />,
              title: "Time-Off & Leave Management",
              desc: "Apply for leaves (Sick, Casual, Annual) directly. Managers receive pending request notifications to approve/reject with admin comments.",
              bg: "bg-amber-500"
            },
            {
              icon: <ShieldCheck className="w-6 h-6 text-white" />,
              title: "Role-Based Access Portals",
              desc: "Tailored portal interfaces for HR admins (full directory adjustments, leave decisions) and standard Employees (personal profiles, clock-ins).",
              bg: "bg-indigo-500"
            }
          ].map((feat, i) => (
            <div key={i} className={`p-8 rounded-2xl border transition-all duration-300 hover:shadow-lg flex gap-6 ${isDark ? 'bg-slate-900/40 border-slate-800 text-slate-300' : 'bg-slate-50/50 border-slate-200/60 text-slate-700'}`}>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${feat.bg}`}>
                {feat.icon}
              </div>
              <div>
                <h4 className={`text-lg font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>{feat.title}</h4>
                <p className="text-sm leading-relaxed font-medium">{feat.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 px-6 max-w-6xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
          {[
            { value: '10K+', label: 'Employees Tracked' },
            { value: '99.99%', label: 'System Uptime' },
            { value: '500K+', label: 'Check-ins Completed' },
            { value: '100%', label: 'HR Efficiency Boost' }
          ].map((stat, i) => (
            <div key={i} className="text-center">
              <span className={`block text-4xl md:text-6xl font-black mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>{stat.value}</span>
              <span className="text-xs md:text-sm font-bold tracking-wider text-slate-500 uppercase">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className={`py-24 border-t ${isDark ? 'bg-slate-950/20 border-slate-900' : 'bg-slate-50/30 border-slate-100'}`}>
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2 className={`text-3xl md:text-4xl font-extrabold tracking-tight mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Loved by Teams Worldwide
          </h2>
          <p className="text-slate-500 font-medium max-w-lg mx-auto mb-16 text-sm md:text-base">
            Join thousands of companies that trust DayFlow to align their workforce.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <div 
                key={i} 
                className={`p-6 rounded-2xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-lg text-left flex flex-col justify-between ${isDark ? 'bg-slate-900/60 border-slate-800 text-slate-300' : 'bg-white border-slate-100 text-slate-700'}`}
              >
                <div>
                  <div className="flex gap-0.5 text-amber-400 mb-4">
                    {[...Array(t.stars)].map((_, idx) => (
                      <svg key={idx} className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <p className="text-sm leading-relaxed mb-6 font-medium">"{t.quote}"</p>
                </div>

                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-full font-extrabold flex items-center justify-center text-xs ${t.avatarBg}`}>
                    {t.avatarInitials}
                  </div>
                  <div>
                    <h4 className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{t.name}</h4>
                    <p className="text-[10px] text-slate-500 font-semibold">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-24 px-6 max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h2 className={`text-3xl md:text-4xl font-extrabold tracking-tight mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>FAQ</h2>
          <p className="text-slate-500 font-medium text-sm md:text-base">Frequently asked questions about managing your team on DayFlow.</p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, i) => {
            const isOpen = faqOpenIndex === i;
            return (
              <div 
                key={i} 
                className={`rounded-xl border transition-all ${isDark ? 'bg-slate-900/40 border-slate-800/80' : 'bg-slate-50/50 border-slate-200/60'}`}
              >
                <button 
                  onClick={() => toggleFAQ(i)}
                  className={`w-full px-6 py-4 flex justify-between items-center text-left font-bold text-sm md:text-base transition-colors bg-transparent border-none cursor-pointer outline-none ${isDark ? 'text-white hover:text-indigo-400' : 'text-slate-850 hover:text-indigo-600'}`}
                >
                  <span>{faq.question}</span>
                  <svg className={`w-5 h-5 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {isOpen && (
                  <div className={`px-6 pb-5 text-xs md:text-sm leading-relaxed font-medium transition-all ${isDark ? 'text-slate-400' : 'text-slate-650'}`}>
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-900 py-16 px-6 md:px-12 text-slate-400 transition-colors">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between gap-12 mb-12">
          
          {/* Brand Info */}
          <div className="max-w-xs text-left">
            <div className="flex items-center justify-center gap-2 mb-4 bg-white border border-gray-200 rounded-xl w-[60px] h-[40px]">
              <img 
                alt="DayFlow Logo" 
                className="h-8 w-auto object-contain" 
                src="/logo.png" 
              />
            </div>
            <p className="text-xs leading-relaxed font-medium text-slate-400">
              Simplify your team directory, track attendance records automatically, and manage leave applications. Designed for modern workforces.
            </p>
          </div>

          {/* Quick Links */}
          <div className="flex gap-16 md:gap-24 text-left">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider mb-4 text-white">Quick Links</h4>
              <ul className="space-y-3 text-xs font-semibold p-0 m-0 list-none">
                <li><button onClick={() => scrollSection('features')} className="hover:text-purple-400 transition-colors bg-transparent border-none p-0 cursor-pointer text-slate-400 font-semibold">Features</button></li>
                <li><button onClick={() => scrollSection('testimonials')} className="hover:text-purple-400 transition-colors bg-transparent border-none p-0 cursor-pointer text-slate-400 font-semibold">Testimonials</button></li>
                <li><button onClick={onStartNow} className="hover:text-purple-400 transition-colors bg-transparent border-none p-0 cursor-pointer text-slate-400 font-semibold">Get Started</button></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center pt-8 border-t border-slate-900 gap-4">
          <span className="text-[11px] font-semibold text-slate-500">© 2026 DayFlow. All rights reserved.</span>
          <span className="text-[11px] font-bold text-slate-400 hover:text-white transition-colors cursor-pointer">#BuildingInPublic</span>
        </div>
      </footer>

    </div>
  );
};

export default LandingPage;
