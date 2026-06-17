"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "next-auth/react"; 
import { useRouter } from "next/navigation"; 

const KNOWN_TEAMS = [
  { name: "T1", file: "t1.png", initial: "T1" },
  { name: "Natus Vincere", file: "navi.png", initial: "NAVI" },
  { name: "Gen.G", file: "geng.png", initial: "GENG" },
  { name: "Team Liquid", file: "liquid.png", initial: "TL" },
  { name: "Fnatic", file: "fnatic.png", initial: "FNC" },
  { name: "Cloud9", file: "c9.png", initial: "C9" },
  { name: "Sentinels", file: "sen.png", initial: "SEN" },
  { name: "Vitality", file: "vit.png", initial: "VIT" },
  { name: "G2 Esports", file: "g2.png", initial: "G2" },
  { name: "FaZe Clan", file: "faze.png", initial: "FAZE" },
  { name: "S8UL Esports", file: "s8ul.png", initial: "S8UL" },
  { name: "GodLike Esports", file: "godlike.png", initial: "GODL" },
  { name: "Global Esports", file: "globalesports.png", initial: "GE" },
  { name: "Orangutan Gaming", file: "orangutan.png", initial: "OG" },
  { name: "Blind Esports", file: "blind.png", initial: "BND" },
  { name: "Entity Gaming", file: "entity.png", initial: "ENT" },
  { name: "True Rippers", file: "truerippers.png", initial: "TR" },
  { name: "Team XSpark", file: "xspark.png", initial: "TX" },
  { name: "Enigma Gaming", file: "enigma.png", initial: "EG" },
  { name: "Reckoning Esports", file: "reckoning.png", initial: "REC" }
];

const KNOWN_PLAYERS = [
  { name: "Faker", file: "faker.png" },
  { name: "s1mple", file: "s1mple.png" },
  { name: "ZywOo", file: "zywoo.png" },
  { name: "TenZ", file: "tenz.png" },
  { name: "Scump", file: "scump.png" },
  { name: "Chovy", file: "chovy.png" },
  { name: "Demon1", file: "demon1.png" },
  { name: "ImperialHal", file: "imperialhal.png" },
  { name: "Mortal", file: "mortal.png" },
  { name: "Scout", file: "scout.png" },
  { name: "Jonathan", file: "jonathan.png" },
  { name: "SkRossi", file: "skrossi.png" },
  { name: "Mavi", file: "mavi.png" },
  { name: "Snax", file: "snax.png" },
  { name: "Neyoo", file: "neyoo.png" },
  { name: "Regaltos", file: "regaltos.png" },
  { name: "ClutchGod", file: "clutchgod.png" },
  { name: "Viper", file: "viper.png" }
];

export default function EsportsHubPage() {
  const { data: session, status } = useSession(); 
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(true);
  const [globalSearch, setGlobalSearch] = useState("");
  const [avatarId, setAvatarId] = useState(1);
  
  const [favoriteTeams, setFavoriteTeams] = useState([]);
  const [favoritePlayers, setFavoritePlayers] = useState([]);
  const [esportsMemories, setEsportsMemories] = useState([]);
  
  const [newsFeed, setNewsFeed] = useState([
    "ESTABLISHING UPLINK TO GLOBAL ESPORTS NETWORK...",
    "AWAITING TOURNAMENT DATA...",
  ]);

  const [isPlayerModalOpen, setIsPlayerModalOpen] = useState(false);
  const [newPlayerName, setNewPlayerName] = useState("");
  const [newPlayerDetails, setNewPlayerDetails] = useState("");
  const [playerSuggestions, setPlayerSuggestions] = useState([]);

  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [newTeamInitial, setNewTeamInitial] = useState("");
  const [newTeamColor, setNewTeamColor] = useState("text-[#cba6f7]"); 
  const [teamSuggestions, setTeamSuggestions] = useState([]);

  const themeColors = [
    { id: "purple", textClass: "text-[#cba6f7]", bgClass: "bg-[#cba6f7]" },
    { id: "blue", textClass: "text-[#4a90e2]", bgClass: "bg-[#4a90e2]" },
    { id: "green", textClass: "text-[#0df904]", bgClass: "bg-[#0df904]" },
    { id: "red", textClass: "text-[#ff4d4d]", bgClass: "bg-[#ff4d4d]" },
    { id: "yellow", textClass: "text-[#ffd700]", bgClass: "bg-[#ffd700]" },
  ];

  useEffect(() => {
    if (status === "unauthenticated") router.push("/auth");
  }, [status, router]);

  useEffect(() => {
    const savedAvatar = localStorage.getItem("userAvatarId");
    if (savedAvatar) setAvatarId(parseInt(savedAvatar));
  }, []);

  const fetchEsportsData = async () => {
    if (status === "loading" || status === "unauthenticated") return;
    try {
      const res = await fetch("/api/esports");
      if (res.ok) {
        const data = await res.json();
        setFavoriteTeams(data.teams || []);
        setFavoritePlayers(data.players || []);
        const filteredEsportsOnly = (data.memories || []).filter(m => m.experienceType !== "PLAYED");
        setEsportsMemories(filteredEsportsOnly);
      }
    } catch (error) { console.error("Failed to load esports data:", error); } 
    finally { setIsLoading(false); }
  };

  const fetchNewsFeed = async () => {
    try {
      const res = await fetch("/api/esports/news");
      if (res.ok) {
        const data = await res.json();
        if (data.headlines && data.headlines.length > 0) setNewsFeed(data.headlines);
      }
    } catch (error) { console.error("Failed to load news feed:", error); }
  };

  useEffect(() => {
    fetchEsportsData();
    fetchNewsFeed(); 
  }, [status]);

  const handleDeleteItem = async (id, type) => {
    try {
      const targetApi = type === "MEMORY" ? `/api/memories?id=${id}` : `/api/esports?id=${id}&type=${type}`;
      const res = await fetch(targetApi, { method: "DELETE" });
      if (res.ok) {
        if (type === "TEAM") setFavoriteTeams(prev => prev.filter(t => t.id !== id));
        if (type === "PLAYER") setFavoritePlayers(prev => prev.filter(p => p.id !== id));
        if (type === "MEMORY") setEsportsMemories(prev => prev.filter(m => m.id !== id));
      }
    } catch (error) { console.error(error); }
  };

  const handlePlayerInputChange = (e) => {
    const val = e.target.value;
    setNewPlayerName(val);
    if (val.length > 1) {
      setPlayerSuggestions(KNOWN_PLAYERS.filter(p => p.name.toLowerCase().includes(val.toLowerCase())));
    } else {
      setPlayerSuggestions([]);
    }
  };

  const handleTeamInputChange = (e) => {
    const val = e.target.value.toUpperCase();
    setNewTeamInitial(val);
    if (val.length > 1) {
      setTeamSuggestions(KNOWN_TEAMS.filter(t => t.name.toUpperCase().includes(val) || t.initial.includes(val)));
    } else {
      setTeamSuggestions([]);
    }
  };

  const handleAddPlayer = async (e) => {
    e.preventDefault();
    const payload = { type: "PLAYER", name: newPlayerName, details: newPlayerDetails };
    try {
      const res = await fetch("/api/esports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (res.ok) fetchEsportsData();
    } catch (error) { console.error(error); }
    setIsPlayerModalOpen(false); setNewPlayerName(""); setNewPlayerDetails(""); setPlayerSuggestions([]);
  };

  const handleAddTeam = async (e) => {
    e.preventDefault();
    const payload = { type: "TEAM", initial: newTeamInitial, color: newTeamColor };
    try {
      const res = await fetch("/api/esports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (res.ok) fetchEsportsData();
    } catch (error) { console.error(error); }
    setIsTeamModalOpen(false); setNewTeamInitial(""); setNewTeamColor("text-[#cba6f7]"); setTeamSuggestions([]);
  };

 
  const getMemoryImage = (memory) => {
   
    if (memory.character && memory.character !== "N/A") {
      const exactTag = memory.character.toLowerCase();
      
      const explicitPlayer = KNOWN_PLAYERS.find(p => p.name.toLowerCase() === exactTag);
      if (explicitPlayer) return `/images/players/${explicitPlayer.file}`;
      
      const explicitTeam = KNOWN_TEAMS.find(t => t.name.toLowerCase() === exactTag || t.initial.toLowerCase() === exactTag);
      if (explicitTeam) return `/images/teams/${explicitTeam.file}`;
    }

   
    const safeSearchString = ` ${memory.title} ${memory.quote} `.toLowerCase().replace(/[^\w\s]/g, ' '); 
    
    for (const player of KNOWN_PLAYERS) {
      if (safeSearchString.includes(` ${player.name.toLowerCase()} `)) return `/images/players/${player.file}`;
    }
    
    for (const team of KNOWN_TEAMS) {
      if (safeSearchString.includes(` ${team.name.toLowerCase()} `) || 
          safeSearchString.includes(` ${team.initial.toLowerCase()} `)) {
        return `/images/teams/${team.file}`;
      }
    }
    
    return memory.image; 
  };

  const filteredTeams = favoriteTeams.filter(team => team.initial.toLowerCase().includes(globalSearch.toLowerCase()));
  const filteredPlayers = favoritePlayers.filter(player => player.name.toLowerCase().includes(globalSearch.toLowerCase()) || player.details.toLowerCase().includes(globalSearch.toLowerCase()));
  const filteredMemories = esportsMemories.filter(memory => memory.title.toLowerCase().includes(globalSearch.toLowerCase()) || memory.quote.toLowerCase().includes(globalSearch.toLowerCase()));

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
        <img src="/images/timeline-bg.png" alt="Background" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/80 to-black/95"></div>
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

      <main className="relative flex-1 h-full overflow-y-auto px-12 pt-10 pb-24 z-10 flex flex-col">
        <header className="flex justify-between items-center w-full mb-10">
          <div className="relative w-full max-w-md">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </div>
            <input 
              type="text" placeholder="Search teams, players, memories..." 
              value={globalSearch} onChange={(e) => setGlobalSearch(e.target.value)} 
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
          <div className="w-full h-full flex items-center justify-center flex-1">
             <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} className="w-12 h-12 border-4 border-[#0df904] border-t-transparent rounded-full" />
          </div>
        ) : (
          <motion.div className="flex flex-col flex-1" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <h2 className="font-transformers text-4xl md:text-5xl text-[#0df904] drop-shadow-[0_0_15px_rgba(13,249,4,0.4)] tracking-wide mb-2 uppercase">ESPORTS HUB</h2>
            <p className="text-gray-200 text-lg drop-shadow-md mb-12">Your esports journey and memories.</p>

            <div className="flex flex-col lg:flex-row gap-16 pb-12">
              
              <div className="w-full lg:w-1/3 flex flex-col space-y-12">
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-transformers text-2xl text-[#0df904] tracking-widest">FAVORITE TEAMS</h3>
                    <button onClick={() => setIsTeamModalOpen(true)} className="text-[#cba6f7] hover:text-white font-bold text-sm bg-white/5 hover:bg-white/10 px-3 py-1 rounded-full transition-all border border-white/10 flex items-center gap-1"><span>+</span> Add</button>
                  </div>
                  <div className="flex items-center gap-4 flex-wrap">
                    {filteredTeams.length > 0 ? (
                      filteredTeams.map((team) => {
                        const matchedTeam = KNOWN_TEAMS.find(t => t.initial === team.initial || t.name.toUpperCase() === team.initial);
                        const imgPath = matchedTeam ? `/images/teams/${matchedTeam.file}` : null;

                        return (
                          <div key={team.id} className="relative w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 hover:scale-105 transition-all shadow-md group overflow-hidden">
                            <button onClick={() => handleDeleteItem(team.id, "TEAM")} className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-600 text-white font-bold text-[10px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg z-30 hover:bg-red-500">✕</button>
                            <span className={`font-bold text-xl absolute z-0 ${team.color}`}>{team.initial}</span>
                            {imgPath && (
                              <img src={imgPath} alt={team.initial} className="w-full h-full object-contain p-2 absolute z-10 bg-[#0a0a0a]" onError={(e) => { e.target.style.display = 'none'; }} />
                            )}
                          </div>
                        )
                      })
                    ) : (
                      <p className="text-gray-500 text-sm italic">No teams found.</p>
                    )}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-transformers text-2xl text-[#0df904] tracking-widest">FAVORITE PLAYERS</h3>
                    <button onClick={() => setIsPlayerModalOpen(true)} className="text-[#cba6f7] hover:text-white font-bold text-sm bg-white/5 hover:bg-white/10 px-3 py-1 rounded-full transition-all border border-white/10 flex items-center gap-1"><span>+</span> Add</button>
                  </div>
                  <div className="flex flex-col space-y-6">
                    {filteredPlayers.length > 0 ? (
                      filteredPlayers.map((player) => {
                        const matchedPlayer = KNOWN_PLAYERS.find(p => p.name.toLowerCase() === player.name.toLowerCase());
                        const imgPath = matchedPlayer ? `/images/players/${matchedPlayer.file}` : null;

                        return (
                          <div key={player.id} className="flex items-center justify-between w-full group py-1">
                            <div className="flex items-center gap-5 cursor-pointer">
                              <div className={`relative w-14 h-14 rounded-full flex items-center justify-center font-bold text-2xl shadow-lg group-hover:scale-110 transition-transform overflow-hidden ${player.bgColor} ${player.text || 'text-white'}`}>
                                <span className="absolute z-0">{player.initial}</span>
                                {imgPath && (
                                  <img src={imgPath} alt={player.name} className="w-full h-full object-cover absolute z-10 bg-black" onError={(e) => { e.target.style.display = 'none'; }} />
                                )}
                              </div>
                              <div className="flex flex-col">
                                <span className="text-white font-bold text-lg group-hover:text-[#cba6f7] transition-colors">{player.name}</span>
                                <span className="text-gray-400 text-sm font-medium">{player.details}</span>
                              </div>
                            </div>
                            <button onClick={() => handleDeleteItem(player.id, "PLAYER")} className="text-gray-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity pr-2 font-bold text-sm">Remove</button>
                          </div>
                        )
                      })
                    ) : (
                      <p className="text-gray-500 text-sm italic">No players found.</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="w-full lg:w-2/3 flex flex-col">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-transformers text-2xl text-[#0df904] tracking-widest">ESPORTS MEMORIES</h3>
                  <Link href="/memories">
                    <button className="text-[#0df904] hover:text-white font-bold text-sm bg-[#0df904]/10 hover:bg-[#0df904]/20 px-4 py-1.5 rounded-full transition-all border border-[#0df904]/50 flex items-center gap-1"><span>+</span> Log Match</button>
                  </Link>
                </div>
                
                <div className="flex flex-col space-y-5">
                  <AnimatePresence>
                    {filteredMemories.length > 0 ? (
                      filteredMemories.map((memory) => {
                        const dynamicImage = getMemoryImage(memory);

                        return (
                          <Link key={memory.id} href={`/esports/${memory.id}`} className="block w-full">
                            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="relative bg-[#1c1826]/80 backdrop-blur-md border border-[#cba6f7]/20 rounded-2xl p-5 flex items-center gap-6 hover:border-[#cba6f7]/60 hover:bg-[#1c1826] transition-all cursor-pointer group shadow-lg">
                              <button 
                                onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleDeleteItem(memory.id, "MEMORY"); }} 
                                className="absolute top-3 right-3 w-6 h-6 rounded-full bg-red-600/80 text-white font-bold text-[10px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg z-30 hover:bg-red-500 hover:scale-110"
                              >
                                ✕
                              </button>
                              <div className="w-24 h-24 flex-shrink-0 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center p-2 shadow-inner group-hover:scale-105 transition-transform overflow-hidden">
                                <img src={dynamicImage} alt="Memory Event" className="w-full h-full object-contain drop-shadow-lg" />
                              </div>
                              <div className="flex flex-col flex-1 py-2 pr-8">
                                <h4 className="text-white font-bold text-xl mb-3 group-hover:text-[#cba6f7] transition-colors">{memory.title}</h4>
                                <p className="text-gray-400 italic text-sm md:text-base">{memory.quote}</p>
                              </div>
                            </motion.div>
                          </Link>
                        );
                      })
                    ) : (
                      <p className="text-gray-500 text-sm italic">No esports memories found matching your search.</p>
                    )}
                  </AnimatePresence>
                </div>
              </div>

            </div>
          </motion.div>
        )}
      </main>

     
      <div className="absolute bottom-0 left-0 xl:left-64 right-0 h-14 bg-gradient-to-r from-[#030303] via-[#0d0d11] to-[#030303] border-t border-[#0df904]/20 flex items-center overflow-hidden z-30 shadow-[0_-5px_20px_rgba(0,0,0,0.8)] pointer-events-none">
        <div className="bg-[#0df904] text-black h-full flex items-center px-6 font-transformers text-xs font-bold tracking-widest uppercase z-40 shadow-[5px_0_15px_rgba(0,0,0,0.5)]">
          LIVE INTEL
        </div>
        <div className="relative w-full overflow-hidden flex items-center h-full pointer-events-auto">
          <div className="animate-marquee whitespace-nowrap flex gap-12 items-center text-sm font-bold text-gray-300">
            {newsFeed.map((item, index) => (
              <span key={index} className="hover:text-[#cba6f7] transition-colors cursor-pointer flex items-center">
                {item} <span className="text-[#0df904] ml-12">•</span>
              </span>
            ))}
          </div>
          <div className="animate-marquee2 absolute top-0 whitespace-nowrap flex gap-12 items-center text-sm font-bold text-gray-300 h-full">
            {newsFeed.map((item, index) => (
              <span key={`dup-${index}`} className="hover:text-[#cba6f7] transition-colors cursor-pointer flex items-center">
                {item} <span className="text-[#0df904] ml-12">•</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isPlayerModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-4">
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="bg-[#0a0a0a] border border-[#cba6f7]/40 rounded-3xl p-8 w-full max-w-md shadow-[0_0_50px_rgba(203,166,247,0.15)] relative overflow-visible">
              <h3 className="font-transformers text-3xl text-[#cba6f7] tracking-widest mb-2">ADD PLAYER</h3>
              <p className="text-gray-400 text-sm mb-6">Track your favorite pros.</p>

              <form onSubmit={handleAddPlayer} className="flex flex-col space-y-4">
                <div className="flex flex-col space-y-1 relative">
                  <label className="text-white text-sm font-bold">Player Alias</label>
                  <input 
                    type="text" required placeholder="e.g. Faker" 
                    value={newPlayerName} onChange={handlePlayerInputChange}
                    className="w-full bg-white/5 border border-white/10 text-white rounded-xl py-3 px-4 focus:outline-none focus:border-[#cba6f7] transition-all"
                  />
                  {playerSuggestions.length > 0 && (
                    <div className="absolute top-[70px] left-0 w-full bg-[#1c1826] border border-[#cba6f7]/40 rounded-xl shadow-xl z-50 max-h-40 overflow-y-auto custom-scrollbar">
                      {playerSuggestions.map((suggestion, i) => (
                        <div 
                          key={i} 
                          onClick={() => { setNewPlayerName(suggestion.name); setPlayerSuggestions([]); }}
                          className="flex items-center gap-3 p-3 hover:bg-white/10 cursor-pointer transition-colors"
                        >
                          <img src={`/images/players/${suggestion.file}`} className="w-8 h-8 rounded-full object-cover bg-black" />
                          <span className="text-white font-bold">{suggestion.name}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-col space-y-1 mb-4">
                  <label className="text-white text-sm font-bold">Team & Role</label>
                  <input 
                    type="text" required placeholder="e.g. T1 • Mid" 
                    value={newPlayerDetails} onChange={(e) => setNewPlayerDetails(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 text-white rounded-xl py-3 px-4 focus:outline-none focus:border-[#cba6f7] transition-all"
                  />
                </div>

                <div className="flex items-center gap-4 pt-4">
                  <button type="button" onClick={() => { setIsPlayerModalOpen(false); setPlayerSuggestions([]); }} className="flex-1 py-3 rounded-xl font-bold text-gray-300 hover:text-white hover:bg-white/5 transition-all">Cancel</button>
                  <button type="submit" className="flex-1 py-3 rounded-xl font-bold bg-[#cba6f7] text-black hover:bg-[#b98df0] transition-all">Save Player</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isTeamModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-4">
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="bg-[#0a0a0a] border border-[#0df904]/40 rounded-3xl p-8 w-full max-w-md shadow-[0_0_50px_rgba(13,249,4,0.15)] relative overflow-visible">
              <h3 className="font-transformers text-3xl text-[#0df904] tracking-widest mb-2">ADD TEAM</h3>
              <p className="text-gray-400 text-sm mb-6">Who are you rooting for?</p>

              <form onSubmit={handleAddTeam} className="flex flex-col space-y-4">
                <div className="flex flex-col space-y-1 relative">
                  <label className="text-white text-sm font-bold">Team Acronym / Name</label>
                  <input 
                    type="text" required maxLength={15} placeholder="e.g. NAVI or Natus Vincere" 
                    value={newTeamInitial} onChange={handleTeamInputChange}
                    className="w-full bg-white/5 border border-white/10 text-white font-bold uppercase rounded-xl py-3 px-4 focus:outline-none focus:border-[#0df904] transition-all"
                  />
                  {teamSuggestions.length > 0 && (
                    <div className="absolute top-[70px] left-0 w-full bg-[#1c1826] border border-[#0df904]/40 rounded-xl shadow-xl z-50 max-h-40 overflow-y-auto custom-scrollbar">
                      {teamSuggestions.map((suggestion, i) => (
                        <div 
                          key={i} 
                          onClick={() => { setNewTeamInitial(suggestion.initial); setTeamSuggestions([]); }}
                          className="flex items-center gap-3 p-3 hover:bg-white/10 cursor-pointer transition-colors"
                        >
                          <img src={`/images/teams/${suggestion.file}`} className="w-8 h-8 object-contain rounded-md" />
                          <span className="text-white font-bold">{suggestion.name} <span className="text-gray-500 text-xs">({suggestion.initial})</span></span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-col space-y-2 mb-4 pt-2">
                  <label className="text-white text-sm font-bold">Theme Color (Fallback)</label>
                  <div className="flex items-center gap-3">
                    {themeColors.map((color) => (
                      <div key={color.id} onClick={() => setNewTeamColor(color.textClass)} className={`w-10 h-10 rounded-full cursor-pointer transition-transform hover:scale-110 flex items-center justify-center ${color.bgClass} ${newTeamColor === color.textClass ? 'ring-4 ring-white/50 scale-110' : ''}`}></div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-4 pt-4">
                  <button type="button" onClick={() => { setIsTeamModalOpen(false); setTeamSuggestions([]); }} className="flex-1 py-3 rounded-xl font-bold text-gray-300 hover:text-white hover:bg-white/5 transition-all">Cancel</button>
                  <button type="submit" className="flex-1 py-3 rounded-xl font-bold bg-[#0df904] text-black hover:bg-[#0df904]/80 transition-all">Save Team</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes marquee { 0% { transform: translate3d(0, 0, 0); } 100% { transform: translate3d(-100%, 0, 0); } }
        @keyframes marquee2 { 0% { transform: translate3d(100%, 0, 0); } 100% { transform: translate3d(0, 0, 0); } }
        .animate-marquee { animation: marquee 40s linear infinite; }
        .animate-marquee2 { animation: marquee2 40s linear infinite; }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(203, 166, 247, 0.3); border-radius: 10px; }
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