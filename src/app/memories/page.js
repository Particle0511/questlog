"use client";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";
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
  { name: "FaZe Clan", file: "faze.png", initial: "FAZE" }
];

const KNOWN_PLAYERS = [
  { name: "Faker", file: "faker.png" },
  { name: "s1mple", file: "s1mple.png" },
  { name: "ZywOo", file: "zywoo.png" },
  { name: "TenZ", file: "tenz.png" },
  { name: "Scump", file: "scump.png" },
  { name: "Chovy", file: "chovy.png" },
  { name: "Demon1", file: "demon1.png" },
  { name: "Mortal", file: "mortal.png" },
  { name: "Scout", file: "scout.png" },
  { name: "Jonathan", file: "jonathan.png" }
];

export default function MemoriesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [memoryType, setMemoryType] = useState("Game"); 
  const [avatarId, setAvatarId] = useState(1);

  const [searchQuery, setSearchQuery] = useState(""); 
  const [searchResults, setSearchResults] = useState([]);
  const [selectedGameId, setSelectedGameId] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const [esportsTag, setEsportsTag] = useState("");
  const [esportsSuggestions, setEsportsSuggestions] = useState([]);
  const [isEsportsDropdownOpen, setIsEsportsDropdownOpen] = useState(false);
  
  const [moment, setMoment] = useState("");
  const [feelingWord, setFeelingWord] = useState("");
  const [eraseMemory, setEraseMemory] = useState("Yes");
  
  const [journey, setJourney] = useState("");
  const [achievements, setAchievements] = useState("");
  
  const [screenshotBase64, setScreenshotBase64] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState({ show: false, message: "", type: "success" });
  
  const dropdownRef = useRef(null);
  const esportsDropdownRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => { if (status === "unauthenticated") router.push("/auth"); }, [status, router]);
  useEffect(() => { const savedAvatar = localStorage.getItem("userAvatarId"); if (savedAvatar) setAvatarId(parseInt(savedAvatar)); }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) setIsDropdownOpen(false);
      if (esportsDropdownRef.current && !esportsDropdownRef.current.contains(event.target)) setIsEsportsDropdownOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const fetchGames = async () => {
      if (searchQuery.trim().length > 1 && !selectedGameId) {
        try {
          const res = await fetch(`/api/games?q=${searchQuery}`);
          const data = await res.json();
          setSearchResults(data || []);
        } catch (error) { console.error("Search failed:", error); }
      } else {
        setSearchResults([]);
      }
    };
    const timeoutId = setTimeout(fetchGames, 300);
    return () => clearTimeout(timeoutId);
  }, [searchQuery, selectedGameId]);

  const handleEsportsTagChange = (e) => {
    const val = e.target.value;
    setEsportsTag(val);
    setIsEsportsDropdownOpen(true);

    if (val.length > 0) { // Changed to > 0 so it responds instantly
      const matchedTeams = KNOWN_TEAMS.filter(t => t.name.toLowerCase().includes(val.toLowerCase()) || t.initial.toLowerCase().includes(val.toLowerCase())).map(t => ({ ...t, type: "Team" }));
      const matchedPlayers = KNOWN_PLAYERS.filter(p => p.name.toLowerCase().includes(val.toLowerCase())).map(p => ({ ...p, type: "Player" }));
      setEsportsSuggestions([...matchedTeams, ...matchedPlayers]);
    } else {
      setEsportsSuggestions([]);
    }
  };

  const processFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      return showToast("Please upload an image file format!", "error");
    }
    
    const reader = new FileReader();
    reader.onloadend = () => {
      setScreenshotBase64(reader.result); 
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => { setToast({ show: false, message: "", type: "success" }); }, 3000);
  };

  const handleSelectGame = (game) => {
    setSelectedGameId(game.id);
    setSearchQuery(game.title); 
    setIsDropdownOpen(false);
  };

  const handleToggleType = (type) => {
    setMemoryType(type);
    setSelectedGameId("");
    setSearchQuery("");
    setFeelingWord("");
    setEsportsTag("");
    setScreenshotBase64("");
  };

  const handleSaveMemory = async (e) => {
    e.preventDefault();
    
   
    if (!selectedGameId && !searchQuery.trim()) return showToast("Please select or type a game first!", "error");
    if (!moment || !feelingWord) return showToast("Please fill out your thoughts and feeling!", "error");
    if (memoryType === "Esports" && !esportsTag) return showToast("Please tag a Pro Player or Team!", "error");

    setIsSaving(true);
    try {
      const res = await fetch("/api/memories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          gameId: selectedGameId || null, 
          gameTitle: !selectedGameId ? searchQuery.trim() : null, // Send custom raw string to backend
          experienceType: memoryType === "Game" ? "PLAYED" : "ESPORTS",
          emotion: feelingWord.toUpperCase(), 
          memoryText: moment,
          character: memoryType === "Esports" ? esportsTag : null, 
          wouldPlayAgain: eraseMemory === "Yes",
          journey: journey,
          achievements: achievements,
          screenshots: screenshotBase64 
        })
      });

      if (res.ok) {
        showToast("Memory archived successfully!", "success");
        setTimeout(() => { router.push(memoryType === "Game" ? "/memory-vault" : "/esports-hub"); }, 1500);
      } else { showToast("Failed to save memory. Please try again.", "error"); }
    } catch (error) {
      showToast("A server error occurred.", "error");
    } finally { setIsSaving(false); }
  };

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
        <img src="/images/timeline-bg.png" alt="Memories Background" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/70 to-black/90"></div>
      </div>

      <div className="hidden xl:block absolute top-0 right-[8%] w-[25%] max-w-[400px] h-screen z-[5] pointer-events-none" style={{ WebkitMaskImage: 'linear-gradient(to bottom, black 80%, transparent 100%)' }}>
        <XboxMatrixRain />
      </div>

      <aside className="relative w-64 h-full flex flex-col justify-between border-r-2 border-t-2 border-[#cba6f7] rounded-tr-[40px] bg-[#030303] z-20 shadow-[5px_0_25px_rgba(0,0,0,0.8)]">
        <div>
          <div className="relative px-8 pt-10 pb-12">
            <div className="absolute top-8 left-6 w-32 h-16 bg-[#0df904] opacity-20 blur-2xl rounded-full pointer-events-none"></div>
            <Link href="/"><h1 className="relative font-transformers text-3xl tracking-widest text-white hover:text-gray-200 transition-colors">QUESTLOG</h1></Link>
          </div>
          <nav className="flex flex-col w-full">
            <SidebarLink href="/dashboard" label="Home" />
            <SidebarLink href="/timeline" label="Timeline" />
            <SidebarLink href="/library" label="Library" />
            <SidebarLink href="/memories" label="Memories" active={true} />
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
        <header className="flex justify-end items-center w-full mb-10">
          <Link href="/profile">
            <div className="w-12 h-12 bg-[#cba6f7] rounded-full flex items-center justify-center cursor-pointer hover:scale-105 transition-transform shadow-[0_0_15px_rgba(203,166,247,0.5)] overflow-hidden border-2 border-[#cba6f7]">
              <img src={session?.user?.image || `/images/avatars/${avatarId}.png`} alt="User Avatar" className="w-full h-full object-cover" />
            </div>
          </Link>
        </header>

        <motion.div className="flex flex-col flex-1" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h2 className="font-transformers text-4xl md:text-5xl text-[#0df904] drop-shadow-[0_0_15px_rgba(13,249,4,0.4)] tracking-wide mb-2 uppercase">ADD A MEMORY</h2>
          <p className="text-gray-200 text-lg drop-shadow-md mb-8">Build your digital scrapbook.</p>

          <div className="flex flex-col xl:flex-row gap-16 w-full h-full pb-10">
            <form onSubmit={handleSaveMemory} className="w-full max-w-2xl flex flex-col space-y-8 flex-shrink-0">
              
              <div className="flex bg-white/5 backdrop-blur-md border border-white/10 rounded-full p-1 w-fit">
                <button type="button" onClick={() => handleToggleType("Game")} className={`px-8 py-2.5 rounded-full font-bold text-sm transition-all duration-300 ${memoryType === "Game" ? "bg-[#0df904] text-black shadow-[0_0_15px_rgba(13,249,4,0.4)]" : "text-gray-400 hover:text-white"}`}>Game Memory</button>
                <button type="button" onClick={() => handleToggleType("Esports")} className={`px-8 py-2.5 rounded-full font-bold text-sm transition-all duration-300 ${memoryType === "Esports" ? "bg-[#cba6f7] text-black shadow-[0_0_15px_rgba(203,166,247,0.4)]" : "text-gray-400 hover:text-white"}`}>Esports Memory</button>
              </div>

       
              <div className="flex flex-col space-y-2 relative" ref={dropdownRef}>
                <label className="text-white font-medium text-lg">
                  {memoryType === "Game" ? "Which game is this about?" : "Which game was played in this match?"}
                </label>
                <div className="relative">
                  <input 
                    type="text" value={searchQuery}
                    onChange={(e) => { setSearchQuery(e.target.value); setSelectedGameId(""); setIsDropdownOpen(true); }}
                    onFocus={() => setIsDropdownOpen(true)}
                    placeholder="Search database or type a custom game name..."
                    className="w-full bg-white/5 backdrop-blur-md border border-white/10 text-white font-medium rounded-xl py-4 px-4 pr-10 focus:outline-none focus:border-[#cba6f7] focus:bg-white/10 transition-all placeholder-gray-500"
                  />
                </div>
                <AnimatePresence>
                  {isDropdownOpen && searchResults.length > 0 && (
                    <motion.ul initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="absolute top-[85px] left-0 w-full bg-[#0a0a0a]/95 backdrop-blur-xl border border-[#cba6f7]/40 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.8)] max-h-60 overflow-y-auto z-50 custom-scrollbar">
                      {searchResults.map((game) => (
                        <li key={game.id} onClick={() => handleSelectGame(game)} className="px-4 py-3 text-gray-200 hover:bg-[#cba6f7] hover:text-black cursor-pointer transition-colors font-medium border-b border-white/5 last:border-none flex items-center gap-3">
                          <img src={game.coverImageUrl} className="w-8 h-8 object-cover rounded bg-gray-800" />
                          {game.title}
                        </li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </div>

             
              {memoryType === "Esports" && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="flex flex-col space-y-2 relative" ref={esportsDropdownRef}>
                  <label className="text-white font-medium text-lg">Pro Player or Team</label>
                  <div className="relative">
                    <input 
                      type="text" value={esportsTag}
                      onChange={handleEsportsTagChange}
                      onFocus={() => setIsEsportsDropdownOpen(true)}
                      placeholder="e.g. Faker, Sentinels, NAVI..."
                      className="w-full bg-white/5 backdrop-blur-md border border-white/10 text-white font-medium rounded-xl py-4 px-4 pr-10 focus:outline-none focus:border-[#cba6f7] focus:bg-white/10 transition-all placeholder-gray-500"
                    />
                  </div>
                  <AnimatePresence>
                    {isEsportsDropdownOpen && esportsSuggestions.length > 0 && (
                      <motion.ul initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="absolute top-[85px] left-0 w-full bg-[#0a0a0a]/95 backdrop-blur-xl border border-[#cba6f7]/40 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.8)] max-h-40 overflow-y-auto z-50 custom-scrollbar">
                        {esportsSuggestions.map((suggestion, i) => (
                          <li key={i} onClick={() => { setEsportsTag(suggestion.name); setIsEsportsDropdownOpen(false); }} className="px-4 py-3 text-gray-200 hover:bg-[#cba6f7] hover:text-black cursor-pointer transition-colors font-medium border-b border-white/5 last:border-none flex items-center gap-3">
                            <img src={suggestion.type === "Team" ? `/images/teams/${suggestion.file}` : `/images/players/${suggestion.file}`} className={`w-8 h-8 object-cover bg-black ${suggestion.type === 'Team' ? 'rounded-md' : 'rounded-full'}`} />
                            {suggestion.name} <span className="text-gray-500 text-xs ml-auto uppercase">{suggestion.type}</span>
                          </li>
                        ))}
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}

              
              <div className="flex flex-col space-y-2">
                <label className="text-white font-medium text-lg">
                  {memoryType === "Game" ? "What moment will you never forget?" : "Describe the legendary play or match:"}
                </label>
                <textarea value={moment} onChange={(e) => setMoment(e.target.value)} placeholder="Describe the moment in detail...." rows={3} className="w-full bg-white/5 backdrop-blur-md border border-white/10 text-white font-medium rounded-xl py-4 px-4 focus:outline-none focus:border-[#cba6f7] focus:bg-white/10 transition-all resize-none placeholder-gray-500" />
              </div>

            
              <div className="p-6 border border-dashed border-[#cba6f7]/50 rounded-2xl bg-[#1c1826]/30 space-y-6">
                <h3 className="font-transformers text-xl text-[#cba6f7] tracking-widest border-b border-white/10 pb-2">EXPAND THE SCRAPBOOK</h3>
                
                <div className="flex flex-col space-y-2">
                  <label className="text-gray-300 font-medium text-sm">
                    {memoryType === "Game" ? "Your Journey / Overall Experience" : "Match Experience / Event Vibe"}
                  </label>
                  <textarea value={journey} onChange={(e) => setJourney(e.target.value)} placeholder="Elaborate on the full experience..." rows={3} className="w-full bg-black/40 border border-white/10 text-white text-sm rounded-xl py-3 px-4 focus:outline-none focus:border-[#cba6f7] transition-all resize-none placeholder-gray-600" />
                </div>

                <div className="flex flex-col space-y-2">
                  <label className="text-gray-300 font-medium text-sm">
                    {memoryType === "Game" ? "Best Achievements" : "Team / Player Highlights"}
                  </label>
                  <input type="text" value={achievements} onChange={(e) => setAchievements(e.target.value)} placeholder="e.g. Platinum Trophy, Crazy Clutch..." className="w-full bg-black/40 border border-white/10 text-white text-sm rounded-xl py-3 px-4 focus:outline-none focus:border-[#cba6f7] transition-all placeholder-gray-600" />
                </div>

               
                <div className="flex flex-col space-y-2">
                  <label className="text-gray-300 font-medium text-sm">
                    {memoryType === "Game" ? "Upload Game Screenshot" : "Upload Event/Match Image"}
                  </label>
                  
                  <div
                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current.click()}
                    className={`w-full h-44 rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all ${
                      isDragging 
                        ? "border-[#0df904] bg-[#0df904]/10" 
                        : "border-white/20 bg-black/40 hover:border-[#cba6f7]/60"
                    }`}
                  >
                    <input 
                      type="file" ref={fileInputRef} accept="image/*" 
                      onChange={(e) => { if (e.target.files && e.target.files[0]) processFile(e.target.files[0]); }} 
                      className="hidden" 
                    />

                    {screenshotBase64 ? (
                      <div className="relative w-full h-full p-2 flex items-center justify-center">
                        <img src={screenshotBase64} alt="Upload Preview" className="h-full rounded-lg object-contain max-w-full" />
                        <button 
                          type="button" onClick={(e) => { e.stopPropagation(); setScreenshotBase64(""); }}
                          className="absolute top-2 right-2 bg-red-600 text-white font-bold text-xs px-2 py-1 rounded-md hover:bg-red-500 shadow-md"
                        >
                          Clear
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center text-center px-4">
                        <svg className="w-10 h-10 text-gray-500 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        <p className="text-gray-400 text-sm font-semibold">Drag an image here or <span className="text-[#cba6f7] border border-[#cba6f7] px-2 py-0.5 rounded ml-1 hover:bg-[#cba6f7] hover:text-black transition-colors">upload a file</span></p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-col space-y-2">
                <label className="text-white font-medium text-lg">One word for how this left you.</label>
                <input type="text" value={feelingWord} onChange={(e) => setFeelingWord(e.target.value)} placeholder={memoryType === "Game" ? "e.g. Masterpiece, Shattered" : "e.g. Hype, Devastating"} className="w-full bg-white/5 backdrop-blur-md border border-white/10 text-white font-medium rounded-xl py-4 px-4 focus:outline-none focus:border-[#cba6f7] focus:bg-white/10 transition-all placeholder-gray-500 uppercase" />
              </div>

              <div className="flex flex-col space-y-4 pt-2">
                <label className="text-white font-medium text-lg">Would you experience it again?</label>
                <div className="flex items-center space-x-4">
                  {["Yes", "Maybe", "No"].map((option) => (
                    <button key={option} type="button" onClick={() => setEraseMemory(option)} className={`px-8 py-2 rounded-full font-bold text-sm transition-all duration-300 ${eraseMemory === option ? "bg-[#cba6f7] text-black shadow-[0_0_15px_rgba(203,166,247,0.4)]" : "text-gray-400 hover:text-white border border-white/10"}`}>
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-6 relative">
                <AnimatePresence>
                  {toast.show && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className={`absolute bottom-[110%] left-0 w-full py-2 px-4 rounded-lg font-bold text-sm text-center flex items-center justify-center gap-2 shadow-lg backdrop-blur-md ${toast.type === "success" ? "bg-[#0df904]/20 border border-[#0df904] text-[#0df904]" : "bg-red-500/20 border border-red-500 text-red-500"}`}>
                      {toast.message}
                    </motion.div>
                  )}
                </AnimatePresence>
                <button disabled={isSaving} type="submit" className="w-full bg-[#0df904]/10 backdrop-blur-md border-2 border-[#0df904] text-[#0df904] hover:bg-[#0df904] hover:text-black font-bold text-lg py-4 rounded-2xl transition-all shadow-[0_0_20px_rgba(13,249,4,0.2)] hover:shadow-[0_0_30px_rgba(13,249,4,0.5)] disabled:opacity-50">
                  {isSaving ? "Archiving..." : `Save to Scrapbook`}
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      </main>
      
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(203, 166, 247, 0.3); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(203, 166, 247, 0.6); }
      `}} />
    </div>
  );
}

function SidebarLink({ href, label, active }) {
  return (
    <Link href={href}>
      <div className={`px-8 py-4 font-bold text-lg transition-all ${active ? "bg-[#cba6f7] text-black shadow-[0_0_20px_rgba(203,166,247,0.3)]" : "text-gray-300 hover:text-[#cba6f7] hover:bg-white/5"}`}>
        {label}
      </div>
    </Link>
  );
}

function XboxMatrixRain() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    
    const resizeCanvas = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const characters = ["A", "B", "X", "Y"];
    const fontSize = 24; 
    const columnSpacing = 40; 
    const columns = Math.floor(canvas.width / columnSpacing) + 1;
    
    const drops = Array(columns).fill(0).map(() => -Math.floor(Math.random() * 100));

    const draw = () => {
      ctx.fillStyle = "rgba(0, 0, 0, 0.15)"; 
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "#0df904"; 
      ctx.font = `bold ${fontSize}px monospace`;
      ctx.textAlign = "center";

      for (let i = 0; i < drops.length; i++) {
        const text = characters[Math.floor(Math.random() * characters.length)];
        const x = i * columnSpacing + columnSpacing / 2;
        const y = drops[i] * fontSize;

        if (drops[i] >= 0) {
          ctx.fillText(text, x, y);
        }

        if (y > canvas.height && Math.random() > 0.95) {
          drops[i] = -Math.floor(Math.random() * 50); 
        }
        
        drops[i]++;
      }
    };

    const interval = setInterval(draw, 50);

    return () => {
      clearInterval(interval);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, []);

  return <canvas ref={canvasRef} className="block w-full h-full opacity-50 mix-blend-screen" />;
}