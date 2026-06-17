"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useSession } from "next-auth/react";

export default function LandingPage() {
  const { data: session } = useSession(); 


  const [videoState, setVideoState] = useState("initializing");

 
  useEffect(() => {
    const hasSeenIntro = sessionStorage.getItem("questlog_intro_played");
    if (hasSeenIntro) {
      setVideoState("looping"); 
    } else {
      setVideoState("loading"); 
    }
  }, []);

 
  const handleIntroComplete = () => {
    sessionStorage.setItem("questlog_intro_played", "true");
    setVideoState("looping");
  };


  if (videoState === "initializing") {
    return <div className="w-screen h-screen bg-black" />;
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black font-satoshi">
      
     
      
      
      {videoState === "loading" && (
        <video 
          className="absolute inset-0 w-full h-full object-cover z-30" 
          src="/videos/loading.mp4" autoPlay muted playsInline 
          onEnded={() => setVideoState("intro")} 
        />
      )}

      
      {(videoState === "intro" || videoState === "looping") && (
        <video 
          className="absolute inset-0 w-full h-full object-cover z-10" 
          src="/videos/homepage1.mp4" autoPlay muted playsInline 
          onEnded={handleIntroComplete} // Triggers the memory save and state change
        />
      )}

     
      {videoState === "looping" && (
        <motion.video 
          className="absolute inset-0 w-full h-full object-cover z-20" 
          src="/videos/homepage2.mp4" autoPlay loop muted playsInline 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
        />
      )}

     
      {videoState === "looping" && (
        <motion.div 
          className="absolute inset-0 z-40" 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          transition={{ duration: 2.5, ease: "easeOut" }}
        >
          
         
          <div className="absolute top-0 left-0 w-full h-24 z-50 pointer-events-none flex justify-center">
            
           
            <Link href="/" className="pointer-events-auto absolute top-8 left-12">
              <motion.h1 
                className="text-3xl md:text-4xl font-transformers tracking-widest text-white hover:drop-shadow-[0_0_15px_rgba(255,255,255,0.8)] transition-all"
                initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5, duration: 1.8, ease: "easeOut" }}
              >
                QUESTLOG
              </motion.h1>
            </Link>

           
            <motion.nav 
              className="pointer-events-auto hidden md:flex items-center space-x-14 px-16 py-4 bg-gradient-to-b from-[#0df904]/20 to-black/60 backdrop-blur-md border-b-2 border-l-2 border-r-2 border-[#0df904] rounded-b-[30px] shadow-[0_15px_35px_rgba(13,249,4,0.3)]"
              initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3, duration: 1.8, ease: "easeOut" }}
            >
             <Link href="/features" className="font-satoshi text-white text-[15px] font-bold tracking-wide hover:text-[#0df904] transition-colors drop-shadow-md">Features</Link>
              <Link href="/about" className="font-satoshi text-white text-[15px] font-bold tracking-wide hover:text-[#0df904] transition-colors drop-shadow-md">About</Link>
              <Link href="/dashboard" className="font-satoshi text-white text-[15px] font-bold tracking-wide hover:text-[#0df904] transition-colors drop-shadow-md">Dashboard</Link>
            </motion.nav>

           
            {!session && (
              <Link href="/auth" className="pointer-events-auto absolute top-8 right-12">
                <motion.h1 
                  className="text-3xl md:text-4xl font-transformers tracking-widest text-white hover:text-gray-300 transition-all"
                  initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5, duration: 1.8, ease: "easeOut" }}
                >
                  LOG IN
                </motion.h1>
              </Link>
            )}
          </div>

        
          <div className="flex flex-col justify-center items-center h-full w-full px-4 text-center mt-[12vh]">
            <motion.div 
              className="flex flex-col items-center w-full" 
              initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.8, duration: 2, ease: "easeOut" }}
            >
              
              <p className="font-satoshi text-xs md:text-sm font-bold text-white mb-4 uppercase tracking-[0.25em] drop-shadow-md">
                Your Gaming Life, Forever
              </p>
              
             
              <h2 className="font-transformers text-4xl md:text-6xl lg:text-[4rem] leading-tight uppercase tracking-wider mb-[15vh] drop-shadow-[0_0_20px_rgba(0,0,0,0.9)] whitespace-nowrap">
                <span className="text-white">THE PLACE WHERE YOUR </span>
                <span className="text-[#0df904] drop-shadow-[0_0_25px_rgba(13,249,4,0.7)]">GAMING LIFE </span>
                <span className="text-white">LIVES.</span>
              </h2>
              
             
              <p className="font-satoshi text-base md:text-[17px] text-gray-200 mb-8 font-medium max-w-2xl drop-shadow-lg">
                Track, remember and celebrate every game, moment, story and victory.
              </p>

              
              <Link href={session ? "/dashboard" : "/auth"}>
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

        </motion.div>
      )}
    </div>
  );
}