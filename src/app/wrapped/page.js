"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "next-auth/react"; 

export default function CinematicWrappedPage() {
  const { data: session, status } = useSession(); 
  const router = useRouter();
  
  const [isLoading, setIsLoading] = useState(true);
  const [wrappedData, setWrappedData] = useState(null);

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [toast, setToast] = useState("");

  const SLIDE_DURATION = 6500; 


  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth");
    }
  }, [status, router]);

  useEffect(() => {
    const fetchWrappedData = async () => {
      if (status === "loading" || status === "unauthenticated") return;

      try {
        const res = await fetch("/api/wrapped");
        if (res.ok) {
          const data = await res.json();
          setWrappedData(data);
        }
      } catch (error) {
        console.error("Failed to load wrapped data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchWrappedData();
  }, [status]);

  
  const slidesCount = 6; 

  useEffect(() => {
    if (isPaused || currentSlide === slidesCount - 1 || isLoading || !wrappedData || wrappedData.locked) return;

    const timer = setTimeout(() => {
      setCurrentSlide((prev) => prev + 1);
    }, SLIDE_DURATION);

    return () => clearTimeout(timer);
  }, [currentSlide, isPaused, isLoading, wrappedData]);

  const handlePrev = () => { if (currentSlide > 0) setCurrentSlide((prev) => prev - 1); };
  const handleNext = () => { if (currentSlide < slidesCount - 1) setCurrentSlide((prev) => prev + 1); };

  const handleShare = () => {
    setShowConfetti(true);
    setToast("Image copied to clipboard! Ready to share.");
    setTimeout(() => setShowConfetti(false), 5000);
    setTimeout(() => setToast(""), 3000);
  };

  if (status === "loading" || isLoading || !wrappedData) {
    return (
      <div className="w-screen h-screen bg-black flex items-center justify-center">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} className="w-12 h-12 border-4 border-[#0df904] border-t-transparent rounded-full" />
      </div>
    );
  }

  
  if (wrappedData.locked || !wrappedData.isEligible) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black text-white font-satoshi overflow-hidden select-none px-6">
      
        <div className="absolute inset-0 z-0">
          <img src="/images/timeline-bg.png" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black"></div>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 30 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 1 }}
          className="relative z-10 flex flex-col items-center text-center max-w-2xl"
        >
          <div className="w-24 h-24 mb-8 text-red-500/50 drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          
          <h2 className="font-transformers text-5xl md:text-7xl text-gray-500 tracking-widest drop-shadow-md mb-6 uppercase">
            VAULT LOCKED
          </h2>
          
          <p className="text-xl text-gray-400 font-medium mb-12 leading-relaxed">
            Your journey is still compiling. To unlock early VIP access, you must reach Level 10 across the board (10+ Games Finished, Hours, Genres, and Memories). Otherwise, return in December.
          </p>

          <Link href="/library">
            <button className="px-10 py-4 rounded-full font-bold text-lg bg-gray-800 text-white hover:bg-[#0df904] hover:text-black hover:shadow-[0_0_20px_rgba(13,249,4,0.5)] transition-all duration-300 transform hover:scale-105">
              Start Building Your Legacy
            </button>
          </Link>
          
          <Link href="/dashboard">
            <button className="mt-6 text-gray-500 hover:text-white font-bold transition-colors">
              Return to Dashboard
            </button>
          </Link>
        </motion.div>
      </div>
    );
  }


  const slides = [
    {
      id: "intro",
      content: (
        <div className="flex flex-col items-center justify-center text-center h-full px-4 mt-12">
          <motion.h2 
            initial={{ opacity: 0, scale: 0.8, filter: "blur(10px)" }} 
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }} 
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="text-[#0df904] font-transformers text-7xl md:text-[8rem] tracking-widest drop-shadow-[0_0_40px_rgba(13,249,4,0.6)] mb-6"
          >
            {wrappedData.year}
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 1 }}
            className="text-2xl md:text-5xl text-white font-bold tracking-wide"
          >
            was a year of epic quests.
          </motion.p>
          <motion.p 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 2.5 }}
            className="text-lg md:text-2xl text-gray-400 mt-6 italic"
          >
            Let's look back at your journey...
          </motion.p>
        </div>
      ),
      bg: "bg-gradient-to-b from-black via-[#0a2a0a] to-black",
      effect: "orbs"
    },

    {
      id: "time",
      content: (
        <div className="flex flex-col items-center justify-center text-center h-full px-4 mt-12">
          <motion.p 
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }}
            className="text-2xl md:text-4xl text-[#cba6f7] font-bold tracking-widest uppercase mb-8"
          >
            You didn't just play. You lived it.
          </motion.p>
          <div className="relative">
            <motion.h2 
              initial={{ opacity: 0, scale: 0.2 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.5, type: "spring", bounce: 0.4 }}
              className="text-white font-transformers text-[8rem] md:text-[12rem] leading-none drop-shadow-[0_0_50px_rgba(203,166,247,0.8)] z-10 relative"
            >
              {wrappedData.totalHours}
            </motion.h2>
            <motion.div 
              initial={{ scale: 0, opacity: 1 }} animate={{ scale: 2, opacity: 0 }} transition={{ duration: 1.5, delay: 0.5 }}
              className="absolute inset-0 bg-[#cba6f7] rounded-full blur-[100px] z-0"
            />
          </div>
          <motion.p 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 1.5 }}
            className="text-3xl md:text-5xl text-white font-bold mt-2 tracking-widest uppercase"
          >
            Hours Logged
          </motion.p>
          <motion.p 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 3 }}
            className="text-xl md:text-2xl text-gray-300 mt-8 bg-white/10 px-6 py-2 rounded-full backdrop-blur-md border border-white/20"
          >
            {wrappedData.totalHours > 0 
              ? `That's ${Math.round(wrappedData.totalHours / 24)} straight days without sleep.`
              : "A quiet year. The calm before the storm."}
          </motion.p>
        </div>
      ),
      bg: "bg-gradient-to-tr from-black via-[#1a0b2e] to-black",
      effect: "stars"
    },

    {
      id: "top-game",
      content: (
        <div className="flex flex-col items-center justify-center text-center h-full px-4 w-full mt-10 md:mt-16">
          <motion.p 
            initial={{ opacity: 0, scale: 1.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8 }}
            className="text-2xl md:text-4xl text-white font-bold tracking-widest uppercase mb-6 md:mb-8 drop-shadow-lg z-20"
          >
            But one world consumed you...
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 100, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 1.2, delay: 0.5, type: "spring" }}
            className="relative rounded-3xl overflow-hidden shadow-[0_0_80px_rgba(255,77,77,0.5)] border-4 border-[#ff4d4d] w-full max-w-3xl aspect-video z-20 bg-gray-900"
          >
            <img src={wrappedData.topGame.image} alt="GOTY" className="w-full h-full object-cover object-top" />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent"></div>
            <div className="absolute bottom-4 md:bottom-8 left-0 w-full flex justify-center">
              <span className="text-[#ff4d4d] font-bold tracking-widest text-sm md:text-lg uppercase bg-black/80 backdrop-blur-md px-6 py-2 rounded-full border border-[#ff4d4d]/50">
                Game of the Year
              </span>
            </div>
          </motion.div>

          <motion.h3 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 2 }}
            className="font-transformers text-4xl md:text-6xl text-white tracking-widest mt-8 drop-shadow-xl z-20 px-4"
          >
            {wrappedData.topGame.title}
          </motion.h3>
        </div>
      ),
      bg: "bg-gradient-to-b from-[#2a0000] via-black to-black",
      effect: "fireworks"
    },

    {
      id: "genre",
      content: (
        <div className="flex flex-col items-center justify-center text-center h-full px-4 mt-12 w-full max-w-5xl">
          <motion.p 
            initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 1 }}
            className="text-2xl md:text-4xl text-white font-medium tracking-wide mb-8"
          >
            You explored {wrappedData.newGenresCount} new genres...
          </motion.p>
          <motion.p 
            initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 1, delay: 1 }}
            className="text-2xl md:text-4xl text-gray-400 font-medium tracking-wide mb-12"
          >
            ...but you always returned to the shadows.
          </motion.p>
          
          <motion.h2 
            initial={{ opacity: 0, scale: 2 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 2.5, type: "spring", bounce: 0.6 }}
            className={`text-white font-transformers ${wrappedData.topGenre.length > 8 ? 'text-[4rem] md:text-[7rem]' : 'text-[5rem] md:text-[10rem]'} tracking-widest drop-shadow-[0_0_40px_rgba(255,255,255,0.5)] w-full break-words leading-tight`}
          >
            {wrappedData.topGenre}
          </motion.h2>
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 3.5 }}
            className="mt-6 text-[#0df904] font-bold tracking-widest text-xl bg-[#0df904]/10 border border-[#0df904] px-6 py-2 rounded-full"
          >
            TOP GENRE OF {wrappedData.year}
          </motion.div>
        </div>
      ),
      bg: "bg-[#050505]",
      effect: "noise"
    },

    {
      id: "archetype",
      content: (
        <div className="flex flex-col items-center justify-center text-center h-full px-4 mt-12 w-full">
          <motion.p 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}
            className="text-xl md:text-3xl text-gray-300 font-bold tracking-widest uppercase mb-8"
          >
            Based on your stats, your gaming persona is...
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 1.5 }}
            className="relative flex flex-col items-center w-full px-2"
          >
            <div className="absolute inset-0 bg-[#ffd700] blur-[120px] opacity-30 rounded-full w-full h-full"></div>
            <h2 className="text-[#ffd700] font-transformers text-5xl md:text-7xl lg:text-[7.5rem] tracking-widest drop-shadow-[0_0_30px_rgba(255,215,0,0.8)] relative z-10 leading-tight">
              {wrappedData.archetype.name}
            </h2>
            <p className="text-white text-lg md:text-2xl mt-8 max-w-3xl leading-relaxed relative z-10 italic">
              {wrappedData.archetype.description}
            </p>
          </motion.div>
        </div>
      ),
      bg: "bg-gradient-to-br from-[#2a1a00] via-black to-[#1a1000]",
      effect: "sparks"
    },

    {
      id: "summary",
      content: (
        <div className="flex flex-col items-center justify-center h-full px-6 md:px-12 w-full max-w-6xl mx-auto pt-20 pb-8">
          <motion.h2 
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }}
            className="text-white font-transformers text-4xl md:text-5xl tracking-widest drop-shadow-[0_0_20px_rgba(255,255,255,0.4)] mb-6 uppercase text-center"
          >
            Your {wrappedData.year} Legacy
          </motion.h2>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, delay: 0.5 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-h-[60vh]"
          >
            <SummaryCard value={wrappedData.gamesFinished} label="Games Finished" color="text-[#0df904]" />
            <SummaryCard value={wrappedData.newGenresCount} label="New Genres" color="text-[#4a90e2]" />
            <SummaryCard value={`${wrappedData.totalHours}H`} label="Hours Logged" color="text-[#cba6f7]" />
            <SummaryCard value={wrappedData.achievements} label="Memories Logged" color="text-[#ffd700]" />
            <SummaryCard value={wrappedData.topGenre} label="Top Genre" color="text-white" />
            <SummaryCard value={wrappedData.mostPlayedMonth} label="Most Played" color="text-white" />
            
            <div className="relative rounded-3xl overflow-hidden shadow-lg border border-white/10 aspect-square group bg-gray-900">
              <img src={wrappedData.topGame.image} className="absolute inset-0 w-full h-full object-cover opacity-60" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
              <div className="absolute inset-0 p-4 flex flex-col justify-between items-center text-center">
                <span className="font-transformers text-xl md:text-2xl text-white tracking-widest mt-auto drop-shadow-md break-words leading-tight">{wrappedData.topGame.title}</span>
                <span className="text-[10px] md:text-xs font-bold text-gray-300 uppercase tracking-widest mt-1">Game of the Year</span>
              </div>
            </div>

            <SummaryCard value={wrappedData.commonFeeling} label="Common Feeling" color="text-white" />
          </motion.div>

          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 1.5 }}
            className="mt-8 flex flex-col md:flex-row gap-4 w-full md:w-auto relative z-[60] pointer-events-auto"
          >
             <button 
                onClick={(e) => { e.stopPropagation(); handleShare(); }}
                className="bg-[#0df904] text-black font-bold text-lg px-12 py-4 rounded-full hover:bg-white hover:scale-105 transition-all shadow-[0_0_20px_rgba(13,249,4,0.4)] cursor-pointer"
             >
               Share Story
             </button>
             
             <button 
                onClick={(e) => { e.stopPropagation(); router.push("/dashboard"); }}
                className="w-full md:w-auto bg-white/10 border border-white/20 text-white font-bold text-lg px-12 py-4 rounded-full hover:bg-white/20 hover:scale-105 transition-all cursor-pointer"
             >
               Exit to Dashboard
             </button>
          </motion.div>
        </div>
      ),
      bg: "bg-black",
      effect: "none"
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex h-screen w-screen bg-black text-white font-satoshi overflow-hidden select-none">
      
    
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.5 }}
          className={`absolute inset-0 w-full h-full ${slides[currentSlide].bg} -z-10 transition-colors duration-1000`}
        />
      </AnimatePresence>

     
      <div className="absolute inset-0 pointer-events-none z-0">
        {slides[currentSlide].effect === "orbs" && <MemoryOrbs />}
        {slides[currentSlide].effect === "stars" && <Starfield />}
        {slides[currentSlide].effect === "sparks" && <Sparks />}
        {slides[currentSlide].effect === "fireworks" && <FireworksExplosion />}
      </div>

     
      <div className="absolute top-0 left-0 w-full px-4 pt-6 md:px-12 flex gap-2 z-[60] pointer-events-none">
        {slides.map((_, index) => (
          <div key={index} className="flex-1 h-1.5 bg-white/20 rounded-full overflow-hidden backdrop-blur-sm">
            <motion.div
              className="h-full bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)]"
              initial={{ width: index < currentSlide ? "100%" : "0%" }}
              animate={{ 
                width: index === currentSlide ? "100%" : index < currentSlide ? "100%" : "0%" 
              }}
              transition={{ 
                duration: index === currentSlide && !isPaused ? SLIDE_DURATION / 1000 : 0, 
                ease: "linear" 
              }}
            />
          </div>
        ))}
      </div>

     
      <Link href="/dashboard" className="absolute top-12 right-6 md:right-12 z-[70] p-3 text-white/50 hover:text-white transition-colors cursor-pointer bg-black/40 border border-white/10 rounded-full backdrop-blur-md pointer-events-auto shadow-xl hover:bg-black/60">
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </Link>

    
      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ opacity: 0, y: -50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -50 }}
            className="absolute top-24 left-1/2 transform -translate-x-1/2 z-[80] bg-[#0df904]/20 border border-[#0df904] text-white px-6 py-3 rounded-full backdrop-blur-md font-bold shadow-[0_0_20px_rgba(13,249,4,0.3)] pointer-events-none"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

    
      <div 
        className="absolute inset-y-0 left-0 w-1/3 z-10 cursor-pointer" 
        onClick={handlePrev}
        onMouseDown={() => setIsPaused(true)} onMouseUp={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)} onTouchEnd={() => setIsPaused(false)}
      />
      <div 
        className="absolute inset-y-0 right-0 w-2/3 z-10 cursor-pointer" 
        onClick={handleNext}
        onMouseDown={() => setIsPaused(true)} onMouseUp={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)} onTouchEnd={() => setIsPaused(false)}
      />

      
      <div className="relative w-full h-full flex items-center justify-center z-20 pointer-events-none">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -50, scale: 1.05 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="w-full h-full flex items-center justify-center pointer-events-none"
          >
            {slides[currentSlide].content}
          </motion.div>
        </AnimatePresence>
      </div>

      
      {showConfetti && <ConfettiEngine />}
      
    </div>
  );
}




function SummaryCard({ value, label, color }) {
  const isLong = String(value).length > 8;
  const textSize = isLong ? "text-2xl md:text-3xl px-2" : "text-4xl md:text-5xl";

  return (
    <div className="bg-[#1c1826]/80 border border-white/10 backdrop-blur-md rounded-3xl p-4 flex flex-col items-center justify-center text-center shadow-lg w-full h-full min-h-[120px] overflow-hidden">
      <span className={`font-transformers ${textSize} ${color} mb-2 drop-shadow-md break-words w-full leading-tight`}>{value}</span>
      <span className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-widest">{label}</span>
    </div>
  );
}

function MemoryOrbs() {
  const orbs = [
    { size: 400, color: "rgba(13, 249, 4, 0.15)", duration: 20, delay: 0, top: "10%", left: "10%" },
    { size: 500, color: "rgba(203, 166, 247, 0.1)", duration: 25, delay: 2, top: "40%", left: "50%" },
    { size: 300, color: "rgba(74, 144, 226, 0.15)", duration: 15, delay: 5, top: "70%", left: "20%" },
  ];
  return (
    <>{orbs.map((orb, i) => (
      <motion.div key={i} animate={{ y: [0, -100, 100, 0], x: [0, 100, -100, 0], scale: [1, 1.2, 0.8, 1] }} transition={{ duration: orb.duration, repeat: Infinity, delay: orb.delay, ease: "easeInOut" }} style={{ position: "absolute", top: orb.top, left: orb.left, width: orb.size, height: orb.size, backgroundColor: orb.color, borderRadius: "50%", filter: "blur(80px)" }} />
    ))}</>
  );
}

function Starfield() {
  const stars = Array.from({ length: 70 });
  return (
    <>{stars.map((_, i) => (
      <motion.div key={i} animate={{ opacity: [0.1, 1, 0.1], scale: [1, 1.5, 1] }} transition={{ duration: 1 + Math.random() * 3, repeat: Infinity, delay: Math.random() * 2 }} style={{ position: "absolute", top: `${Math.random() * 100}%`, left: `${Math.random() * 100}%`, width: Math.random() * 3 + 1, height: Math.random() * 3 + 1, backgroundColor: "#fff", borderRadius: "50%", boxShadow: "0 0 10px #fff" }} />
    ))}</>
  );
}

function Sparks() {
  const sparks = Array.from({ length: 40 });
  return (
    <>{sparks.map((_, i) => (
      <motion.div key={i} animate={{ y: ["100vh", "-10vh"], opacity: [0, 1, 0] }} transition={{ duration: 2 + Math.random() * 4, repeat: Infinity, delay: Math.random() * 5, ease: "linear" }} style={{ position: "absolute", bottom: 0, left: `${Math.random() * 100}%`, width: 3, height: 15, backgroundColor: "#ffd700", borderRadius: "50%", filter: "blur(1px)", boxShadow: "0 0 10px #ffd700" }} />
    ))}</>
  );
}

function FireworksExplosion() {
  const bursts = [
    { x: "20%", y: "30%", color: "#ff4d4d", delay: 0 },
    { x: "80%", y: "40%", color: "#ffd700", delay: 1 },
    { x: "50%", y: "20%", color: "#ffffff", delay: 2 },
    { x: "30%", y: "60%", color: "#ff4d4d", delay: 3 },
    { x: "70%", y: "20%", color: "#ffd700", delay: 4 },
  ];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {bursts.map((burst, index) => (
        <FireworkBurst key={index} burst={burst} />
      ))}
    </div>
  );
}

function FireworkBurst({ burst }) {
  const particles = Array.from({ length: 30 });
  return (
    <div style={{ position: 'absolute', left: burst.x, top: burst.y }}>
      {particles.map((_, i) => {
        const angle = (i / particles.length) * Math.PI * 2;
        const velocity = 80 + Math.random() * 150;
        return (
          <motion.div
            key={i}
            initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
            animate={{
              x: Math.cos(angle) * velocity,
              y: Math.sin(angle) * velocity + 50,
              scale: [0, 1.5, 0],
              opacity: [1, 1, 0]
            }}
            transition={{
              duration: 2,
              delay: burst.delay,
              repeat: Infinity,
              repeatDelay: 3,
              ease: "easeOut"
            }}
            style={{ width: 6, height: 6, backgroundColor: burst.color, borderRadius: '50%', position: 'absolute', boxShadow: `0 0 10px ${burst.color}` }}
          />
        );
      })}
    </div>
  );
}

function ConfettiEngine() {
  const pieces = Array.from({ length: 150 });
  const colors = ['#0df904', '#cba6f7', '#ffd700', '#ff4d4d', '#4a90e2', '#ffffff'];

  return (
    <div className="fixed inset-0 z-[100] pointer-events-none flex items-end justify-center overflow-hidden">
      {pieces.map((_, i) => {
        const angle = (Math.random() * Math.PI) / 1.5 + Math.PI / 6; 
        const velocity = 600 + Math.random() * 1200; 
        const tx = Math.cos(angle) * velocity * (Math.random() > 0.5 ? 1 : -1); 
        const ty = -Math.sin(angle) * velocity; 
        const color = colors[Math.floor(Math.random() * colors.length)];
        
        return (
          <motion.div
            key={i}
            initial={{ x: 0, y: 50, scale: 0, rotate: 0 }}
            animate={{ 
              x: tx, 
              y: [50, ty, ty + 1000], 
              scale: [0, 1, 1, 0], 
              rotate: Math.random() * 1080
            }}
            transition={{ duration: 3.5 + Math.random() * 2, ease: "easeOut" }}
            style={{ 
              position: "absolute", 
              bottom: "-10%",
              width: Math.random() * 12 + 6, 
              height: Math.random() * 24 + 10, 
              backgroundColor: color, 
              borderRadius: Math.random() > 0.5 ? "50%" : "2px" 
            }}
          />
        );
      })}
    </div>
  );
}