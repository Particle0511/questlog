"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function LibraryPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(true);
  const [games, setGames] = useState([]);
  const [avatarId, setAvatarId] = useState(1);
  

  const [activeTab, setActiveTab] = useState("All");
  const [librarySearch, setLibrarySearch] = useState("");
  const [sortOrder, setSortOrder] = useState("Recently Added"); 

  
  const [globalSearch, setGlobalSearch] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

 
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
    const fetchLibraryData = async () => {
      if (status === "loading" || status === "unauthenticated") return;
      
      try {
        const res = await fetch("/api/library");
        if (res.ok) {
          const data = await res.json();
        
          const formattedGames = data.map(item => ({
            id: item.game.id,
            title: item.game.title,
           
            status: item.status.charAt(0) + item.status.slice(1).toLowerCase(),
            image: item.game.coverImageUrl,
            releaseYear: item.game.releaseYear,
            addedAt: item.addedAt
          }));
          setGames(formattedGames);
        }
      } catch (error) {
        console.error("Failed to fetch library:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLibraryData();
  }, [status]);

  
  useEffect(() => {
    const fetchGlobalGames = async () => {
      if (globalSearch.trim().length > 1) {
        setIsSearching(true);
        try {
          const res = await fetch(`/api/games?q=${globalSearch}`);
          const data = await res.json();
          setSearchResults(data || []);
        } catch (error) {
          console.error("Global search failed:", error);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults([]);
      }
    };

    
    const timeoutId = setTimeout(() => fetchGlobalGames(), 300);
    return () => clearTimeout(timeoutId);
  }, [globalSearch]);


  const tabs = ["All", "Currently Playing", "Completed", "Dropped", "Wishlist", "Watched Only"];


  let processedGames = games.filter(game => {
    
    const tabMatchMap = {
      "Currently Playing": "Playing",
      "Watched Only": "Watched"
    };
    const targetStatus = tabMatchMap[activeTab] || activeTab;

    const matchesTab = activeTab === "All" || game.status === targetStatus;
    const matchesSearch = game.title.toLowerCase().includes(librarySearch.toLowerCase());
    return matchesTab && matchesSearch;
  });

 
  processedGames.sort((a, b) => {
    if (sortOrder === "Alphabetical") {
      return a.title.localeCompare(b.title);
    } else if (sortOrder === "Release Date") {
      return b.releaseYear - a.releaseYear; 
    } else {
      // Recently Added
      return new Date(b.addedAt) - new Date(a.addedAt); 
    }
  });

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
        <img src="/images/timeline-bg.png" alt="Library Background" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/60 to-black/90"></div>
      </div>

     
      <aside className="relative w-64 h-full flex flex-col justify-between border-r-2 border-t-2 border-[#cba6f7] rounded-tr-[40px] bg-[#030303] z-20 shadow-[5px_0_25px_rgba(0,0,0,0.8)]">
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

        <Link href="/wrapped" className="block w-full">
          <div className="w-full bg-[#cba6f7] text-black p-6 cursor-pointer hover:bg-[#b98df0] transition-colors flex items-center justify-between rounded-bl-none group shadow-[0_0_20px_rgba(203,166,247,0.5)]">
            <p className="font-bold text-sm leading-tight pr-4">Check out your<br />2026 Wrapped!</p>
            <svg className="w-6 h-6 transform group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 19L19 5M19 5v10M19 5H9" /></svg>
          </div>
        </Link>
      </aside>

     
      <main className="relative flex-1 h-full overflow-y-auto px-12 py-10 z-10 flex flex-col">
        
        
        <header className="flex justify-between items-center w-full mb-10">
          
         
          <div className="relative w-full max-w-md z-[100]">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </div>
            <input 
              type="text" 
              placeholder="Search global games database to add..." 
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              className="w-full bg-gray-100/90 backdrop-blur-md text-black font-medium rounded-full py-3 pl-12 pr-6 focus:outline-none focus:ring-2 focus:ring-[#0df904] transition-all shadow-lg"
            />
            
           
            <AnimatePresence>
              {globalSearch.length > 1 && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                  className="absolute top-14 left-0 w-full bg-[#1c1826]/95 backdrop-blur-xl border border-[#0df904]/50 rounded-2xl shadow-[0_15px_40px_rgba(0,0,0,0.8)] max-h-80 overflow-y-auto custom-scrollbar flex flex-col z-[100]"
                >
                  {isSearching ? (
                    <div className="p-6 text-center text-[#0df904] font-bold tracking-widest text-sm">SCANNING DATABASE...</div>
                  ) : searchResults.length > 0 ? (
                    searchResults.map(game => (
                      <Link key={game.id} href={`/game/${game.id}`}>
                        <div className="flex items-center gap-4 p-3 hover:bg-[#0df904]/10 transition-colors cursor-pointer border-b border-white/5 last:border-0 group">
                          <img src={game.coverImageUrl} alt={game.title} className="w-10 h-14 object-cover rounded shadow-md bg-gray-900 group-hover:scale-105 transition-transform" />
                          <div className="flex flex-col">
                            <span className="font-bold text-white group-hover:text-[#0df904] transition-colors">{game.title}</span>
                            <span className="text-xs text-gray-400 font-medium">{game.releaseYear} • {game.developer}</span>
                          </div>
                        </div>
                      </Link>
                    ))
                  ) : (
                    <div className="p-6 text-center text-gray-400 text-sm">No games found in global database.</div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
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
        ) : (
          <motion.div className="flex flex-col flex-1" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            
            <h2 className="font-transformers text-4xl md:text-5xl text-[#0df904] drop-shadow-[0_0_15px_rgba(13,249,4,0.4)] tracking-wide mb-6 uppercase">
              MY LIBRARY
            </h2>

            <div className="flex flex-wrap items-center gap-2 mb-8 border-b border-white/10 pb-4">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-6 py-2 rounded-full font-bold text-sm md:text-base transition-all ${
                    activeTab === tab 
                      ? "bg-[#cba6f7] text-black shadow-[0_0_15px_rgba(203,166,247,0.4)]" 
                      : "text-gray-300 hover:text-white hover:bg-white/10"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="flex justify-between items-center w-full mb-8 z-10">
              <div className="relative w-64">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                </div>
                <input 
                  type="text" 
                  placeholder="Filter local library..." 
                  value={librarySearch}
                  onChange={(e) => setLibrarySearch(e.target.value)}
                  className="w-full bg-white/10 border border-white/20 text-white placeholder-gray-400 text-sm rounded-full py-2 pl-10 pr-4 focus:outline-none focus:border-[#cba6f7] focus:bg-white/20 transition-all"
                />
              </div>

              <div className="relative">
                <select 
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  className="appearance-none bg-white/10 border border-white/20 text-white text-sm rounded-full py-2 pl-4 pr-10 focus:outline-none focus:border-[#cba6f7] cursor-pointer outline-none"
                >
                  <option className="bg-black text-white">Recently Added</option>
                  <option className="bg-black text-white">Alphabetical</option>
                  <option className="bg-black text-white">Release Date</option>
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                </div>
              </div>
            </div>

            
            {processedGames.length === 0 ? (
              <div className="w-full text-center py-20 flex-1 flex flex-col items-center">
                <svg className="w-16 h-16 text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                <p className="text-gray-400 font-medium text-lg">No games found.</p>
                <p className="text-gray-500 text-sm mt-2">Use the search bar at the top to find games and add them to your library.</p>
              </div>
            ) : (
              <motion.div layout className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-12">
                <AnimatePresence>
                  {processedGames.map((game) => (
                    <GameCard key={game.id} game={game} />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}

          </motion.div>
        )}
      </main>

      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(0,0,0,0.5); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(13,249,4,0.3); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(13,249,4,0.6); }
      `}} />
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

function GameCard({ game }) {
  let statusColor = "text-gray-400";
  if (game.status === "Completed") statusColor = "text-[#0df904]"; 
  if (game.status === "Playing") statusColor = "text-[#00d8ff]"; 
  if (game.status === "Wishlist") statusColor = "text-gray-300"; 
  if (game.status === "Dropped") statusColor = "text-red-500"; 

  return (
    <Link href={`/game/${game.id}`} className="block h-full">
      <motion.div 
        layout
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.25 }}
        className="bg-[#051804]/60 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden hover:border-[#0df904]/80 hover:shadow-[0_0_20px_rgba(13,249,4,0.3)] transition-all cursor-pointer group flex flex-col h-full"
      >
        <div className="w-full h-44 overflow-hidden relative">
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10"></div>
          <img 
            src={game.image} 
            alt={game.title} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 bg-gray-900" 
          />
        </div>
        <div className="p-4 flex justify-between items-end relative z-20 -mt-8 bg-gradient-to-t from-black to-black/80 flex-1">
          <h4 className="text-xl font-bold text-white tracking-wide drop-shadow-md">{game.title}</h4>
          <span className={`text-sm font-bold ${statusColor}`}>{game.status}</span>
        </div>
      </motion.div>
    </Link>
  );
}