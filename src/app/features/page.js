"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { useState, useEffect } from "react";

export default function FeaturesPage() {
  
  const [isNavHidden, setIsNavHidden] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setIsNavHidden(true);
      } else {
        setIsNavHidden(false);
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  
  const features = [
    {
      id: 1,
      title: "THE TIMELINE",
      subtitle: "A LIVING MUSEUM",
      desc: "Every game conquered, every boss defeated, mapped chronologically. Watch your gaming life unfold in a beautiful, infinitely scrolling timeline.",
      img: "/images/timeline.jpg", 
      color: "#0df904", // Neon Green
      tag: "CORE",
    },
    {
      id: 2,
      title: "MEMORY VAULT",
      subtitle: "DON'T JUST TRACK. FEEL.",
      desc: "Forget boring spreadsheets. Log exactly how a game made you feel. Capture the shock of a plot twist and the adrenaline of a clutch victory.",
      img: "/images/vault.jpg", 
      color: "#cba6f7", // Purple
      tag: "JOURNAL",
    },
    {
      id: 3,
      title: "ESPORTS HUB",
      subtitle: "FOLLOW THE LEGENDS",
      desc: "Build your personal roster of favorite pro players and organizations. Keep the hype of the grand finals alive in your personal vault.",
      img: "/images/esports.jpg", 
      color: "#4a90e2", // Blue
      tag: "COMPETITIVE",
    },
    {
      id: 4,
      title: "YEARLY WRAPPED",
      subtitle: "YOUR LEGACY",
      desc: "At the end of every year, Questlog analyzes your stats and generates a breathtaking, cinematic story mode of your gaming achievements.",
      img: "/images/wrapped.jpg", 
      color: "#ffd700", // Gold
      tag: "STATS",
    }
  ];


  const extraFeatures = [
    {
      title: "Universal Sync",
      desc: "Instantly import your libraries and playtime from Steam, PlayStation, and Xbox.",
      icon: (
        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      )
    },
    {
      title: "Dynamic Backlogs",
      desc: "Prioritize your next adventure with custom tagging, sorting, and rating systems.",
      icon: (
        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
      )
    },
    {
      title: "Deep Analytics",
      desc: "Visualize your playtime, genre preferences, and completion ratios with beautiful charts.",
      icon: (
        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      )
    },
    {
      title: "Social Guilds",
      desc: "Compare your legacy with friends, share reviews, and showcase your Wrapped summaries.",
      icon: (
        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      )
    }
  ];

  return (
    <div className="relative w-screen bg-black font-satoshi overflow-x-hidden selection:bg-[#cba6f7] selection:text-black">
      
     
      <div className="fixed inset-0 z-0 w-full h-full pointer-events-none">
        <video 
          className="absolute inset-0 w-full h-full object-cover opacity-30" 
          src="/videos/homepage2.mp4" 
          autoPlay loop muted playsInline 
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/90 to-[#050505] z-10"></div>
      </div>

      
      <motion.div 
        className="fixed top-0 left-0 w-full h-24 z-50 pointer-events-none flex justify-center"
        initial={{ y: 0 }}
        animate={{ y: isNavHidden ? -150 : 0 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
      >
        <Link href="/" className="pointer-events-auto absolute top-8 left-6 md:left-12">
          <h1 className="text-2xl md:text-4xl font-transformers tracking-widest text-white hover:drop-shadow-[0_0_15px_rgba(255,255,255,0.8)] transition-all">
            QUESTLOG
          </h1>
        </Link>

        <nav className="pointer-events-auto hidden md:flex items-center space-x-14 px-16 py-4 bg-[#0a0a0a]/60 backdrop-blur-xl border-b-2 border-l-2 border-r-2 border-white/10 rounded-b-[30px] shadow-[0_15px_35px_rgba(0,0,0,0.5)]">
          <Link href="/features" className="font-satoshi text-[#0df904] text-[15px] font-bold tracking-wide drop-shadow-[0_0_10px_rgba(13,249,4,0.5)] transition-colors">Features</Link>
          <Link href="/about" className="font-satoshi text-gray-300 text-[15px] font-bold tracking-wide hover:text-white transition-colors">About</Link>
          <Link href="/dashboard" className="font-satoshi text-gray-300 text-[15px] font-bold tracking-wide hover:text-white transition-colors">Dashboard</Link>
        </nav>

        <Link href="/auth" className="pointer-events-auto absolute top-8 right-6 md:right-12">
          <h1 className="text-2xl md:text-3xl font-transformers tracking-widest text-white hover:text-[#cba6f7] transition-all">
            LOG IN
          </h1>
        </Link>
      </motion.div>

     
      <div className="relative z-20 w-full h-screen flex flex-col justify-center items-center text-center px-4">
        <motion.p 
          initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.2 }}
          className="font-bold tracking-[0.4em] uppercase text-xs md:text-sm text-gray-400 mb-6"
        >
          Prepare to forge your legacy
        </motion.p>
        
        <motion.h1 
          initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.5, ease: "easeOut", delay: 0.4 }}
          className="font-transformers text-[12vw] md:text-8xl lg:text-[8rem] leading-none uppercase tracking-widest drop-shadow-2xl flex flex-row flex-wrap justify-center gap-x-4 gap-y-2 md:gap-x-6"
        >
          <span className="text-white">THE</span>
          <span className="text-[#cba6f7] drop-shadow-[0_0_30px_rgba(203,166,247,0.7)]">ULTIMATE</span>
          <span className="text-[#ff4d4d] drop-shadow-[0_0_30px_rgba(255,77,77,0.7)]">ARSENAL</span>
        </motion.h1>

       
        <motion.div 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2, duration: 1 }}
          className="absolute bottom-12 left-1/2 transform -translate-x-1/2 flex flex-col items-center gap-2 text-white/50"
        >
          <span className="text-[10px] font-bold tracking-widest uppercase">Scroll</span>
          <motion.div animate={{ y: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 1.5 }} className="w-px h-12 bg-gradient-to-b from-white/50 to-transparent"></motion.div>
        </motion.div>
      </div>

     
      <main className="relative z-20 w-full max-w-7xl mx-auto pb-32 pt-20 px-6">
        
        {/* Central Vertical Line */}
        <div className="absolute left-1/2 top-0 bottom-0 w-[2px] bg-white/10 transform -translate-x-1/2 hidden md:block z-0"></div>

        {features.map((feature, index) => {
          const isLeft = index % 2 === 0;

          const rowVariants = {
            hidden: { opacity: 0, y: 50 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
          };

          const branchVariants = {
            hidden: { backgroundColor: "rgba(255,255,255,0.1)", boxShadow: "none" },
            visible: { backgroundColor: feature.color, boxShadow: `0 0 15px ${feature.color}`, transition: { duration: 0.5 } }
          };

          const nodeVariants = {
            hidden: { backgroundColor: "#000", borderColor: "rgba(255,255,255,0.2)", boxShadow: "none" },
            visible: { backgroundColor: feature.color, borderColor: feature.color, boxShadow: `0 0 20px ${feature.color}`, scale: 1.2, transition: { duration: 0.5, type: "spring" } }
          };

          return (
            <motion.div 
              key={feature.id}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: false, margin: "-30% 0px -30% 0px" }}
              variants={rowVariants}
              className={`relative flex w-full mb-32 md:mb-48 ${isLeft ? 'justify-start' : 'justify-end'} items-center`}
            >
              
              
              <motion.div 
                variants={nodeVariants}
                className="hidden md:block absolute left-1/2 transform -translate-x-1/2 w-5 h-5 rounded-full border-2 z-30"
              />

              
              <motion.div 
                variants={branchVariants}
                className={`hidden md:block absolute h-[2px] top-1/2 transform -translate-y-1/2 w-[5%] z-20 ${isLeft ? 'right-1/2' : 'left-1/2'}`}
              />

              
              <div className={`w-full md:w-[45%] z-30 perspective-1000 ${isLeft ? 'order-1' : 'order-2'}`}>
                <div 
                  className="bg-[#0a0a0a]/80 backdrop-blur-xl border-2 rounded-[2rem] p-6 md:p-8 flex flex-col shadow-2xl transition-transform duration-500 hover:-translate-y-2 hover:scale-[1.02]"
                  style={{ borderColor: `${feature.color}40` }}
                >
                  <div className="relative w-full aspect-video rounded-xl overflow-hidden mb-6 shadow-inner border border-white/5">
                    <img src={feature.img} alt={feature.title} className="w-full h-full object-cover opacity-90" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                    <div className="absolute top-4 right-4 px-3 py-1 rounded-full text-[10px] font-bold tracking-widest text-black" style={{ backgroundColor: feature.color }}>
                      {feature.tag}
                    </div>
                  </div>

                  <div className="max-w-md">
                    <h4 className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: feature.color }}>
                      {feature.title}
                    </h4>
                    <h3 className="font-transformers text-3xl md:text-4xl text-white tracking-widest mb-3 leading-tight">
                      {feature.subtitle}
                    </h3>
                    <p className="text-gray-400 text-sm md:text-base leading-relaxed font-medium pr-4">
                      {feature.desc}
                    </p>
                  </div>
                </div>
              </div>

             
              <motion.div 
                className={`hidden md:flex w-[45%] absolute top-1/2 transform -translate-y-1/2 items-center justify-center pointer-events-none opacity-20 z-10 ${isLeft ? 'right-0' : 'left-0'}`}
              >
                <span 
                  className="text-[15rem] lg:text-[20rem] font-transformers text-transparent leading-none" 
                  style={{ WebkitTextStroke: `3px ${feature.color}` }}
                >
                  0{index + 1}
                </span>
              </motion.div>

            </motion.div>
          );
        })}
      </main>

     
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-10%" }}
        transition={{ duration: 0.8 }}
        className="relative z-20 w-full max-w-7xl mx-auto px-6 pb-32"
      >
        <div className="text-center mb-16">
          <h2 className="text-[#0df904] font-bold tracking-[0.3em] uppercase text-xs md:text-sm mb-4 drop-shadow-[0_0_10px_rgba(13,249,4,0.3)]">
            More Ways to Track
          </h2>
          <h3 className="font-transformers text-4xl md:text-5xl text-white tracking-widest leading-none drop-shadow-lg">
            THE COMPLETE TOOLSET
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {extraFeatures.map((feat, idx) => (
            <div key={idx} className="bg-[#0a0a0a]/60 backdrop-blur-md border border-[#ff4d4d]/30 rounded-3xl p-8 flex flex-col items-center text-center hover:bg-[#111] hover:border-[#ff4d4d] hover:shadow-[0_0_20px_rgba(255,77,77,0.3)] transition-all duration-300 group">
              <div className="mb-6 p-4 rounded-full bg-white/5 border border-[#ff4d4d]/50 group-hover:scale-110 group-hover:border-[#ff4d4d] group-hover:shadow-[0_0_15px_rgba(255,77,77,0.5)] transition-all duration-500">
                {feat.icon}
              </div>
              <h4 className="font-transformers text-xl tracking-widest text-white mb-3">{feat.title}</h4>
              <p className="text-gray-400 text-sm font-medium leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </div>
      </motion.div>

     
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-10%" }}
        transition={{ duration: 0.8 }}
        className="relative z-20 flex flex-col items-center pb-32 px-4"
      >
        <Link href="/auth">
          <motion.button 
            whileHover={{ scale: 1.05, boxShadow: "0 0 35px rgba(13,249,4,0.7)" }} whileTap={{ scale: 0.95 }}
            className="rounded-full bg-gradient-to-b from-[#0df904]/20 to-black/60 backdrop-blur-md border-2 border-[#0df904] px-12 py-4 shadow-[0_0_25px_rgba(13,249,4,0.35)] transition-all cursor-pointer"
          >
            <span className="font-satoshi text-white text-lg font-bold tracking-wide drop-shadow-md">
              Start Your Journey
            </span>
          </motion.button>
        </Link>
      </motion.div>

    </div>
  );
}