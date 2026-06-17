"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useSession } from "next-auth/react";

export default function EsportsDetailPage() {
  const { data: session, status } = useSession();
  const params = useParams();
  const router = useRouter();
  const memoryId = params.id;

  const [isLoading, setIsLoading] = useState(true);
  const [memory, setMemory] = useState(null);
  const [avatarId, setAvatarId] = useState(1);
  const [activeTab, setActiveTab] = useState("Overview");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/auth");
  }, [status, router]);

  useEffect(() => {
    const savedAvatar = localStorage.getItem("userAvatarId");
    if (savedAvatar) setAvatarId(parseInt(savedAvatar));
  }, []);
  
  useEffect(() => {
    const fetchEsportsMemory = async () => {
      if (status === "loading" || status === "unauthenticated") return;

      try {
        const res = await fetch("/api/esports");
        if (res.ok) {
          const data = await res.json();
          // Find the specific memory requested
          const targetMemory = (data.memories || []).find(m => m.id === memoryId);
          
          if (targetMemory) {
            // Need to fetch full memory details because the hub API limits returned text
            const fullMemoryRes = await fetch(`/api/games/${targetMemory.gameId || targetMemory.id}`);
            const fullData = await fullMemoryRes.json();
            
            setMemory({
              ...targetMemory,
              fullQuote: fullData.memoryText,
              journey: fullData.journey,
              achievements: fullData.achievements,
              screenshots: fullData.screenshots,
              character: fullData.character || "N/A"
            });
          }
        }
      } catch (error) {
        console.error("Fetch Error:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchEsportsMemory();
  }, [memoryId, status]);

  const tabs = ["Overview", "Match Experience", "Highlights", "Event Gallery"];

  if (status === "loading" || status === "unauthenticated") {
    return (
      <div className="w-screen h-screen bg-black flex items-center justify-center">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} className="w-12 h-12 border-4 border-[#0df904] border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen bg-black text-white font-satoshi overflow-hidden">
      
      <aside className="relative w-64 h-full flex flex-col justify-between border-r-2 border-t-2 border-[#cba6f7] rounded-tr-[40px] bg-[#030303] z-30 shadow-[5px_0_25px_rgba(0,0,0,0.8)]">
        <div>
          <div className="relative px-8 pt-10 pb-12">
            <div className="absolute top-8 left-6 w-32 h-16 bg-[#0df904] opacity-20 blur-2xl rounded-full pointer-events-none"></div>
            <Link href="/">
              <h1 className="relative font-transformers text-3xl tracking-widest text-white hover:text-gray-200 transition-colors">QUESTLOG</h1>
            </Link>
          </div>
          <nav className="flex flex-col w-full">
            <SidebarLink href="/dashboard" label="Home" />
            <SidebarLink href="/timeline" label="Timeline" />
            <SidebarLink href="/library" label="Library" />
            <SidebarLink href="/memories" label="Memories" />
            <SidebarLink href="/memory-vault" label="Memory Vault" />
            <SidebarLink href="/esports-hub" label="Esports Hub" active={true} />
            <SidebarLink href="/profile" label="Profile" />
            <SidebarLink href="/settings" label="Settings" />
          </nav>
        </div>
        <div className="mt-auto">
          <Link href="/wrapped" className="block w-full">
            <div className="w-full bg-[#cba6f7] text-black p-6 cursor-pointer hover:bg-[#b98df0] transition-colors flex items-center justify-between rounded-bl-none group shadow-[0_0_20px_rgba(203,166,247,0.5)]">
              <p className="font-bold text-sm leading-tight pr-4">Check out your<br />2026 Wrapped!</p>
              <svg className="w-6 h-6 transform group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 19L19 5M19 5v10M19 5H9" /></svg>
            </div>
          </Link>
        </div>
      </aside>

      <main className="relative flex-1 h-full overflow-y-auto z-10 flex flex-col">
        
        <header className="flex justify-between items-center w-full px-12 py-10 pb-6 z-20 bg-black">
          <div className="relative w-full max-w-md"></div>
          <Link href="/profile">
            <div className="w-12 h-12 bg-[#cba6f7] rounded-full flex items-center justify-center cursor-pointer hover:scale-105 transition-transform shadow-[0_0_15px_rgba(203,166,247,0.5)] overflow-hidden border-2 border-[#cba6f7]">
              <img src={session?.user?.image || `/images/avatars/${avatarId}.png`} alt="User Avatar" className="w-full h-full object-cover" />
            </div>
          </Link>
        </header>

        {isLoading ? (
          <div className="w-full h-full flex items-center justify-center flex-1">
             <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} className="w-12 h-12 border-4 border-[#0df904] border-t-transparent rounded-full" />
          </div>
        ) : !memory ? (
          <div className="w-full h-full flex items-center justify-center flex-1 flex-col">
            <h2 className="text-3xl font-transformers text-red-500 mb-4">MATCH RECORD LOST</h2>
            <p className="text-gray-400 mb-6">This esports memory could not be found.</p>
            <button onClick={() => router.back()} className="text-[#cba6f7] underline hover:text-white transition-colors">Go Back</button>
          </div>
        ) : (
          <motion.div className="flex flex-col flex-1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            
          
            <div className="relative w-full h-[350px] flex items-end">
              <div className="absolute inset-0 z-0">
                <img src={memory.image} alt={memory.title} className="w-full h-full object-cover object-center" />
                <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
              </div>

              <div className="relative z-10 w-full px-12 pb-8 flex flex-col">
                <button 
                  onClick={() => router.back()} 
                  className="group flex items-center space-x-2 text-gray-300 hover:text-[#0df904] transition-all duration-300 mb-6 w-fit bg-black/40 hover:bg-black/60 px-5 py-2 rounded-full backdrop-blur-md border border-white/10 hover:border-[#0df904]/50 shadow-lg"
                >
                  <svg className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                  <span className="font-bold tracking-widest text-xs uppercase pt-[2px]">BACK</span>
                </button>
                
                <h2 className="font-transformers text-5xl md:text-6xl lg:text-[5rem] text-[#0df904] drop-shadow-[0_0_20px_rgba(13,249,4,0.6)] uppercase mb-4 tracking-wider leading-none">
                  {memory.title}
                </h2>

                <div className="flex flex-wrap items-center gap-6 text-gray-200 text-sm md:text-base font-medium">
                  <div className="flex items-center gap-2 bg-[#cba6f7]/20 border border-[#cba6f7] text-[#cba6f7] px-4 py-1.5 rounded-full font-bold uppercase tracking-widest text-xs">
                    ESPORTS EVENT
                  </div>
                </div>
              </div>
            </div>

            <div className="px-12 mt-4 border-b border-white/10 flex gap-8">
              {tabs.map((tab) => (
                <button key={tab} onClick={() => setActiveTab(tab)} className={`pb-4 text-lg font-bold transition-all border-b-2 ${activeTab === tab ? "border-[#cba6f7] text-[#cba6f7] drop-shadow-[0_0_10px_rgba(203,166,247,0.5)]" : "border-transparent text-gray-400 hover:text-gray-200"}`}>{tab}</button>
              ))}
            </div>

            <div className="px-12 py-8 grid grid-cols-1 md:grid-cols-2 gap-16 pb-20">
              
              {activeTab === "Overview" && (
                <>
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                    <motion.div 
                      className="relative w-full rounded-[2.5rem] p-10 overflow-hidden shadow-[0_0_30px_rgba(13,249,4,0.1)] group min-h-[300px] border border-[#0df904]/20"
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-[#0a0a0a] via-[#051804] to-[#0a0a0a] z-0"></div>
                      <div className="relative z-10 flex flex-col h-full items-center text-center justify-center">
                        <span className="text-[#0df904] text-xs font-bold tracking-[0.4em] uppercase mb-6 border border-[#0df904]/30 px-6 py-2 rounded-full bg-[#0df904]/5 backdrop-blur-md">
                          CORE MEMORY
                        </span>
                        <div className="relative px-8">
                          <h2 className="font-transformers text-[6rem] text-white/5 absolute -top-8 -left-4 select-none leading-none">"</h2>
                          <p className="text-gray-200 text-xl md:text-2xl leading-relaxed italic font-serif relative z-10 font-medium">
                            {memory.fullQuote || memory.quote}
                          </p>
                          <h2 className="font-transformers text-[6rem] text-white/5 absolute -bottom-10 -right-4 select-none leading-none transform rotate-180">"</h2>
                        </div>
                      </div>
                    </motion.div>
                  </motion.div>

                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                    <h3 className="font-transformers text-2xl text-[#cba6f7] tracking-widest mb-4 drop-shadow-md">MATCH STATS</h3>
                    <div className="space-y-6">
                      <div>
                        <p className="text-gray-400 text-sm mb-1">Supported Team / Player</p>
                        <p className="text-xl font-bold text-white uppercase">{memory.character || "General Viewer"}</p>
                      </div>
                    </div>
                  </motion.div>
                </>
              )}

              {activeTab === "Match Experience" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="col-span-2">
                  <h3 className="font-transformers text-3xl text-[#cba6f7] tracking-widest mb-6">EVENT VIBE</h3>
                  {memory.journey ? (
                    <div className="bg-[#1c1826]/40 border border-[#cba6f7]/20 p-8 rounded-2xl">
                      <p className="text-gray-200 text-lg leading-relaxed whitespace-pre-wrap">{memory.journey}</p>
                    </div>
                  ) : (
                    <p className="text-gray-500 italic text-lg">No experience logged.</p>
                  )}
                </motion.div>
              )}

              {activeTab === "Highlights" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="col-span-2">
                  <h3 className="font-transformers text-3xl text-[#0df904] tracking-widest mb-6">LEGENDARY PLAYS</h3>
                  {memory.achievements ? (
                    <div className="flex flex-wrap gap-4">
                      {memory.achievements.split(',').map((ach, idx) => (
                        <div key={idx} className="bg-[#0df904]/10 border border-[#0df904]/30 px-6 py-3 rounded-xl shadow-lg flex items-center gap-3">
                          <svg className="w-6 h-6 text-[#0df904]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                          <span className="text-white font-bold">{ach.trim()}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 italic text-lg">No highlights logged.</p>
                  )}
                </motion.div>
              )}

              {activeTab === "Event Gallery" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="col-span-2">
                  <h3 className="font-transformers text-3xl text-white tracking-widest mb-6">EVENT GALLERY</h3>
                  {memory.screenshots ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      <div className="w-full aspect-video rounded-2xl overflow-hidden border border-white/10 shadow-lg group bg-black/50">
                        <img 
                          src={memory.screenshots} 
                          alt="Event Screenshot" 
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                          onError={(e) => { e.target.src = '/images/placeholder.jpg'; }} 
                        />
                      </div>
                    </div>
                  ) : (
                    <p className="text-gray-500 italic text-lg">No images uploaded.</p>
                  )}
                </motion.div>
              )}

            </div>
          </motion.div>
        )}

      </main>
    </div>
  );
}

function SidebarLink({ href, label, active }) {
  return (
    <Link href={href}>
      <div className={`px-8 py-4 font-bold text-lg transition-all ${active ? "bg-[#cba6f7] text-black shadow-[0_0_20px_rgba(203,166,247,0.3)]" : "text-gray-300 hover:text-[#cba6f7] hover:bg-white/5"}`}>{label}</div>
    </Link>
  );
}