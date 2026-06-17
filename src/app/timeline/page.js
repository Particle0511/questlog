"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "next-auth/react"; 
import { useRouter } from "next/navigation"; 

export default function TimelinePage() {
  const { data: session, status } = useSession(); 
  const router = useRouter(); 

  const [isLoading, setIsLoading] = useState(true);
  const [timelineData, setTimelineData] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [avatarId, setAvatarId] = useState(1);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth");
    }
  }, [status, router]);

  useEffect(() => {
    const savedAvatar = localStorage.getItem("userAvatarId");
    if (savedAvatar) setAvatarId(parseInt(savedAvatar));
  }, []);

  useEffect(() => {
    const fetchTimelineData = async () => {
      if (status === "loading" || status === "unauthenticated") return;

      try {
        const res = await fetch("/api/timeline");
        if (res.ok) {
          const data = await res.json();
          
          if (data.grouped) {
            const formattedTimeline = Object.keys(data.grouped)
              .sort((a, b) => b - a)
              .map(year => {
                return {
                  year: year,
                  events: data.grouped[year].map((memory) => {
                    const dateObj = new Date(memory.loggedDate);
                    const formattedDate = dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
                    
                    return {
                      id: memory.gameId || memory.id, 
                      type: memory.experienceType, // Read the type from DB
                      title: memory.game?.title || "Unknown Game",
                      date: `Logged on ${formattedDate}`,
                      quote: memory.text ? `"${memory.text}"` : "",
                      image: memory.game?.coverImageUrl || "/images/placeholder.jpg" 
                    };
                  })
                };
              });

            setTimelineData(formattedTimeline);
          }
        }
      } catch (error) {
        console.error("Failed to fetch timeline:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTimelineData();
  }, [status]);


  const filteredTimeline = timelineData.map(yearGroup => {
    const filteredEvents = yearGroup.events.filter(event => 
      event.type !== "ESPORTS" && 
      (event.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (event.quote && event.quote.toLowerCase().includes(searchQuery.toLowerCase())))
    );
    return { ...yearGroup, events: filteredEvents };
  }).filter(yearGroup => yearGroup.events.length > 0);

  if (status === "loading" || status === "unauthenticated") {
    return (
      <div className="w-screen h-screen bg-black flex items-center justify-center">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} className="w-12 h-12 border-4 border-[#0df904] border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="relative flex h-screen w-screen bg-black text-white font-satoshi overflow-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <img src="/images/timeline-bg.png" alt="Timeline Background" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/40 to-black/80"></div>
      </div>

      <aside className="relative w-64 h-full flex flex-col justify-between border-r-2 border-t-2 border-[#cba6f7] rounded-tr-[40px] bg-[#030303] z-20 shadow-[5px_0_25px_rgba(0,0,0,0.8)]">
        <div>
          <div className="relative px-8 pt-10 pb-12">
            <div className="absolute top-8 left-6 w-32 h-16 bg-[#0df904] opacity-20 blur-2xl rounded-full pointer-events-none"></div>
            <Link href="/">
              <h1 className="relative font-transformers text-3xl tracking-widest text-white hover:text-gray-200 transition-colors">
                QUESTLOG
              </h1>
            </Link>
          </div>

          <nav className="flex flex-col w-full">
            <SidebarLink href="/dashboard" label="Home" />
            <SidebarLink href="/timeline" label="Timeline" active={true} />
            <SidebarLink href="/library" label="Library" />
            <SidebarLink href="/memories" label="Memories" />
            <SidebarLink href="/memory-vault" label="Memory Vault" />
            <SidebarLink href="/esports-hub" label="Esports Hub" />
            <SidebarLink href="/profile" label="Profile" />
            <SidebarLink href="/settings" label="Settings" />
          </nav>
        </div>

        <Link href="/wrapped" className="block w-full">
          <div className="w-full bg-[#cba6f7] text-black p-6 cursor-pointer hover:bg-[#b98df0] transition-colors flex items-center justify-between rounded-bl-none group shadow-[0_0_20px_rgba(203,166,247,0.5)]">
            <p className="font-bold text-sm leading-tight pr-4">Check out your<br />2026 Wrapped!</p>
            <svg className="w-6 h-6 transform group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 19L19 5M19 5v10M19 5H9" />
            </svg>
          </div>
        </Link>
      </aside>

      <main className="relative flex-1 h-full overflow-y-auto px-12 py-10 z-10">
        <header className="flex justify-between items-center w-full mb-12">
          <div className="relative w-full max-w-md">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input 
              type="text" 
              placeholder="Search games, memories..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-100/90 backdrop-blur-md text-black font-medium rounded-full py-3 pl-12 pr-6 focus:outline-none focus:ring-2 focus:ring-[#cba6f7] transition-all"
            />
          </div>

          <Link href="/profile">
            <div className="w-12 h-12 bg-[#cba6f7] rounded-full flex items-center justify-center cursor-pointer hover:scale-105 transition-transform shadow-[0_0_15px_rgba(203,166,247,0.5)] overflow-hidden border-2 border-[#cba6f7]">
              <img src={session?.user?.image || `/images/avatars/${avatarId}.png`} alt="User Avatar" className="w-full h-full object-cover" />
            </div>
          </Link>
        </header>

        {isLoading ? (
          <div className="w-full h-64 flex items-center justify-center">
             <motion.div 
               animate={{ rotate: 360 }} 
               transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
               className="w-12 h-12 border-4 border-[#0df904] border-t-transparent rounded-full"
             />
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            
            <div className="mb-10">
              <h2 className="font-transformers text-4xl md:text-5xl text-[#0df904] drop-shadow-[0_0_15px_rgba(13,249,4,0.4)] tracking-wide mb-2 uppercase">
                MY GAMING LIFE TIMELINE
              </h2>
              <p className="text-gray-200 text-lg drop-shadow-md">Your journey through games and beyond.</p>
            </div>

            {filteredTimeline.length === 0 ? (
              <div className="w-full flex flex-col items-center justify-center py-20 border-2 border-dashed border-white/10 rounded-[40px] bg-[#051804]/40 backdrop-blur-sm">
                <svg className="w-16 h-16 text-gray-500 mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="font-transformers text-2xl text-gray-400 tracking-widest mb-3">NO TIMELINE EVENTS</h3>
                <p className="text-gray-500 font-medium text-lg text-center max-w-md">
                  {searchQuery 
                    ? `No timeline events found matching "${searchQuery}"` 
                    : "Your timeline is empty. Log your first memory to start tracking your journey!"}
                </p>
              </div>
            ) : (
              <div className="max-w-4xl pb-12">
                <AnimatePresence>
                  {filteredTimeline.map((yearGroup) => (
                    <motion.div 
                      key={yearGroup.year}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="mb-10"
                    >
                      <h3 className="font-transformers text-3xl text-[#cba6f7] tracking-widest mb-6 drop-shadow-md">
                        {yearGroup.year}
                      </h3>
                      
                      <div className="relative border-l-2 border-[#cba6f7]/50 ml-3 pl-8 space-y-6">
                        {yearGroup.events.map((event) => (
                          <TimelineItem key={event.id} {...event} />
                        ))}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}

          </motion.div>
        )}
      </main>
    </div>
  );
}

function SidebarLink({ href, label, active }) {
  return (
    <Link href={href}>
      <div className={`px-8 py-4 font-bold text-lg transition-all ${
        active 
          ? "bg-[#cba6f7] text-black shadow-[0_0_20px_rgba(203,166,247,0.3)]" 
          : "text-gray-300 hover:text-[#cba6f7] hover:bg-white/5"
      }`}>
        {label}
      </div>
    </Link>
  );
}

function TimelineItem({ id, image, title, date, quote }) {
  return (
    <Link href={`/game/${id}`} className="block w-full">
      <motion.div 
        initial={{ opacity: 0, y: 10 }} 
        animate={{ opacity: 1, y: 0 }} 
        className="relative flex items-center bg-[#051804]/80 backdrop-blur-md border border-[#0df904]/30 rounded-2xl p-4 shadow-[0_5px_15px_rgba(0,0,0,0.5)] hover:border-[#0df904]/70 transition-colors group cursor-pointer"
      >
        <div className="absolute -left-[37px] top-1/2 transform -translate-y-1/2 w-4 h-4 bg-black border-2 border-[#cba6f7] rounded-full group-hover:bg-[#cba6f7] group-hover:shadow-[0_0_10px_rgba(203,166,247,0.8)] transition-all z-10"></div>
        
        <img src={image} alt={title} className="w-16 h-24 md:w-20 md:h-28 object-cover rounded-lg shadow-md bg-gray-800 mr-6" />
        
        <div className="flex flex-col justify-center">
          <h4 className="text-xl font-bold text-[#0df904] mb-1 group-hover:text-white transition-colors drop-shadow-md">{title}</h4>
          <span className="text-sm text-gray-300 font-medium mb-3">{date}</span>
          {quote && <p className="text-[#cba6f7] italic text-sm md:text-base opacity-90">{quote}</p>}
        </div>
      </motion.div>
    </Link>
  );
}