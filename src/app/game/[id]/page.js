"use client";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "next-auth/react";

export default function GameDetailPage() {
  const { data: session, status } = useSession();
  const params = useParams();
  const router = useRouter();
  const gameId = params.id;

  const [isLoading, setIsLoading] = useState(true);
  const [game, setGame] = useState(null);
  const [avatarId, setAvatarId] = useState(1);
  const [userRating, setUserRating] = useState(0);
  
  const [hoursLogged, setHoursLogged] = useState(0);
  const [isEditingHours, setIsEditingHours] = useState(false);
  
  const [libraryStatus, setLibraryStatus] = useState("Not in Library");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const [memoryData, setMemoryData] = useState({
    id: null,
    text: "",
    emotion: "NEUTRAL",
    wouldPlayAgain: true,
    journey: "",
    achievements: "",
    screenshots: ""
  });
  
  const [activeTab, setActiveTab] = useState("Overview");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/auth");
  }, [status, router]);

  useEffect(() => {
    const savedAvatar = localStorage.getItem("userAvatarId");
    if (savedAvatar) setAvatarId(parseInt(savedAvatar));
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  
  useEffect(() => {
    const fetchGameDetails = async () => {
      if (status === "loading" || status === "unauthenticated") return;

      try {
        // BUG FIX: Disabled client-side caching so ratings always load fresh
        const res = await fetch(`/api/games/${gameId}`, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setGame(data);
          
          if (data.rating) setUserRating(data.rating);
          
          const formattedStatus = data.status && data.status !== "Not in Library" 
            ? data.status.charAt(0) + data.status.slice(1).toLowerCase() 
            : "Not in Library";
          setLibraryStatus(formattedStatus);
          
          const parsedHours = parseInt(data.playtime) || 0;
          setHoursLogged(parsedHours);
          
          setMemoryData({
            id: data.memoryId,
            text: data.memoryText || "",
            emotion: data.feeling || "NEUTRAL",
            wouldPlayAgain: data.replayability === "Yes",
            journey: data.journey || "",
            achievements: data.achievements || "",
            screenshots: data.screenshots || "" 
          });
        } else {
          setGame(null); 
        }
      } catch (error) {
        console.error("Fetch Error:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchGameDetails();
  }, [gameId, status]);

  const handleLibraryStatusChange = async (newStatus) => {
    setLibraryStatus(newStatus);
    setGame(prev => ({ ...prev, status: newStatus }));
    setIsDropdownOpen(false);

    try {
      await fetch("/api/library", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameId: gameId, status: newStatus.toUpperCase(), hoursLogged: hoursLogged })
      });
    } catch (error) {
      console.error("Failed to update library status:", error);
    }
  };

  const handleSaveHours = async () => {
    setIsEditingHours(false);
    setGame(prev => ({ ...prev, playtime: `${hoursLogged}h 00m` }));
    
    if (libraryStatus !== "Not in Library") {
      try {
        await fetch("/api/library", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ gameId: gameId, status: libraryStatus.toUpperCase(), hoursLogged: parseInt(hoursLogged) })
        });
      } catch (error) {
        console.error("Failed to save hours:", error);
      }
    }
  };

  const handleRating = async (newRating) => {
    setUserRating(newRating);
    setGame(prev => ({ ...prev, rating: newRating }));

    try {
      await fetch(`/api/memories/${gameId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating: newRating })
      });
    } catch (error) {
      console.error("Failed to save rating:", error);
    }
  };

  const tabs = ["Overview", "Your Journey", "Memories", "Achievements", "Screenshots"];

  const libraryOptions = [
    { value: "Playing", label: "Currently Playing" },
    { value: "Completed", label: "Completed" },
    { value: "Dropped", label: "Dropped" },
    { value: "Wishlist", label: "Wishlist" },
    { value: "Watched", label: "Watched Only" }
  ];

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
            <SidebarLink href="/library" label="Library" active={true} />
            <SidebarLink href="/memories" label="Memories" />
            <SidebarLink href="/memory-vault" label="Memory Vault" />
            <SidebarLink href="/esports-hub" label="Esports Hub" />
            <SidebarLink href="/profile" label="Profile" />
            <SidebarLink href="/settings" label="Settings" />
          </nav>
        </div>
      </aside>

      <main className="relative flex-1 h-full overflow-y-auto z-10 flex flex-col">
        
        <header className="flex justify-between items-center w-full px-12 py-10 pb-6 z-20 bg-black">
          <div className="relative w-full max-w-md">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </div>
            <input type="text" placeholder="Search games, memories..." className="w-full bg-gray-100 text-black font-medium rounded-full py-3 pl-12 pr-6 focus:outline-none focus:ring-2 focus:ring-[#cba6f7] transition-all" />
          </div>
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
        ) : !game ? (
          <div className="w-full h-full flex items-center justify-center flex-1 flex-col">
            <h2 className="text-3xl font-transformers text-red-500 mb-4">GAME NOT FOUND</h2>
            <p className="text-gray-400 mb-6">This game is not in the database.</p>
            <button onClick={() => router.back()} className="text-[#cba6f7] underline hover:text-white transition-colors">Go Back</button>
          </div>
        ) : (
          <motion.div className="flex flex-col flex-1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            
          
            <div className="relative w-full h-[350px] flex items-end">
              <div className="absolute inset-0 z-0">
                <img src={game.banner} alt={game.title} className="w-full h-full object-cover object-top" />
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
                  {game.title}
                </h2>

                <div className="flex flex-wrap items-center gap-6 text-gray-200 text-sm md:text-base mb-6 font-medium">
                  
                  <div className="relative z-50" ref={dropdownRef}>
                    <button 
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                      className="flex items-center gap-2 bg-black/40 hover:bg-black/80 border border-white/20 hover:border-[#cba6f7] text-white text-sm font-bold rounded-full py-1.5 pl-3 pr-4 focus:outline-none transition-all backdrop-blur-md shadow-lg"
                    >
                      <svg className="w-5 h-5 text-[#cba6f7]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                      <span>{libraryStatus === "Not in Library" ? "Add to Library..." : libraryStatus}</span>
                      <svg className={`w-4 h-4 text-[#cba6f7] transform transition-transform duration-300 ${isDropdownOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                    </button>

                    <AnimatePresence>
                      {isDropdownOpen && (
                        <motion.div 
                          initial={{ opacity: 0, y: -10, scale: 0.95 }} 
                          animate={{ opacity: 1, y: 0, scale: 1 }} 
                          exit={{ opacity: 0, y: -10, scale: 0.95 }}
                          transition={{ duration: 0.15 }}
                          className="absolute top-full left-0 mt-2 w-48 bg-[#0a0a0a] border border-[#cba6f7]/50 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col"
                        >
                          {libraryOptions.map(option => (
                            <button
                              key={option.value}
                              onClick={() => handleLibraryStatusChange(option.value)}
                              className={`text-left px-4 py-3 text-sm font-bold transition-colors ${
                                libraryStatus === option.label || (libraryStatus === "Playing" && option.value === "Playing")
                                  ? "bg-[#cba6f7]/20 text-[#cba6f7]"
                                  : "text-gray-300 hover:bg-white/10 hover:text-white"
                              }`}
                            >
                              {option.label}
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-[#cba6f7]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    <span>{game.releaseYear}</span>
                  </div>
                  
                 
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-[#cba6f7]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    {isEditingHours ? (
                      <div className="flex items-center gap-1">
                        <input 
                          type="number" min="0" value={hoursLogged} 
                          onChange={(e) => setHoursLogged(e.target.value)}
                          onBlur={handleSaveHours}
                          onKeyDown={(e) => { if (e.key === 'Enter') handleSaveHours(); }}
                          className="bg-black/60 border border-[#0df904] rounded px-2 py-0.5 text-white w-16 text-center focus:outline-none"
                          autoFocus
                        />
                        <span className="text-gray-300">h 00m</span>
                      </div>
                    ) : (
                      <span 
                        onClick={() => setIsEditingHours(true)} 
                        className="cursor-pointer hover:text-white border-b border-transparent hover:border-[#cba6f7] transition-colors"
                        title="Click to edit playtime"
                      >
                        {game.playtime}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {memoryData.id ? (
                    <button onClick={() => setActiveTab("Memories")} className="font-bold py-2 px-6 rounded-full transition-all duration-300 bg-[#0df904]/10 border-2 border-[#0df904] text-[#0df904] shadow-[0_0_15px_rgba(13,249,4,0.3)]">
                      View Journal
                    </button>
                  ) : (
                    <Link href="/memories">
                      <button className="font-bold py-2 px-6 rounded-full transition-all duration-300 bg-transparent border-2 border-white/20 text-gray-300 hover:text-white hover:border-[#cba6f7]">
                        + Log Memory
                      </button>
                    </Link>
                  )}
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
                    <div>
                      <h3 className="font-transformers text-2xl text-[#0df904] tracking-widest mb-4 drop-shadow-md">ABOUT</h3>
                      <p className="text-gray-300 leading-relaxed text-lg">{game.about}</p>
                    </div>
                    <div>
                      <h3 className="font-transformers text-2xl text-[#0df904] tracking-widest mb-4 drop-shadow-md">GENRES</h3>
                      <div className="flex gap-3 flex-wrap">
                        {game.genres.map(genre => (<span key={genre} className="bg-white/10 text-gray-200 px-4 py-1.5 rounded-full text-sm font-medium border border-white/5">{genre}</span>))}
                      </div>
                    </div>
                    <div>
                      <h3 className="font-transformers text-2xl text-[#0df904] tracking-widest mb-2 drop-shadow-md">DEVELOPER</h3>
                      <p className="text-gray-300 text-lg">{game.developer}</p>
                    </div>
                  </motion.div>

                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                    <h3 className="font-transformers text-2xl text-[#0df904] tracking-widest mb-4 drop-shadow-md">YOUR STATS</h3>
                    
                    <div className="space-y-6">
                      <div>
                        <p className="text-gray-400 text-sm mb-2">Your Rating</p>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <svg 
                              key={star} onClick={() => handleRating(star)}
                              className={`w-8 h-8 cursor-pointer transition-transform hover:scale-110 ${star <= userRating ? 'text-[#ffd700] drop-shadow-[0_0_8px_rgba(255,215,0,0.6)]' : 'text-gray-600 hover:text-gray-400'}`} 
                              fill="currentColor" viewBox="0 0 20 20"
                            >
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm mb-1">Your Feeling</p>
                        <p className={`text-xl font-bold ${game.feeling ? 'text-[#cba6f7]' : 'text-gray-600 italic'}`}>
                          {game.feeling || "Not Logged"}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm mb-1">Would You Play Again?</p>
                        <p className={`text-xl font-bold ${game.replayability !== '-' ? 'text-[#cba6f7]' : 'text-gray-600 italic'}`}>
                          {game.replayability}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </>
              )}

              {activeTab === "Your Journey" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="col-span-2">
                  <h3 className="font-transformers text-3xl text-[#cba6f7] tracking-widest mb-6">THE EXPERIENCE</h3>
                  {memoryData.journey ? (
                    <div className="bg-[#1c1826]/40 border border-[#cba6f7]/20 p-8 rounded-2xl">
                      <p className="text-gray-200 text-lg leading-relaxed whitespace-pre-wrap">{memoryData.journey}</p>
                    </div>
                  ) : (
                    <p className="text-gray-500 italic text-lg">No journey logged. Add this in the Memories center.</p>
                  )}
                </motion.div>
              )}

              {activeTab === "Achievements" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="col-span-2">
                  <h3 className="font-transformers text-3xl text-[#0df904] tracking-widest mb-6">NOTABLE MILESTONES</h3>
                  {memoryData.achievements ? (
                    <div className="flex flex-wrap gap-4">
                      {memoryData.achievements.split(',').map((ach, idx) => (
                        <div key={idx} className="bg-[#0df904]/10 border border-[#0df904]/30 px-6 py-3 rounded-xl shadow-lg flex items-center gap-3">
                          <svg className="w-6 h-6 text-[#0df904]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>
                          <span className="text-white font-bold">{ach.trim()}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 italic text-lg">No achievements logged. Add this in the Memories center.</p>
                  )}
                </motion.div>
              )}

              {activeTab === "Screenshots" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="col-span-2">
                  <h3 className="font-transformers text-3xl text-white tracking-widest mb-6">PHOTO GALLERY</h3>
                  {memoryData.screenshots ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      <div className="w-full aspect-video rounded-2xl overflow-hidden border border-white/10 shadow-lg group bg-black/50">
                        <img 
                          src={memoryData.screenshots} 
                          alt="User Screenshot" 
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                          onError={(e) => { e.target.src = '/images/placeholder.jpg'; }} 
                        />
                      </div>
                    </div>
                  ) : (
                    <p className="text-gray-500 italic text-lg">No screenshots uploaded. Add images in the Memories center.</p>
                  )}
                </motion.div>
              )}

              {activeTab === "Memories" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="col-span-2 flex justify-center">
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }} 
                    animate={{ opacity: 1, scale: 1 }} 
                    className="relative w-full max-w-3xl rounded-[2.5rem] p-12 overflow-hidden shadow-[0_0_50px_rgba(203,166,247,0.1)] group min-h-[350px] border border-white/5"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-[#0a0a0a] via-[#1a0b2e] to-[#0a0a0a] z-0"></div>
                    
                    <div className="absolute -top-32 -left-32 w-96 h-96 bg-[#cba6f7] rounded-full blur-[120px] opacity-20 z-0 mix-blend-screen group-hover:opacity-30 transition-opacity duration-700"></div>
                    <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-[#0df904] rounded-full blur-[120px] opacity-10 z-0 mix-blend-screen group-hover:opacity-20 transition-opacity duration-700"></div>

                    <div className="relative z-10 flex flex-col h-full items-center text-center justify-center">
                      <span className="text-[#cba6f7] text-xs font-bold tracking-[0.4em] uppercase mb-10 border border-[#cba6f7]/30 px-6 py-2 rounded-full bg-[#cba6f7]/5 backdrop-blur-md shadow-[0_0_15px_rgba(203,166,247,0.2)]">
                        {memoryData.emotion || "ARCHIVED MEMORY"}
                      </span>
                      
                      {memoryData.text ? (
                        <div className="relative px-8">
                          <h2 className="font-transformers text-[8rem] text-white/5 absolute -top-12 -left-4 select-none leading-none">"</h2>
                          <p className="text-gray-200 text-2xl md:text-3xl leading-relaxed italic font-serif relative z-10 font-medium drop-shadow-md">
                            {memoryData.text}
                          </p>
                          <h2 className="font-transformers text-[8rem] text-white/5 absolute -bottom-16 -right-4 select-none leading-none transform rotate-180">"</h2>
                        </div>
                      ) : (
                        <div className="text-center py-10">
                          <p className="text-gray-500 text-lg mb-4 italic font-serif">The journal is empty. The pages await your story.</p>
                          <Link href="/memories">
                            <button className="text-[#0df904] font-bold tracking-widest uppercase text-sm border-b border-[#0df904] pb-1 hover:text-white hover:border-white transition-colors">Write your first log</button>
                          </Link>
                        </div>
                      )}
                    </div>
                  </motion.div>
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