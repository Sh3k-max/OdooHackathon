import React from 'react';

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
  return (
    <div className="w-full min-h-screen bg-white text-[#334155] antialiased selection:bg-[#604058]/15 selection:text-[#604058] relative overflow-hidden font-sans text-left">
      
      {/* Import Caveat Font for Handwriting Tagline */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@700&display=swap');
        .handwriting {
          font-family: 'Caveat', cursive;
        }
      `}</style>

      {/* BEGIN: Header */}
      <header className="flex justify-between items-center py-4 px-6 border-b border-gray-100 bg-white sticky top-0 z-50">
        <div className="flex items-center">
          <img 
            alt="Odoo Logo" 
            className="h-8 w-auto object-contain cursor-pointer" 
            src="/logo.png" 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          />
        </div>
        
        <div className="flex items-center gap-4">
          {isLoggedIn ? (
            <button 
              onClick={onGoToDashboard}
              className="inline-flex justify-center items-center px-6 py-2.5 rounded-md bg-[#604058] hover:bg-[#4d3346] text-white font-medium transition duration-200 cursor-pointer border-none text-xs"
            >
              Go to Dashboard
            </button>
          ) : (
            <>
              <button 
                onClick={onSignIn}
                className="text-xs font-bold text-gray-500 hover:text-gray-900 transition-colors bg-transparent border-none cursor-pointer px-2"
              >
                Sign in
              </button>
              <button 
                onClick={onStartNow}
                className="inline-flex justify-center items-center px-6 py-2 rounded-md bg-[#604058] hover:bg-[#4d3346] text-white font-medium transition duration-200 cursor-pointer border-none text-xs"
              >
                Start now - It's free
              </button>
            </>
          )}
        </div>
      </header>
      {/* END: Header */}

      {/* BEGIN: Hero Section */}
      <section className="text-center pt-16 pb-12 px-4 max-w-4xl mx-auto relative overflow-hidden">
        <h1 className="text-5xl md:text-6xl font-extrabold leading-tight tracking-tight mb-6 text-gray-900">
          All your business on<br />
          <span className="relative z-10 inline-block px-1">
            <span className="relative z-10">one platform</span>
            {/* Hand-drawn highlight */}
            <span className="absolute inset-x-0 bottom-1.5 h-3 bg-amber-200/80 -z-10 rounded-sm transform -rotate-1"></span>
          </span>.
        </h1>
        
        <h2 className="text-3xl md:text-4xl font-medium text-gray-700 mb-10 handwriting relative inline-block">
          Simple, efficient, yet <span className="relative z-10">affordable<span className="absolute inset-x-0 bottom-0.5 h-1 bg-sky-300 -z-10"></span></span>!
        </h2>
        
        <div className="flex flex-col sm:flex-row justify-center gap-4 items-center">
          <button 
            onClick={onStartNow}
            className="w-full sm:w-auto inline-flex justify-center items-center px-8 py-3 rounded-md bg-[#604058] hover:bg-[#4d3346] text-white font-medium transition duration-200 cursor-pointer border-none shadow-md hover:shadow-lg"
          >
            Start now - It's free
          </button>
          <button 
            onClick={onStartNow}
            className="w-full sm:w-auto inline-flex justify-center items-center px-8 py-3 rounded-md border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition duration-200 bg-white cursor-pointer"
          >
            Meet an advisor
          </button>
        </div>
      </section>
      {/* END: Hero Section */}

      {/* BEGIN: App Grid Area Background */}
      <div className="bg-slate-50 rounded-t-[3rem] pt-12 pb-24 relative mt-8 border-t border-gray-150">
        
        {/* Event Banner */}
        <div className="max-w-2xl mx-auto mb-12 px-4">
          <div className="bg-white rounded-full shadow-sm border border-gray-100 p-2 flex items-center justify-between text-sm px-4">
            <div className="flex items-center gap-2 flex-wrap">
              <img 
                alt="India Flag" 
                className="rounded-full w-6 h-6 object-cover" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuC767Q5tn_fdqIxij52T5zGhYgN2-NbFux401VHAfJduubaoSko-MDzym7jzqgIQAAzTr2AcppscQ9x1CsrHpqnFqk4s1VUbUPWlnec5VrmiTFh4qDgKRYhrYGIGI9oJhRU8QkuBrrS57NJ_IcEYT5UrP9B6UwSmtP96LwXgM5tbxASZw9-mvgn3Om66YNnL4UQBHoKJJ96WCBHYPQ1TFThY4W479pTzyPx-txQqsF48p2sgI4krMakQA" 
              />
              <span className="font-semibold text-gray-700">Odoo Developer's Forum Day 2026</span>
              <span className="text-gray-400 font-normal">|</span>
              <span className="text-gray-500">Sep 11, 2026</span>
            </div>
            <button 
              onClick={onStartNow}
              className="text-[#604058] font-bold hover:underline cursor-pointer bg-transparent border-none"
            >
              Register →
            </button>
          </div>
        </div>

        {/* BEGIN: App Grid */}
        <section className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-6 md:gap-10 text-center">
            
            {/* App Item 1: Accounting */}
            <div className="flex flex-col items-center group cursor-pointer" onClick={onStartNow}>
              <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center mb-3 group-hover:-translate-y-1 transition-transform duration-200">
                <img alt="Accounting" className="w-10 h-10" src="https://lh3.googleusercontent.com/aida-public/AB6AXuB7mdg7hqErfhOhvfwgKQSYSXT07peI4wIjT7NWTihs7oK7cKwLQ_wK7Zw9iWZVg-OYZYZAvBOQl_cYOuBcQIGniCcqkwyq9NRIG7begoiSlZQjSMOq-YmvkWpC5oK8mC-LIWMiiikyZ5tzSGeMc9wzELrRydmKMANiq0YwnTWxBLqDxMIsXBpEHSJh3vEaEvH0ZJdzECh3OtDjmLlxAJWQbtR8qHzktHpNfmrQ_lDfgl9R_t5OwCeI5g" />
              </div>
              <span className="text-xs font-semibold text-gray-600">Accounting</span>
            </div>

            {/* App Item 2: Knowledge */}
            <div className="flex flex-col items-center group cursor-pointer" onClick={onStartNow}>
              <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center mb-3 group-hover:-translate-y-1 transition-transform duration-200">
                <img alt="Knowledge" className="w-10 h-10" src="https://lh3.googleusercontent.com/aida-public/AB6AXuD9m6Lz1LV961q2ARIObcGmE3P_2wTJ7nshY-Oy-6s5Oro3pHNpHD5wXt46tmZbiHOMCdzuLDVLn3Xl62hGKIP2eBSrxQsKJEOO9s-P0MBQDN-Pw5duQph0nDXIC1PW8HBqOSl2qx9Gi1DEPac6btmpVOv2d8tLMLc2M2w-lexuqMiFi2EuKidiA1_a472Vszkug4SAAIiAeMWpalxwpqp8Dp4qUPjBoSJN7c8dEVqKxKMThOmXlRr1RQ" />
              </div>
              <span className="text-xs font-semibold text-gray-600">Knowledge</span>
            </div>

            {/* App Item 3: Sign */}
            <div className="flex flex-col items-center group cursor-pointer" onClick={onStartNow}>
              <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center mb-3 group-hover:-translate-y-1 transition-transform duration-200">
                <img alt="Sign" className="w-10 h-10" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDFgxN3M-tz5FO7KIKruiCscmVErZ6DGSdmFxXv_EY5pq5d4jRM9WzuAJmOSaNOxS3w2wplf9hw_MWR3Ery2ZM_67CINWvEAdw1JZeF6c4A_dPgR7SAE9o64ZGLEEwWJm8d19ahBmK4e54zkn2kTqyJoglDxqLjfyB-nQYdHWDtIw3I3IQt12oznC42iEYtaAe7_FWD_hIjv-hsSOez3_Pe4r8BzfepmOXwujIixeEj8Tu9cDaJkHFYoA" />
              </div>
              <span className="text-xs font-semibold text-gray-600">Sign</span>
            </div>

            {/* App Item 4: CRM */}
            <div className="flex flex-col items-center group cursor-pointer" onClick={onStartNow}>
              <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center mb-3 group-hover:-translate-y-1 transition-transform duration-200">
                <img alt="CRM" className="w-10 h-10" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBjzEwYzZA-lsnC1SwBfSmeDGc5Z_gpFricplOrcJHrSllDaGdgJzCczimjcxHmYegGBw0xCiw_SKrqRV5e9nUJxCzXCRXocIwmb6yWKcFd8I7Y4XgH_7mhyMAtIYvzBn-YH3gDn2B7OF4EQso_kEbXwFjzM9utA-Yhgpg-xSce62_3CdUaS-nDlfmWOglzUQyY2iB0DtZezmNgSK7V7C0vOjs576DUru_cKJUcMotJt4QiXcM3NgGDHw" />
              </div>
              <span className="text-xs font-semibold text-gray-600">CRM</span>
            </div>

            {/* App Item 5: Studio */}
            <div className="flex flex-col items-center group cursor-pointer" onClick={onStartNow}>
              <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center mb-3 group-hover:-translate-y-1 transition-transform duration-200">
                <img alt="Studio" className="w-10 h-10" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDxQW6Y1-UgHPfKJBt4ZcJbrrdliuVJPza9UCUeudG09zArOazgvvoSGCFQZmA0UZ2VAbI1PMZXXaiv6xV-etXe7l4-5zVSnaccKx01UUyCjbAddHxPbTknWY47ibHow_d8clZHOMxMOJEARiT0xXWFlSbHyuvL3yTldFxtTxml8WmAtFO5xkCGbfzBATRbszexaCmJG6LWE-PrXgFYTU5qLZSoOfpwPT2P2gGbR8x3uMKE02QhExr84A" />
              </div>
              <span className="text-xs font-semibold text-gray-600">Studio</span>
            </div>

            {/* App Item 6: Subscriptions */}
            <div className="flex flex-col items-center group cursor-pointer" onClick={onStartNow}>
              <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center mb-3 group-hover:-translate-y-1 transition-transform duration-200">
                <img alt="Subscriptions" className="w-10 h-10" src="https://lh3.googleusercontent.com/aida-public/AB6AXuArNdmUuJvboI-3mWnfX81G5LQNU90r48uMBRXF0_yMzB4w7hamBQkhpsx4liqbztGr9NX5kL4u54EliIhD39fycqQk2GZ5m1Ae9Ayz7mxTu2leRyASXJNTPCY9QDkQharNzP2KWTRmM9yTk8IJf2Z9neqYCvuUwnVcok8DOl73u1CQZLqUyg-IADy01ZOrfoXp9e8vwuXLvyGZsdJxsnRCTWIrGdH9HrvmFg9yxuzsvQp4U_GpjgmLlw" />
              </div>
              <span className="text-xs font-semibold text-gray-600">Subscriptions</span>
            </div>

            {/* App Item 7: AI */}
            <div className="flex flex-col items-center group cursor-pointer" onClick={onStartNow}>
              <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center mb-3 group-hover:-translate-y-1 transition-transform duration-200">
                <img alt="AI" className="w-10 h-10" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCPQ8ZOvBoMbmmpCg9YR0r7LN--zYzr9YURZmj8PXjvTKg_A34yy9kKYti6hcj_4eIDKtTYjWHLfh25N9UGm-2HfFWzczNeRcBhOx6-Q9tP-82gvJ6lPQZShN-Jp1ATNHqf04jzbT3o__2a9UDTl8WBanKypF7rWaaMUyMz1YLa7l09WUsAhY914RbeOeTJH5NSaSC6lG0sgZdwTo_Qr1uHBLQpf0DmOhdc2VvTHK_wsZZcj_aeOEabhw" />
              </div>
              <span className="text-xs font-semibold text-gray-600">AI</span>
            </div>

            {/* App Item 8: Point of Sale */}
            <div className="flex flex-col items-center group cursor-pointer" onClick={onStartNow}>
              <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center mb-3 group-hover:-translate-y-1 transition-transform duration-200">
                <img alt="Point of Sale" className="w-10 h-10" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAyZ-yx4nCf3pAZP1ZtgpRWKx11yZ1vSQFiNrSBkDWjOuTI25CC9Ithlt_y2AGdODF5UNnaPyQHn0Jw0BPv3yFWShUVJYqW84W0yZhVQPhI_Ql6QTBV0oNjKCffFPOIYTeDEpcgZPi0C0L2hqVvB1kza5AtNrUEJgek02bYV9ym6jHjvLnr3Q2S6hgV8Fr6DJIrNKcZzoqkhc-gPrteAnyG1Z8ki4Z32bWVg-GYu0paDgAomUHmUgjSyQ" />
              </div>
              <span className="text-xs font-semibold text-gray-600">Point of Sale</span>
            </div>

          </div>

          <div className="text-right mt-8">
            <button 
              onClick={onStartNow}
              className="text-[#604058] font-bold hover:underline inline-flex items-center text-sm bg-transparent border-none cursor-pointer"
            >
              View all Apps 
              <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M14 5l7 7m0 0l-7 7m7-7H3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
              </svg>
            </button>
          </div>
        </section>
        {/* END: App Grid */}

        {/* BEGIN: Value Proposition Text */}
        <section className="max-w-3xl mx-auto px-6 mt-16 text-center lg:text-left">
          <p className="text-xl md:text-2xl text-gray-800 leading-relaxed font-semibold mb-6">
            <strong className="font-black text-gray-950">Imagine a vast collection of business apps at your disposal.</strong> Got something to improve? There is an app for that. No complexity, no cost, just a one-click install.
          </p>
          <p className="text-gray-500 text-base leading-relaxed font-medium">
            Each app simplifies a process and empowers more people. Imagine the impact when everyone gets the right tool for the job, tailored with native AI.
          </p>
        </section>
        {/* END: Value Proposition Text */}

      </div>
      {/* END: App Grid Area Background */}

      {/* BEGIN: Main Features Area */}
      <main className="bg-white relative z-10">
        
        {/* Testimonial Quote Bubble */}
        <div className="max-w-4xl mx-auto flex justify-center -mt-10 relative z-15 px-4">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 flex items-start gap-4 max-w-lg transform rotate-[-2deg]">
            <div className="w-12 h-12 bg-amber-400 rounded-full flex-shrink-0 flex items-center justify-center overflow-hidden border-2 border-white shadow">
              <img alt="Bill McDermott" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDTq7frGFRjYenkNcFNVDwNFC4sT8QV3m32YbJHbVAeJdA2gqwT9iLzbrt3zcNrrISJ1__30i2RL66g60WAEvXjFg7Peuk_aXKvaJiz0Gq2imRFPyLirnDs0dJilbHm6jPQhjk8IJMaWvxc4w7WTTUlHYD_e1YhsjXLvvfzC6Arz5Lesy9wBCjsWhllAQ-R0Wt6joHga1hMUTyTxORxSB4cX7D2yOICFjrCUzwavA7LEO-ynS4mba7mig" />
            </div>
            <div className="text-left">
              <p className="italic text-gray-700 mb-2 font-serif text-sm leading-relaxed">"If you simplify everything, you can do anything!"</p>
              <p className="text-xs text-gray-500 font-bold">- Bill McDermott, former CEO of SAP</p>
            </div>
          </div>
        </div>

        {/* Feature 1: Quality of Work */}
        <section className="py-24 px-6 max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 handwriting relative inline-block">
              <span className="relative z-10">
                <span className="text-red-500">Level up</span> your quality of{" "}
                <span className="relative z-10">
                  work
                  <span className="absolute inset-x-0 bottom-1.5 h-2 bg-teal-400 -z-10 rounded"></span>
                </span>
              </span>
            </h2>
          </div>

          <div className="relative rounded-2xl shadow-2xl overflow-hidden border border-gray-200 bg-white">
            {/* Mockup Header */}
            <div className="bg-gray-100 border-b border-gray-200 px-4 py-3 flex items-center gap-4">
              <div className="flex gap-1.5 shrink-0">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
              </div>
              <div className="flex space-x-4 text-xs font-semibold text-gray-500">
                <span className="text-gray-850 border-b-2 border-[#604058] pb-1">Website</span>
                <span>Sales</span>
                <span>Project</span>
                <span>Planning</span>
              </div>
            </div>

            {/* Mockup Body */}
            <img alt="Odoo UI Mockup" className="w-full h-auto block" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCM5mmREiGY6bnl4QFd3kACJJl68JD9o7ypICu63QcRZKq3dzzsrL76iwaQOjllHezTRsVeIMEFn4SsBiLHnPFFDoaatUv4zSbauIshhL3HKVto3I1D9APeKYtJqNcRlFqa_yYUhZyQygAXvNM4ndQKSE2khdtxbORPiOexOzD6L4qUtszRxv2YbePKVES4QuScPwJeShOzuibIuOo11LVRfh9CT9snvGNuPKfr1jMmTZs59oWbN6IjkQ" />
          </div>

          <div className="flex justify-center mt-6 gap-2">
            <span className="w-8 h-2 rounded-full bg-[#604058]"></span>
            <span className="w-2 h-2 rounded-full bg-gray-300"></span>
          </div>
        </section>

        {/* Feature 2: Productivity */}
        <section className="py-24 px-6 max-w-5xl mx-auto bg-slate-50 rounded-[3rem] border border-gray-150 relative">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 handwriting relative inline-block">
              Optimized for <span className="relative z-10">productivity<span className="absolute inset-x-0 bottom-1.5 h-2 bg-yellow-300 -z-10 rounded"></span></span>
            </h2>
          </div>

          <div className="relative">
            <img alt="Productivity UI Mockup" className="w-full h-auto rounded-2xl shadow-xl border border-gray-200" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCTS2c5y3vfuXa6mPZYv4gPWSYLIe3GK5WPcfEZxeyqD6LdpwseJXbaWG3DEonLHgaD4CQuXlLwPRYpMjniCrJbde6FOG2s1Cjpg_HTmcTwegAVy3ZqbqLKEn_IBpYorvhxAGxaYP6wAabJ4jVEIl-kJ__xb4pxlfmKJQeHGUrJTnCmdXrfHNyCE6xFhTCzvPkP7Uw5AMzgrFeNfPSpGlHfsN2U_yQaovgBKVU1qngVEOvYu-6Bzym3XQ" />
          </div>

          <div className="mt-16 max-w-3xl mx-auto text-center">
            <p className="text-lg text-gray-700 leading-relaxed mb-8">
              <strong className="font-bold text-gray-900">Experience true speed,</strong> reduced data entry, smart AI, and a fast UI. All operations are done in less than 90ms - faster than a blink.
            </p>
            
            <div className="inline-flex flex-col items-center">
              <svg className="w-6 h-6 text-[#604058] mb-2 transform rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M19 14l-7 7m0 0l-7-7m7 7V3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
              </svg>
              <button 
                onClick={onStartNow}
                className="text-[#604058] font-bold handwriting text-xl hover:underline flex items-center gap-2 bg-transparent border-none cursor-pointer"
              >
                <span className="w-6 h-6 rounded-full border border-[#604058] flex items-center justify-center text-sm font-sans">▶</span>
                Compare with SAP
              </button>
            </div>
          </div>
        </section>

      </main>
      {/* END: Main Features Area */}

      {/* BEGIN: Enterprise Section */}
      <section className="py-24 px-6 bg-slate-50 border-t border-gray-150">
        <div className="max-w-5xl mx-auto text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 handwriting relative inline-block leading-tight">
            Enterprise <span className="relative z-10">software<span className="absolute inset-0 border-2 border-teal-400 rounded-full transform rotate-2 scale-110 -z-10"></span></span><br />
            done <span className="relative z-10">right<span className="absolute inset-x-0 bottom-0 h-1 bg-blue-500 -z-10"></span></span>.
          </h2>
        </div>

        <div className="max-w-4xl mx-auto space-y-6 text-left">
          
          {/* Info Block 1 */}
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Open source</h3>
            <p className="text-gray-500 mb-4 leading-relaxed font-medium text-sm">
              Behind the technology is a community of 100k+ developers collaborating worldwide. We're united by the spirit of open source, and a common vision: "to transform companies, empower employees".
            </p>
            <p className="text-gray-500 mb-6 font-medium text-sm">
              Odoo is available in two editions:<br />
              • <strong>Community:</strong> Open Source, 100% free.<br />
              • <strong>Enterprise:</strong> extra apps, infrastructure and professional services.
            </p>
            <button 
              onClick={onStartNow}
              className="inline-block px-6 py-2.5 bg-[#604058] hover:bg-[#4d3346] text-white rounded-md text-xs font-bold transition-colors border-none cursor-pointer"
            >
              Compare Editions
            </button>
          </div>

          {/* Info Block 2 */}
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-xl font-bold text-gray-900 mb-4">No corporate bullshit</h3>
            <p className="text-gray-600 italic font-serif leading-relaxed text-sm">
              "With most systems, you get 70% of what you hoped. With Odoo, you get more than what you expected. You, guys, will transform the market." - Anonymous competitor
            </p>
          </div>

        </div>
      </section>
      {/* END: Enterprise Section */}

      {/* BEGIN: Footer Area */}
      <footer className="bg-slate-900 text-white pt-16 pb-8">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 mb-12 text-left">
          <div>
            <h4 className="font-bold mb-4 text-white uppercase text-xs tracking-wider">Community</h4>
            <ul className="space-y-2 text-xs text-gray-400 font-medium list-none p-0 m-0">
              <li><a className="hover:text-white transition-colors" href="#hero">Tutorials</a></li>
              <li><a className="hover:text-white transition-colors" href="#hero">Documentation</a></li>
              <li><a className="hover:text-white transition-colors" href="#hero">Forum</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4 text-white uppercase text-xs tracking-wider">Services</h4>
            <ul className="space-y-2 text-xs text-gray-400 font-medium list-none p-0 m-0">
              <li><a className="hover:text-white transition-colors" href="#hero">Odoo.sh Hosting</a></li>
              <li><a className="hover:text-white transition-colors" href="#hero">Support</a></li>
            </ul>
          </div>
        </div>
        
        <div className="text-center text-gray-500 text-xs border-t border-slate-800 pt-8 mt-8">
          Website made with <strong className="text-white">odoo</strong>
        </div>
      </footer>
      {/* END: Footer Area */}

    </div>
  );
};
