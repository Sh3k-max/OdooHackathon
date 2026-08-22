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
    <div className="w-full min-h-screen bg-slate-50 text-[#1A1A1A] antialiased selection:bg-[#604058]/15 selection:text-[#604058] relative overflow-hidden font-sans text-left">
      
      {/* Mesh Background Overlay */}
      <div className="absolute inset-0 bg-gradient-mesh pointer-events-none opacity-60 z-0" />

      {/* BEGIN: Header */}
      <header className="fixed top-0 w-full z-50 py-6 bg-white/80 backdrop-blur-md shadow-sm transition-all duration-300" id="navbar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-10">
            {/* Logo */}
            <div className="flex-shrink-0 flex items-center">
              <a className="text-2xl font-black tracking-tighter text-gray-900" href="#">SKINNY.</a>
            </div>
            
            {/* Desktop Nav */}
            <nav className="hidden md:flex space-x-10">
              <a className="text-base font-semibold text-[#604058] border-b-2 border-[#604058] pb-1" href="#hero">Home</a>
              <a className="text-base font-medium text-gray-500 hover:text-gray-900 transition-colors" href="#features">Product</a>
              <a className="text-base font-medium text-gray-500 hover:text-gray-900 transition-colors" href="#stocks">Shop</a>
              <a className="text-base font-medium text-gray-500 hover:text-gray-900 transition-colors" href="#materials">Contact</a>
            </nav>

            {/* CTA / Reseller Button */}
            <div className="flex items-center gap-3">
              {isLoggedIn ? (
                <button 
                  onClick={onGoToDashboard}
                  className="inline-flex items-center justify-center px-5 py-2.5 bg-[#604058] hover:bg-[#4d3346] text-white text-xs font-bold rounded-full shadow-sm transition-all cursor-pointer"
                >
                  Go to Dashboard
                </button>
              ) : (
                <>
                  <button 
                    onClick={onSignIn}
                    className="text-xs font-bold text-gray-600 hover:text-[#604058] transition-colors px-2"
                  >
                    Sign in
                  </button>
                  <button 
                    onClick={onStartNow}
                    className="inline-flex items-center justify-center px-6 py-2.5 border border-gray-300 rounded-full text-xs font-bold text-gray-700 bg-white hover:bg-gray-50 transition-all cursor-pointer"
                  >
                    Be a reseller
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>
      {/* END: Header */}

      {/* BEGIN: Hero Section */}
      <section id="hero" className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="lg:grid lg:grid-cols-12 lg:gap-8 items-center">
            
            {/* Text Content */}
            <div className="sm:text-center md:max-w-2xl md:mx-auto lg:col-span-6 lg:text-left">
              <h1 className="text-5xl tracking-tight font-extrabold text-gray-900 sm:text-6xl md:text-7xl lg:text-[80px] leading-[1.1] uppercase">
                <span className="block">CUSTOM SKIN</span>
                <span className="block">FOR YOUR</span>
                <span className="block">
                  CARD <span className="text-[#604058] text-6xl align-top leading-none">✦</span>
                </span>
              </h1>
              <p className="mt-6 text-lg text-gray-500 sm:max-w-xl sm:mx-auto lg:mx-0 font-medium">
                Upload your photo and get your custom<br />
                skin for your card only <span className="font-bold text-gray-900">$10.</span>
              </p>
              
              <div className="mt-8 sm:max-w-lg sm:mx-auto sm:text-center lg:text-left lg:mx-0 flex items-center space-x-4">
                <div className="flex -space-x-3">
                  <img alt="User 1" className="inline-block h-10 w-10 rounded-full ring-2 ring-white object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuC8_g-CvvKTydqpEEQ1hNQ8Ap4pBwrJTT17_NMV3hBtNaksdDPXfnoXfSBmFiJADBIupqQAYX8pXfAxfVYaVRH-JDnR5Vn8JtYRrK-hi9wYTU7QuZISfWkHuRqZjrMcJZHpDBJPWliSX4FeOF_zV90RHjn7ggZQJv41Vyuh-e3Kzt8B1DHcf7XEmQeVLtZ-TpkvGjWWMyqXMw5HTuMUtxzsAx3yDzd53YFQufDAvUIgivUrfdgK8GyxIA" />
                  <img alt="User 2" className="inline-block h-10 w-10 rounded-full ring-2 ring-white object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCaLLJagMe9LcVS54Efb0BQEH2MYM1i7Er4vE1AF56prE0t1BpBj2Bv1OTfuDh0IkfVKkqEr0nbrv5FoJ3nesWNAvkRbuafHjuLHBfFkoGVPpWo0ZQwCMV1BsTHZ5gOXSekx-WxWzn7vXplu3EVxiT0LBGCtNWfBCzZyInXVVrw4n2gjxFYoTqrCMqkFKhREWsps8SDasq9MdnWkAqlmS8VIdsWo06Z6hnnVA0UidHjQzyWvxbeAcHIcg" />
                  <img alt="User 3" className="inline-block h-10 w-10 rounded-full ring-2 ring-white object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBIGjZqwlpVELZh-N6bRcYwqTVlSNXlsdsH0-N3G-3gGmJwNrSAxg33h2ugXnEafM4tYSkQJoq5EM4hcbbxt883dqaYEqcqk5wldxgaOCh4rlPsyVXDFZyb-QMrM7obRolHQJ2fS8mFts0K7eOga20WkyPE6esHpZUIO0GNO78R2qiJKRY74fGjhEVbSFCFvVQg4MqGe62TxljmQkdstwF_2O8yh1UgebCAdl_ciutfKnvZLatUwAQ3yg" />
                </div>
                <div className="text-sm text-left">
                  <p className="text-gray-500 font-medium">Join our community</p>
                  <p className="text-gray-900 font-semibold">We're waiting for you</p>
                </div>
              </div>
            </div>

            {/* Image/Card Display */}
            <div className="mt-12 relative sm:max-w-lg sm:mx-auto lg:mt-0 lg:max-w-none lg:mx-0 lg:col-span-6 lg:flex lg:items-center">
              <div className="relative mx-auto w-full rounded-2xl lg:max-w-md">
                
                {/* Decorative Sticker with Brand Color */}
                <div className="absolute -top-6 -right-6 z-20 w-32 h-32 bg-[#604058] rounded-full flex items-center justify-center transform rotate-12 animate-pulse shadow-lg">
                  <div className="w-24 h-24 border border-dashed border-white/50 rounded-full flex items-center justify-center">
                    <svg className="w-8 h-8 text-white transform -rotate-45" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path d="M14 5l7 7m0 0l-7 7m7-7H3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                    </svg>
                  </div>
                  <svg className="absolute inset-0 w-full h-full text-white/90" viewBox="0 0 100 100">
                    <path d="M 50, 50 m -37, 0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0" fill="transparent" id="curve"></path>
                    <text className="text-[10px] font-bold tracking-widest uppercase fill-white">
                      <textPath href="#curve" startOffset="0%">Skinny Custom Card Skinny Custom Card</textPath>
                    </text>
                  </svg>
                </div>

                {/* Card Image */}
                <div className="relative rounded-3xl overflow-hidden shadow-2xl transform transition-transform hover:scale-105 duration-500">
                  <img alt="Astronaut Card Skin" className="w-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBcYz3vOVSzy2NFXYU1iNBBLMFzQdUwRlM9W9N1zdCO0WtmwYPgzO7m54UashJHciFOXHdgRhc_jpxJnn07EM9PbFdO4EgrJmqQjnH41Fx-GT54w7A0DsphzElmsg2b5pJ_JTXGlWoWKRKIUOUySAbBb5EfRZYRiqN_N9TdQjrSryjZV2yl7H8dgILN6vvyNW0Gcsyfn-GZvt_W3P5XT4jHPpxxtzLu5ZLy-VMhOaXCZeMYVjNOq_sZWA" />
                  
                  {/* Order Button Overlay with Brand Color */}
                  <div className="absolute bottom-10 left-[-40px] z-30">
                    <button 
                      onClick={onStartNow}
                      className="inline-flex items-center justify-center px-8 py-4 border border-transparent text-xs font-bold rounded-full shadow-lg text-white bg-[#604058] hover:bg-[#4d3346] transition-all uppercase tracking-wider cursor-pointer"
                    >
                      ORDER SKIN
                    </button>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>
      {/* END: Hero Section */}

      {/* BEGIN: Features Section */}
      <section id="features" className="py-16 bg-transparent z-10 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-3 lg:gap-12 items-start">
            <div className="lg:col-span-1">
              <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl uppercase tracking-tight">
                Get your card skin<br />with the two packs<br />we have.
              </h2>
            </div>
            
            <div className="mt-10 lg:mt-0 lg:col-span-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* Feature 1 */}
                <div className="flex flex-col">
                  <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-gray-150 text-[#604058] mb-4 border border-gray-250">
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                    </svg>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">Custom Design, <span className="font-normal text-gray-500">you can</span></h3>
                  <p className="mt-1 text-base text-gray-500">upload your design for your card skin.</p>
                </div>
                
                {/* Feature 2 */}
                <div className="flex flex-col">
                  <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-gray-150 text-[#604058] mb-4 border border-gray-250">
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                    </svg>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">Design Stock, <span className="font-normal text-gray-500">we have</span></h3>
                  <p className="mt-1 text-base text-gray-500">hundreds of stock for you to choose.</p>
                </div>

              </div>
            </div>
          </div>
        </div>
      </section>
      {/* END: Features Section */}

      {/* BEGIN: Product Grid Section */}
      <section id="stocks" className="py-16 z-10 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="glass-panel rounded-[2rem] p-8 md:p-12 lg:p-16 shadow-2xl relative overflow-hidden bg-slate-900/95 border border-slate-800">
            
            {/* Background Glow */}
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-[800px] h-[400px] bg-[#604058]/20 rounded-full blur-[100px] pointer-events-none"></div>
            
            <div className="text-center relative z-10">
              <h2 className="text-3xl font-extrabold text-white sm:text-4xl uppercase tracking-wider">
                POPULAR PRO STOCKS
              </h2>
              <p className="mt-4 max-w-2xl text-sm text-gray-400 mx-auto">
                Choose a design according to your preferred category then<br />order as soon as possible.
              </p>
              
              {/* Search Bar */}
              <div className="mt-8 max-w-xl mx-auto flex">
                <div className="relative flex items-center w-full bg-white/5 border border-gray-700 rounded-full overflow-hidden p-1">
                  <button className="flex items-center px-4 py-2 bg-white/10 rounded-full text-white text-sm font-medium hover:bg-white/20 transition-colors">
                    Art <svg className="ml-2 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
                  </button>
                  <input className="w-full bg-transparent border-none text-white focus:ring-0 placeholder-gray-500 text-sm px-4" placeholder="Search design" type="text" />
                  <button className="p-3 text-gray-400 hover:text-white transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
                  </button>
                </div>
              </div>

              {/* Filters */}
              <div className="mt-10 flex justify-between items-center border-b border-gray-800 pb-4">
                <div className="flex space-x-8">
                  <a className="text-sm font-medium text-white border-b-2 border-white pb-4 px-1" href="#stocks">Latest</a>
                  <a className="text-sm font-medium text-gray-400 hover:text-white transition-colors pb-4 px-1" href="#stocks">Popular</a>
                  <a className="text-sm font-medium text-[#604058] hover:text-[#604058]/80 transition-colors pb-4 px-1" href="#stocks">Premium</a>
                </div>
                <button className="text-gray-400 hover:text-white">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
                </button>
              </div>

              {/* Products */}
              <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
                
                {/* Product 1 */}
                <div className="bg-white rounded-3xl p-4 transform transition-transform hover:-translate-y-2 duration-300 text-left">
                  <div className="rounded-2xl overflow-hidden mb-4 relative aspect-[1.58/1]">
                    <img alt="Hypocritical Face" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuC5COQD6UjxOh_e3CFv0DFsRbdDb5YvLv88DN6E_dlLqAEuhZ4X-TwUJ4p089FHDgpydcSejuV3_ZpyBa0qEfueziyitANg4ept5vAzeiSb4bCpB4wPuhIqyWDhAzpKSYvC1dk0y5_jaf8J5FORLB1xRlyKVZNSL3s6aY1o39NrmQ9htDDAMP7K1qMXG1E8whoyzqUvliJwz1QALLL_CtYgjsr1wi2vnNn6kh52mVMXkp2f3f8Uwu7_mg" />
                  </div>
                  <h3 className="text-sm font-bold text-gray-900 mb-4">Hypocritical Face</h3>
                  <button 
                    onClick={onStartNow}
                    className="w-full py-2.5 px-4 border border-gray-300 rounded-full text-xs font-bold text-gray-700 bg-white hover:bg-gray-50 transition-colors cursor-pointer uppercase"
                  >
                    Order Now
                  </button>
                </div>

                {/* Product 2 */}
                <div className="bg-white rounded-3xl p-4 transform transition-transform hover:-translate-y-2 duration-300 text-left">
                  <div className="rounded-2xl overflow-hidden mb-4 relative aspect-[1.58/1]">
                    <img alt="Monster Gravity" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBfEPAK9fHApaVjUpUYebxHbkNZdJIlIFYrsSM2EnY0w18g9eUw_8DuAVp3d69kfhxFZy3XvyE7eNFvu-rdKi_Sl1fsnIu47Gx7CmgyTcZF9AReGwmSxlbTT_qoDkI62_jc46gZRuLt6hZGYs3bHK1NKv2xEVpPF6WgxfvrCO3vOJhhZN60caze84MC-wcrGj_1aPYRngRGBaqpO9_19_4PEQEmo9A7AUF_nbRNZBKrZHiPyWink4p1YQ" />
                  </div>
                  <h3 className="text-sm font-bold text-gray-900 mb-4">Monster Gravity</h3>
                  <button 
                    onClick={onStartNow}
                    className="w-full py-2.5 px-4 border border-gray-300 rounded-full text-xs font-bold text-gray-700 bg-white hover:bg-gray-50 transition-colors cursor-pointer uppercase"
                  >
                    Order Now
                  </button>
                </div>

                {/* Product 3 */}
                <div className="bg-white rounded-3xl p-4 transform transition-transform hover:-translate-y-2 duration-300 text-left">
                  <div className="rounded-2xl overflow-hidden mb-4 relative aspect-[1.58/1]">
                    <img alt="Hypocritical Face Red" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDGsMrFVzBkADVI5plRWpdHxZ9hfbR9kGW-WQAVjOSOb4rf7dZ_izY1_8lK8JDgs5AsTqWIVkVRhKjWeuyBlVEW6XmgXr9xDb2vv6DN92q4SQ7O2QUytCcPJw7nJFKzAwXnwW3JSV-aWUl0T4a7bGfNcR5LpTndGco20OBF_NNmG0ogxapvCX_EhrXJVI0r-vuOSK3snOo5vwBGnV07wg_KlYNEfkUxP3flbSxHG28ms1nSSzPGFF8gsw" />
                  </div>
                  <h3 className="text-sm font-bold text-gray-900 mb-4">Hypocritical Face</h3>
                  <button 
                    onClick={onStartNow}
                    className="w-full py-2.5 px-4 border border-gray-300 rounded-full text-xs font-bold text-gray-700 bg-white hover:bg-gray-50 transition-colors cursor-pointer uppercase"
                  >
                    Order Now
                  </button>
                </div>

              </div>

              {/* Pagination */}
              <div className="mt-12">
                <button 
                  onClick={onStartNow}
                  className="inline-flex items-center px-6 py-3 border border-transparent text-xs font-bold rounded-full shadow-sm text-gray-900 bg-white hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  Next Page <svg className="ml-2 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
                </button>
              </div>

            </div>
          </div>
        </div>
      </section>
      {/* END: Product Grid Section */}

      {/* BEGIN: Material Section */}
      <section id="materials" className="py-24 overflow-hidden bg-transparent z-10 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-2 lg:gap-16 items-center">
            
            {/* 3D Exploded View Image */}
            <div className="relative">
              <div className="absolute inset-0 bg-[#604058]/10 blur-[100px] rounded-full"></div>
              <img alt="Exploded View of Vinyl Card" className="relative z-10 w-full transform -rotate-12 hover:rotate-0 transition-transform duration-700 ease-out" src="https://lh3.googleusercontent.com/aida-public/AB6AXuClcZ1Dxn0mPVWssL8S2mwYHuNJ2yXUaAJJE-TkA8i061DdRj2g2VdQk1ACehYg2-Ex6lY934g0uUw1yrGzMufnUJIMP2s3jdYOvaEKweLIflIqTlI0nWNp_M6NaUdiOArZY77FNIC3ea4wgzo6i2KTkmFypdAFHtBOuH2b3Tzq_U49amDK765j8cegMyJSrYVhdDwLguWthx8Nv1dGndcnZ_b3ZU7H-vgPyuQFv6Z4tip__ZwCw5XMDQ" />
            </div>

            {/* Content */}
            <div className="mt-12 lg:mt-0 text-left">
              <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl uppercase tracking-tight">
                THE BEST SKIN WITH<br />VINYL MATERIAL.
              </h2>
              <p className="mt-4 text-base text-gray-500">
                By using high quality vinyl, we have several advantages<br />that other competitors do not have.
              </p>
              
              <ul className="mt-8 space-y-4">
                <li className="flex items-center">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-[#604058]" fill="currentColor" viewBox="0 0 20 20">
                      <path clipRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" fillRule="evenodd"></path>
                    </svg>
                  </div>
                  <p className="ml-3 text-base font-semibold text-gray-700">Waterproof</p>
                </li>
                <li className="flex items-center">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-[#604058]" fill="currentColor" viewBox="0 0 20 20">
                      <path clipRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" fillRule="evenodd"></path>
                    </svg>
                  </div>
                  <p className="ml-3 text-base font-semibold text-gray-700">Not easy to fade</p>
                </li>
                <li className="flex items-center">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-[#604058]" fill="currentColor" viewBox="0 0 20 20">
                      <path clipRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" fillRule="evenodd"></path>
                    </svg>
                  </div>
                  <p className="ml-3 text-base font-semibold text-gray-700">Anti-scratch matte coating</p>
                </li>
              </ul>

              <div className="mt-10">
                <button 
                  onClick={onStartNow}
                  className="inline-flex items-center justify-center px-8 py-3 border.border-transparent text-xs font-bold rounded-full shadow-sm text-white bg-[#604058] hover:bg-[#4d3346] transition-colors uppercase tracking-wider cursor-pointer"
                >
                  ORDER SKIN
                </button>
              </div>
            </div>

          </div>
        </div>
      </section>
      {/* END: Material Section */}

      {/* BEGIN: Testimonials Section */}
      <section className="bg-[#15161A] py-24 relative overflow-hidden z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-extrabold text-white sm:text-4xl uppercase tracking-widest leading-tight">
              SEE WHAT OUR USER<br />ARE SAYING
            </h2>
          </div>

          {/* Testimonial Cards Layout */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Card 1 */}
            <div className="bg-[#1E1F24] rounded-2xl p-8 flex flex-col justify-between text-left">
              <div>
                <div className="flex text-yellow-500 mb-4 text-xs font-bold">
                  ★★★★★
                </div>
                <p className="text-gray-300 text-base leading-relaxed">
                  "<span className="text-white font-semibold">Nice Material, Cool Design. The Quality Is Very Satisfactory.</span> My Cards Are So Cute To Decorate My Wallet"
                </p>
              </div>
              <div className="mt-8">
                <p className="text-white font-medium text-sm">Sam Carlos</p>
                <p className="text-gray-500 text-xs mt-1">2 Days Ago</p>
              </div>
            </div>

            {/* Active Highlight Card */}
            <div className="bg-[#24252C] border border-gray-700/50 rounded-2xl p-8 flex flex-col justify-between text-left relative shadow-2xl md:scale-105">
              <div className="absolute inset-0 bg-gradient-to-br from-[#604058]/10 to-transparent rounded-2xl pointer-events-none"></div>
              <div className="relative z-10">
                <div className="flex text-yellow-500 mb-4 text-xs font-bold">
                  ★★★★★
                </div>
                <p className="text-gray-300 text-base leading-relaxed">
                  "<span className="text-white font-semibold">Nice Material, Cool Design. The Quality Is Very Satisfactory.</span> My Cards Are So Cute To Decorate My Wallet"
                </p>
              </div>
              <div className="mt-8 relative z-10">
                <p className="text-white font-medium text-sm">Sam Carlos</p>
                <p className="text-gray-500 text-xs mt-1">2 Days Ago</p>
              </div>
            </div>

            {/* Card 3 */}
            <div className="bg-[#1E1F24] rounded-2xl p-8 flex flex-col justify-between text-left">
              <div>
                <div className="flex text-yellow-500 mb-4 text-xs font-bold">
                  ★★★★★
                </div>
                <p className="text-gray-300 text-base leading-relaxed">
                  "<span className="text-white font-semibold">Nice Material, Cool Design. The Quality Is Very Satisfactory.</span> My Cards Are So Cute To Decorate My Wallet"
                </p>
              </div>
              <div className="mt-8">
                <p className="text-white font-medium text-sm">Sam Carlos</p>
                <p className="text-gray-500 text-xs mt-1">2 Days Ago</p>
              </div>
            </div>

          </div>

          <div className="mt-12 text-center">
            <p className="text-gray-400 text-xs max-w-xl mx-auto mb-8 font-medium">
              <span className="text-white">Nice Material, Cool Design. The Quality Is Very Satisfactory.</span> My Cards Are So Cute To Decorate My Wallet
            </p>
            <button 
              onClick={onStartNow}
              className="inline-flex items-center px-6 py-2 border border-transparent text-xs font-bold rounded-full text-gray-950 bg-white hover:bg-gray-100 transition-colors cursor-pointer"
            >
              See All Review
            </button>
          </div>

        </div>
      </section>
      {/* END: Testimonials Section */}

      {/* BEGIN: Reseller Section */}
      <section className="bg-gray-50 py-16 overflow-hidden z-10 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-[2rem] shadow-xl overflow-hidden lg:grid lg:grid-cols-2 relative border border-gray-200">
            <div className="absolute inset-0 bg-gradient-to-r from-gray-50 to-transparent pointer-events-none"></div>
            
            <div className="p-10 lg:p-16 flex flex-col justify-center relative z-10 text-left">
              <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl uppercase tracking-tight mb-4 leading-tight">
                BE OUR RESELLER AND<br />GET MANY BENEFITS
              </h2>
              <p className="text-gray-500 text-base mb-8 max-w-md font-medium">
                By using high quality vinyl, we have several advantages that other competitors do not have.
              </p>
              <div>
                <button 
                  onClick={onStartNow}
                  className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-xs font-bold rounded-full shadow-sm text-white bg-[#604058] hover:bg-[#4d3346] transition-colors uppercase tracking-wider cursor-pointer"
                >
                  ORDER SKIN
                </button>
              </div>
            </div>

            <div className="relative h-64 sm:h-80 lg:h-full hidden md:block">
              <img alt="Reseller Cards" className="absolute inset-0 w-full h-full object-cover object-left" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDUcMmJOa1nKeYYlXNvZNj2cPdh7zjL-cMyV3wyAdHbyYpiEu6bJ0P2jsrdR-nMxh9rR8r-V8e3qMrwccfhbRv---HDaFm0pgWJaa7YsF-p0shkuse11-0zab0Cqi7NmUcVUc41Kx9RctPAQqjaL8oyQ_Db0PDENGxhVVI9U_Al3kn4mKBi7kGQ3tb31bD5y4lwTomdDzxSJalgSmBTLTo0afCG_8QKO50wLMvkqYzaYC_tSWayUE3XnA" />
            </div>
          </div>
        </div>
      </section>
      {/* END: Reseller Section */}

      {/* BEGIN: Footer */}
      <footer className="bg-[#15161A] py-12 border-t border-slate-800 z-10 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            
            <div className="flex items-center mb-6 md:mb-0 gap-4">
              <span className="text-2xl font-bold tracking-tighter text-white">SKINNY.</span>
              <span className="text-gray-500 text-xs hidden sm:block font-bold">Best Card Skin Ever</span>
            </div>

            <div className="flex space-x-6">
              <a className="text-gray-400 hover:text-white transition-colors" href="#">Instagram</a>
              <a className="text-gray-400 hover:text-white transition-colors" href="#">Twitter</a>
              <a className="text-gray-400 hover:text-white transition-colors" href="#">Facebook</a>
            </div>

          </div>
        </div>
      </footer>
      {/* END: Footer */}

    </div>
  );
};
