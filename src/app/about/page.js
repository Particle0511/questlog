"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { useState, useEffect } from "react";

export default function AboutPage() {
  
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

  
  const communityRoles = [
    {
      title: "THE EXPLORER",
      subtitle: "The Weekend Warrior",
      desc: "For those who game to escape. Log the breathtaking worlds you discover, the lore you uncover, and the characters that felt like friends.",
      color: "#0df904" // Green
    },
    {
      title: "THE COMPLETIONIST",
      subtitle: "The Platinum Hunter",
      desc: "For those who leave no stone unturned. Track your 100% runs, your hardest boss fights, and immortalize the grind it took to get there.",
      color: "#ffd700" // Gold
    },
    {
      title: "THE COMPETITOR",
      subtitle: "The Ranked Grinder",
      desc: "For those who thrive in the arena. Chronicle your climb through the ranks, your clutchest moments, and your favorite esports titans.",
      color: "#ff4d4d" // Red
    }
  ];

  return (
    <div className="relative w-screen min-h-screen bg-black font-satoshi overflow-x-hidden selection:bg-[#0df904] selection:text-black">
      
    
      <div className="fixed inset-0 z-0 w-full h-full pointer-events-none">
        <video 
          className="absolute inset-0 w-full h-full object-cover opacity-30" 
          src="/videos/homepage2.mp4" 
          autoPlay loop muted playsInline 
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/90 to-[#050505] z-10"></div>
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
          <Link href="/features" className="font-satoshi text-gray-300 text-[15px] font-bold tracking-wide hover:text-white transition-colors">Features</Link>
          <Link href="/about" className="font-satoshi text-[#0df904] text-[15px] font-bold tracking-wide drop-shadow-[0_0_10px_rgba(13,249,4,0.5)] transition-colors">About</Link>
          <Link href="/dashboard" className="font-satoshi text-gray-300 text-[15px] font-bold tracking-wide hover:text-white transition-colors">Dashboard</Link>
        </nav>

        <Link href="/auth" className="pointer-events-auto absolute top-8 right-6 md:right-12">
          <h1 className="text-2xl md:text-3xl font-transformers tracking-widest text-white hover:text-[#cba6f7] transition-all">
            LOG IN
          </h1>
        </Link>
      </motion.div>

    
      <div className="relative z-20 w-full h-[85vh] flex flex-col justify-center items-center text-center px-4">
        <motion.p 
          initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.2 }}
          className="font-bold tracking-[0.4em] uppercase text-xs md:text-sm text-gray-400 mb-6"
        >
          The Gamer's Manifesto
        </motion.p>
        
        <motion.h1 
          initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.5, ease: "easeOut", delay: 0.4 }}
          className="font-transformers text-[12vw] md:text-7xl lg:text-[7rem] leading-none uppercase tracking-widest drop-shadow-2xl flex flex-row flex-wrap justify-center gap-x-4 gap-y-2 md:gap-x-6"
        >
          <span className="text-white">THE</span>
          <span className="text-[#0df904] drop-shadow-[0_0_30px_rgba(13,249,4,0.6)]">ORIGIN</span>
          <span className="text-white">STORY</span>
        </motion.h1>

  
        <motion.div 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2, duration: 1 }}
          className="absolute bottom-12 left-1/2 transform -translate-x-1/2 flex flex-col items-center gap-2 text-white/50"
        >
          <span className="text-[10px] font-bold tracking-widest uppercase">Scroll</span>
          <motion.div animate={{ y: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 1.5 }} className="w-px h-12 bg-gradient-to-b from-white/50 to-transparent"></motion.div>
        </motion.div>
      </div>

    
      <main className="relative z-20 w-full max-w-7xl mx-auto px-6 pb-32">
        <motion.div 
          initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: false, margin: "-20%" }} transition={{ duration: 0.8 }}
          className="flex flex-col md:flex-row items-center gap-12 md:gap-24 mb-32 md:mb-48"
        >
          
          <div className="w-full md:w-1/2 relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-gray-800 to-gray-900 rounded-3xl blur opacity-30 group-hover:opacity-60 transition duration-1000"></div>
            <div className="relative aspect-square md:aspect-[4/5] rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
              <img src="/images/origin-dark.jpg" alt="The Void" className="w-full h-full object-cover filter grayscale-[50%] contrast-125" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent"></div>
            </div>
          </div>

         
          <div className="w-full md:w-1/2 flex flex-col justify-center">
            <h2 className="font-transformers text-4xl md:text-5xl text-white tracking-widest mb-6 leading-tight">
              WHEN THE SCREEN <br/><span className="text-gray-500">GOES BLACK.</span>
            </h2>
            <div className="space-y-6 text-gray-300 font-medium text-lg leading-relaxed">
              <p>
                Every gamer knows the feeling. The final cutscene finishes, the credits roll, the lobby shuts down, and the console powers off.
              </p>
              <p>
                We spend thousands of hours in these virtual worlds. We build empires, we save galaxies, we suffer crushing defeats, and we pull off miraculous victories. But as the years pass, those vivid memories slowly fade into fragmented nostalgia.
              </p>
              <p className="text-white border-l-2 border-[#ff4d4d] pl-6 py-2 italic bg-white/5 rounded-r-lg">
                "We realized we were losing our own history. The stories that shaped us were disappearing into the void."
              </p>
            </div>
          </div>
        </motion.div>

       
        <motion.div 
          initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: false, margin: "-20%" }} transition={{ duration: 0.8 }}
          className="flex flex-col md:flex-row-reverse items-center gap-12 md:gap-24 mb-32 md:mb-48"
        >
          
          <div className="w-full md:w-1/2 relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-[#0df904] to-[#0bc004] rounded-3xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
            <div className="relative aspect-square md:aspect-[4/5] rounded-3xl overflow-hidden border border-[#0df904]/30 shadow-2xl">
              <img src="/images/sanctuary.jpg" alt="The Sanctuary" className="w-full h-full object-cover opacity-90" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
            </div>
          </div>

          
          <div className="w-full md:w-1/2 flex flex-col justify-center md:text-right">
            <h2 className="font-transformers text-4xl md:text-5xl text-white tracking-widest mb-6 leading-tight">
              FORGING A <br/><span className="text-[#0df904] drop-shadow-[0_0_15px_rgba(13,249,4,0.5)]">SANCTUARY.</span>
            </h2>
            <div className="space-y-6 text-gray-300 font-medium text-lg leading-relaxed">
              <p>
                Questlog wasn't built to be just another database or a sterile spreadsheet of achievements. It was forged to be a living vault.
              </p>
              <p>
                We wanted a place where the emotional weight of a narrative twist is preserved right alongside your K/D ratio. A platform that treats your gaming journey with the same cinematic reverence that the developers put into the games themselves.
              </p>
              <p>
                This is your legacy, perfectly preserved.
              </p>
            </div>
          </div>
        </motion.div>

       
        <motion.div 
          initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: false, margin: "-10%" }} transition={{ duration: 0.8 }}
          className="w-full text-center"
        >
          <div className="mb-16">
            <h2 className="text-[#cba6f7] font-bold tracking-[0.3em] uppercase text-xs md:text-sm mb-4 drop-shadow-[0_0_10px_rgba(203,166,247,0.3)]">
              United by the Controller
            </h2>
            <h3 className="font-transformers text-4xl md:text-5xl text-white tracking-widest leading-none drop-shadow-lg">
              FOR EVERY KIND OF PLAYER
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {communityRoles.map((role, idx) => (
              <div 
                key={idx} 
                className="bg-[#0a0a0a]/60 backdrop-blur-md border border-white/10 rounded-3xl p-8 flex flex-col items-center text-center hover:bg-[#111] transition-all duration-300 group shadow-xl"
                style={{ '--hover-color': role.color }}
              >
                <div 
                  className="w-16 h-16 rounded-full mb-6 border-2 flex items-center justify-center transition-all duration-500 shadow-[0_0_15px_rgba(0,0,0,0.5)]"
                  style={{ borderColor: role.color, color: role.color }}
                >
                  <span className="font-transformers text-2xl">0{idx + 1}</span>
                </div>
                <h4 className="font-transformers text-2xl tracking-widest text-white mb-2">{role.title}</h4>
                <span className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: role.color }}>{role.subtitle}</span>
                <p className="text-gray-400 text-sm font-medium leading-relaxed">{role.desc}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </main>

      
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