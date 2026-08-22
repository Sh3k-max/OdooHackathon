import React, { useState } from 'react';
import { 
  ArrowRight, Sparkles, Check, Upload, Search, 
  ChevronDown, Star
} from 'lucide-react';

interface LandingPageProps {
  onStartNow: () => void;
  onSignIn: () => void;
  onGoToDashboard: () => void;
  isLoggedIn: boolean;
}

interface StockCard {
  title: string;
  artist: string;
  type: 'Latest' | 'Popular' | 'Premium';
  gradient: string;
  illustration: string;
}

const STOCK_CARDS: StockCard[] = [
  { 
    title: "Cyberpunk Astronaut", 
    artist: "By Ganes", 
    type: "Premium", 
    gradient: "from-[#604058] via-[#7c3aed] to-[#3b82f6]",
    illustration: "🚀"
  },
  { 
    title: "Street Graffiti Art", 
    artist: "By Zekie", 
    type: "Popular", 
    gradient: "from-[#ec4899] via-[#f43f5e] to-[#eab308]",
    illustration: "🎨"
  },
  { 
    title: "Abstract Neon lines", 
    artist: "By Catur", 
    type: "Latest", 
    gradient: "from-[#06b6d4] via-[#3b82f6] to-[#604058]",
    illustration: "✨"
  }
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onStartNow,
  onSignIn,
  onGoToDashboard,
  isLoggedIn,
}) => {
  const [activeTab, setActiveTab] = useState<'Latest' | 'Popular' | 'Premium'>('Popular');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCards = STOCK_CARDS.filter(
    card => card.type === activeTab && card.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Fallback to showing all if tab has no matches or just display standard card set
  const cardsToRender = filteredCards.length > 0 ? filteredCards : STOCK_CARDS;

  return (
    <div className="w-full min-h-screen bg-[#fafafa] flex flex-col font-sans overflow-x-hidden text-left selection:bg-[#604058]/15 selection:text-[#604058]">
      
      {/* 1. Header Navigation */}
      <header className="sticky top-0 bg-white border-b border-gray-150 z-40 select-none shadow-sm/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            {/* Logo */}
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              <span className="text-sm font-black text-gray-900 tracking-widest uppercase">SKINNY.</span>
            </div>

            {/* Menu Links */}
            <nav className="hidden md:flex items-center gap-6 text-[13px] font-bold text-gray-600">
              <a href="#hero" className="hover:text-[#604058] transition-colors">Home</a>
              <a href="#product" className="hover:text-[#604058] transition-colors">Product</a>
              <a href="#stocks" className="hover:text-[#604058] transition-colors">Stocks</a>
              <a href="#materials" className="hover:text-[#604058] transition-colors">Contact</a>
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
                  Get started
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section id="hero" className="bg-white py-16 md:py-24 border-b border-gray-150 relative">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* Left Column: Heading Copy */}
          <div className="space-y-6 text-left">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-gray-900 tracking-tight leading-[1.05] uppercase">
              CUSTOM SKIN <br />
              FOR YOUR <br />
              <span className="text-[#604058]">CARD</span>
            </h1>

            <p className="text-xs text-gray-500 font-semibold leading-relaxed max-w-sm">
              Upload your photo and get your custom card for your bank only <span className="text-gray-900 font-extrabold">$10</span>. Make your wallet truly stand out in every checkout.
            </p>

            <div className="pt-2 flex items-center gap-4">
              <button 
                onClick={onStartNow}
                className="px-8 py-3.5 bg-[#604058] hover:bg-[#4d3346] text-white text-xs font-bold rounded-xl shadow-md hover:shadow-lg transition-all uppercase tracking-wider cursor-pointer"
              >
                Order Now
              </button>
            </div>

            {/* Avatars social proof */}
            <div className="flex items-center gap-3 pt-4 select-none">
              <div className="flex -space-x-2">
                <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 overflow-hidden text-center flex items-center justify-center font-bold text-[9px] text-[#604058] font-mono shrink-0">VM</div>
                <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-300 overflow-hidden text-center flex items-center justify-center font-bold text-[9px] text-emerald-600 font-mono shrink-0">AS</div>
                <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-400 overflow-hidden text-center flex items-center justify-center font-bold text-[9px] text-blue-600 font-mono shrink-0">JD</div>
              </div>
              <div className="leading-tight text-left">
                <span className="text-xs font-black text-gray-800 block">2k+ active community</span>
                <span className="text-[10px] text-gray-400 font-bold">Put details for you</span>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Astronaut Card Showcase */}
          <div className="flex justify-center relative">
            <div className="w-[320px] h-[480px] bg-slate-100/50 border border-gray-200 rounded-3xl p-6 flex flex-col justify-between items-center shadow-lg relative select-none">
              
              {/* Floating Special badge */}
              <div className="absolute -top-4 -right-4 w-18 h-18 rounded-full bg-[#604058] text-white flex flex-col items-center justify-center text-center shadow-lg border-2 border-white rotate-12 animate-pulse-slow">
                <span className="text-[8px] font-bold uppercase tracking-wider">Special</span>
                <span className="text-[9px] font-black uppercase">Edition</span>
              </div>

              {/* Bank Card Visual Wrapper */}
              <div className="w-full aspect-[1.58/1] bg-gradient-to-tr from-[#604058] via-[#7c3aed] to-[#3b82f6] rounded-2xl p-5 shadow-2xl flex flex-col justify-between text-white relative overflow-hidden group hover:scale-[1.02] transition-transform duration-300">
                <div className="absolute inset-0 bg-black/10 mix-blend-overlay" />
                
                {/* Space Stars & Astronaut Vector Outline */}
                <div className="absolute inset-0 opacity-15 pointer-events-none flex items-center justify-center text-7xl font-sans">
                  🚀
                </div>

                <div className="flex justify-between items-start z-10">
                  <div className="space-y-1">
                    <span className="text-[9px] uppercase font-bold tracking-widest opacity-60">Gold Signature</span>
                    <div className="w-8 h-6 bg-amber-400/90 rounded-md border border-amber-300 shadow-inner flex items-center justify-center font-bold text-amber-900 text-[8px] font-mono shrink-0">CHIP</div>
                  </div>
                  <span className="text-xs font-black italic tracking-wider">VISA</span>
                </div>

                <div className="space-y-0.5 text-left z-10">
                  <div className="font-mono text-sm font-bold tracking-widest">**** **** **** 2026</div>
                  <div className="flex justify-between items-center text-[8px] uppercase font-bold tracking-wider opacity-70">
                    <span>Arivu Selvan</span>
                    <span>08/30</span>
                  </div>
                </div>
              </div>

              <div className="w-full space-y-4 text-center mt-6">
                <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm text-left">
                  <h4 className="text-xs font-bold text-gray-800 uppercase">Premium Matte Skin</h4>
                  <p className="text-[10px] text-gray-400 leading-normal mt-0.5">High-quality vinyl material with safe logic chip cutouts and waterproof properties.</p>
                </div>
                <button 
                  onClick={onStartNow}
                  className="w-full py-3 bg-black hover:bg-gray-900 text-white text-xs font-bold rounded-xl transition-colors uppercase tracking-wider cursor-pointer"
                >
                  Order Card Now
                </button>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* 3. Product Packs Section */}
      <section id="product" className="py-20 max-w-7xl mx-auto px-6 space-y-12">
        <div className="max-w-xl text-left space-y-3">
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight uppercase">
            GET YOUR CARD SKIN <br />
            WITH THE TWO PACKS <br />
            WE HAVE.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Card A: Custom Design */}
          <div className="bg-white border border-gray-200 rounded-3xl p-8 shadow-sm hover:shadow-md transition-shadow text-left space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#604058]/5 border border-[#604058]/10 flex items-center justify-center text-[#604058] shrink-0">
                <Upload className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-black text-gray-950 uppercase">Custom Design</h3>
                <p className="text-xs text-gray-500 font-semibold leading-relaxed">
                  Upload your own high-resolution image, design elements, texts, or custom layouts. Our editor handles perfect dimensions for any major bank card format.
                </p>
              </div>
            </div>
            <button 
              onClick={onStartNow}
              className="w-full sm:w-auto py-2.5 px-6 bg-slate-50 hover:bg-slate-100 border border-gray-300 text-gray-700 text-xs font-bold rounded-lg transition-colors uppercase tracking-wider cursor-pointer text-center"
            >
              Upload Design
            </button>
          </div>

          {/* Card B: Design Stock */}
          <div className="bg-white border border-gray-200 rounded-3xl p-8 shadow-sm hover:shadow-md transition-shadow text-left space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#604058]/5 border border-[#604058]/10 flex items-center justify-center text-[#604058] shrink-0">
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-black text-gray-950 uppercase">Design Stock</h3>
                <p className="text-xs text-gray-500 font-semibold leading-relaxed">
                  Browse through thousands of visual skins curated by artists worldwide. Featuring street art, abstract shapes, gradients, pop-culture vectors, and minimal styles.
                </p>
              </div>
            </div>
            <a 
              href="#stocks"
              className="w-full sm:w-auto py-2.5 px-6 bg-[#604058] hover:bg-[#4d3346] text-white text-xs font-bold rounded-lg transition-colors uppercase tracking-wider text-center cursor-pointer"
            >
              Browse Stock
            </a>
          </div>
        </div>
      </section>

      {/* 4. Popular Pro Stocks Section */}
      <section id="stocks" className="bg-[#181d24] py-20 text-white select-none border-y border-slate-800">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          
          <div className="text-center space-y-3 max-w-lg mx-auto">
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight uppercase">POPULAR PRO STOCKS</h2>
            <p className="text-xs text-slate-400 font-medium leading-relaxed">
              Choose a design visual that matches the mood of your account. Filter by collection or search specific themes.
            </p>
          </div>

          {/* Search and Tabs controls */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-slate-800 pb-6">
            
            {/* Tab switchers */}
            <div className="flex items-center bg-slate-800 border border-slate-700 rounded-lg p-0.5 select-none shrink-0">
              {['Latest', 'Popular', 'Premium'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab as any)}
                  className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${
                    activeTab === tab
                      ? 'bg-[#604058] text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Mini Search bar */}
            <div className="relative w-full sm:max-w-xs">
              <input
                type="text"
                placeholder="Search collection..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-[#604058]"
              />
              <Search className="w-4 h-4 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
            </div>

          </div>

          {/* Cards grid listings */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {cardsToRender.map((card, idx) => (
              <div 
                key={idx}
                className="bg-slate-800/40 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between items-center shadow-sm hover:shadow-md hover:border-[#604058]/50 transition-all group"
              >
                {/* Card Mockup Visual */}
                <div className={`w-full aspect-[1.58/1] bg-gradient-to-tr ${card.gradient} rounded-xl p-4 flex flex-col justify-between text-white relative overflow-hidden shadow-xl mb-6`}>
                  <div className="absolute inset-0 opacity-15 pointer-events-none flex items-center justify-center text-5xl font-sans">
                    {card.illustration}
                  </div>
                  <div className="flex justify-between items-start">
                    <div className="w-6 h-5 bg-amber-400/80 rounded-sm shrink-0" />
                    <span className="text-[10px] font-black italic">VISA</span>
                  </div>
                  <div className="text-left font-mono text-[10px] tracking-widest">
                    **** **** **** 2026
                  </div>
                </div>

                <div className="w-full space-y-4 text-left">
                  <div className="flex justify-between items-start">
                    <div className="min-w-0">
                      <h4 className="text-xs font-black truncate">{card.title}</h4>
                      <p className="text-[10px] text-slate-450 font-semibold">{card.artist}</p>
                    </div>
                    <span className="px-2 py-0.5 bg-[#604058] text-white text-[9px] uppercase font-bold rounded">
                      {card.type}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800/80">
                    <button 
                      onClick={onStartNow}
                      className="py-2 bg-white text-slate-900 hover:bg-slate-100 text-[10px] font-black uppercase rounded-lg transition-colors text-center cursor-pointer"
                    >
                      Order Now
                    </button>
                    <button 
                      onClick={onStartNow}
                      className="py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold rounded-lg transition-colors text-center cursor-pointer"
                    >
                      View Detail
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 text-center">
            <button
              onClick={onStartNow}
              className="px-6 py-2 border border-slate-700 hover:border-slate-500 rounded-xl text-slate-300 hover:text-white text-xs font-bold transition-all flex items-center gap-1.5 mx-auto"
            >
              See More
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

        </div>
      </section>

      {/* 5. Vinyl Material Section */}
      <section id="materials" className="py-20 bg-white border-b border-gray-150 select-none">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* Left Column: Stacked tilted bank cards mockup layout */}
          <div className="flex items-center justify-center py-6 relative">
            <div className="relative w-[320px] h-[220px]">
              
              {/* Card 3 (Bottom) */}
              <div className="w-[280px] aspect-[1.58/1] bg-gradient-to-tr from-[#06b6d4] to-[#604058] rounded-xl p-4 shadow-xl text-white absolute left-0 bottom-0 rotate-[-12deg] opacity-60 hover:rotate-0 transition-transform duration-300 flex flex-col justify-between shrink-0">
                <span className="text-[10px] font-bold">VISA</span>
                <div className="font-mono text-xs text-left">**** **** **** 9999</div>
              </div>

              {/* Card 2 (Middle) */}
              <div className="w-[280px] aspect-[1.58/1] bg-gradient-to-tr from-[#ec4899] to-[#f43f5e] rounded-xl p-4 shadow-xl text-white absolute left-4 top-4 rotate-[6deg] opacity-80 hover:rotate-0 transition-transform duration-300 flex flex-col justify-between shrink-0">
                <span className="text-[10px] font-bold">VISA</span>
                <div className="font-mono text-xs text-left">**** **** **** 8888</div>
              </div>

              {/* Card 1 (Top) */}
              <div className="w-[280px] aspect-[1.58/1] bg-gradient-to-tr from-[#604058] via-[#7c3aed] to-[#3b82f6] rounded-xl p-4 shadow-2xl text-white absolute left-8 top-8 hover:scale-[1.02] hover:rotate-0 transition-transform duration-300 flex flex-col justify-between shrink-0">
                <div className="flex justify-between items-start">
                  <span className="text-[9px] uppercase font-bold opacity-60">Classic Edition</span>
                  <span className="text-[10px] font-black italic">VISA</span>
                </div>
                <div className="font-mono text-xs text-left">**** **** **** 2026</div>
              </div>

            </div>
          </div>

          {/* Right Column: Title and specifications bullet lists */}
          <div className="space-y-6 text-left lg:pl-6">
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tight leading-tight uppercase">
              THE BEST SKIN WITH <br />
              VINYL MATERIAL.
            </h2>
            <p className="text-xs text-gray-500 font-semibold leading-relaxed">
              Our skins use a clean matte finish visual coating, logic chip cutouts, and magnet stripe support. Perfectly compatible with POS terminals, ATMs, and tap payments.
            </p>

            <div className="space-y-3 pt-2">
              {[
                'Waterproof material coating',
                'Safe logic chips compatibility',
                'Safe magnetic stripes support',
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-2.5 text-xs text-gray-700 font-bold">
                  <div className="w-5 h-5 rounded-full bg-[#604058]/10 text-[#604058] flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <button 
                onClick={onStartNow}
                className="px-8 py-3.5 bg-black hover:bg-gray-900 text-white text-xs font-bold rounded-xl shadow-md transition-all uppercase tracking-wider cursor-pointer"
              >
                Order Now
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* 6. Testimonials Section */}
      <section className="bg-[#181d24] py-20 text-white select-none border-b border-slate-800">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-12">
          
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight uppercase">SEE WHAT OUR USER ARE SAYING</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: "By Ganes", role: "Designer", text: "Skin matte design feels premium. The chip cutouts align perfectly with my bank cards, setup took 2 minutes!" },
              { name: "By Zekie", role: "Reseller", text: "Absoutely brilliant vinyl print. High-resolution art is vibrant and waterproof. Customers are loving the Abstract pack." },
              { name: "By Catur", role: "Customer", text: "Order process was smooth. Fast shipping, easy application steps, and it looks beautiful in my wallet." }
            ].map((review, idx) => (
              <div 
                key={idx}
                className="bg-slate-800/30 border border-slate-800 rounded-2xl p-6 text-left space-y-4"
              >
                <div className="flex items-center gap-0.5 text-amber-500 shrink-0">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <Star className="w-3.5 h-3.5 fill-current" />
                </div>
                <p className="text-[11px] text-slate-400 font-semibold leading-relaxed">
                  "{review.text}"
                </p>
                <div className="border-t border-slate-800/80 pt-3 flex items-center gap-2.5 shrink-0">
                  <div className="w-7 h-7 rounded-full bg-[#604058] text-white flex items-center justify-center font-bold text-[10px]">
                    {review.name.substring(3, 5).toUpperCase()}
                  </div>
                  <div className="leading-none">
                    <h4 className="text-[11px] font-bold">{review.name}</h4>
                    <span className="text-[9px] text-slate-500">{review.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4">
            <button 
              onClick={onStartNow}
              className="px-6 py-2 bg-white text-slate-900 hover:bg-slate-100 text-xs font-bold rounded-xl transition-all"
            >
              See all review
            </button>
          </div>

        </div>
      </section>

      {/* 7. Reseller Banner Section */}
      <section className="bg-white py-16 border-b border-gray-150 select-none">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          <div className="space-y-6 text-left">
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight uppercase leading-tight">
              BE OUR RESELLER AND <br />
              GET MANY BENEFITS
            </h2>
            <p className="text-xs text-gray-500 font-semibold leading-relaxed">
              Earn high margins by selling our custom card skins in your local store or online shop. Access wholesale pricing packages, free marketing materials, and priority artwork support.
            </p>
            <div className="pt-2">
              <button 
                onClick={onStartNow}
                className="px-8 py-3.5 bg-black hover:bg-gray-900 text-white text-xs font-bold rounded-xl shadow-md transition-all uppercase tracking-wider cursor-pointer"
              >
                Become a reseller
              </button>
            </div>
          </div>

          {/* Visual card graphics on the right */}
          <div className="flex items-center justify-center py-4 relative">
            <div className="relative w-[300px] h-[190px]">
              {/* Card A */}
              <div className="w-[240px] aspect-[1.58/1] bg-gradient-to-tr from-[#604058] to-[#eab308] rounded-xl p-4 shadow-xl text-white absolute left-0 top-0 rotate-[-8deg] hover:rotate-0 transition-transform duration-300 flex flex-col justify-between shrink-0">
                <span className="text-[9px] font-bold">VISA</span>
                <span className="font-mono text-[9px] text-left">Reseller Gold Pack</span>
              </div>
              {/* Card B */}
              <div className="w-[240px] aspect-[1.58/1] bg-gradient-to-tr from-[#06b6d4] to-[#7c3aed] rounded-xl p-4 shadow-2xl text-white absolute left-12 top-6 rotate-[12deg] hover:rotate-0 transition-transform duration-300 flex flex-col justify-between shrink-0">
                <span className="text-[9px] font-bold">VISA</span>
                <span className="font-mono text-[9px] text-left">Artist Stock Pack</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 8. Modern Footer */}
      <footer className="bg-[#181d24] text-slate-400 text-xs py-10 select-none border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-left">
            <span className="text-white text-sm font-black tracking-widest uppercase">SKINNY.</span>
            <p className="text-[10px] text-slate-500">Platform Custom Card Skin Technology</p>
          </div>
          <div className="flex items-center gap-6 text-[11px] font-bold">
            <a href="#hero" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#hero" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#hero" className="hover:text-white transition-colors">Support</a>
          </div>
        </div>
      </footer>

    </div>
  );
};
