"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function MemoryVaultPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(true);
  const [vaultMemories, setVaultMemories] = useState([]);
  const [globalSearch, setGlobalSearch] = useState("");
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
    const fetchVaultData = async () => {
      if (status === "loading" || status === "unauthenticated") return;

      try {
        const res = await fetch("/api/memories");
        if (res.ok) {
          const data = await res.json();
          const gameMemories = data.filter(m => m.experienceType === "PLAYED");

          const formattedMemories = gameMemories.map(memory => ({
            id: memory.id,
            gameId: memory.gameId,
            game: memory.game?.title || "Unknown Game",
            quote: `"${memory.memoryText}"`,
            feeling: memory.emotion,
           
            date: new Date(memory.loggedDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
          }));
          setVaultMemories(formattedMemories);
        }
      } catch (error) {
        console.error("Failed to fetch memories:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchVaultData();
  }, [status]);

  const handleDeleteMemory = async (id) => {
    try {
      const res = await fetch(`/api/memories?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        setVaultMemories(prev => prev.filter(m => m.id !== id));
      }
    } catch (error) {
      console.error("Failed to delete memory:", error);
    }
  };

  const filteredMemories = vaultMemories.filter(memory => 
    memory.game.toLowerCase().includes(globalSearch.toLowerCase()) ||
    memory.quote.toLowerCase().includes(globalSearch.toLowerCase()) ||
    memory.feeling.toLowerCase().includes(globalSearch.toLowerCase())
  );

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
        <img src="/images/timeline-bg.png" alt="Vault Background" className="w-full h-full object-cover" />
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
            <SidebarLink href="/memory-vault" label="Memory Vault" active={true} />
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

      <main className="relative flex-1 h-full overflow-y-auto px-12 py-10 z-10 flex flex-col">
        
        <header className="flex justify-between items-center w-full mb-10">
          <div className="relative w-full max-w-md">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </div>
            <input 
              type="text" 
              placeholder="Search games, memories..." 
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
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
            
            <h2 className="font-transformers text-4xl md:text-5xl text-[#0df904] drop-shadow-[0_0_15px_rgba(13,249,4,0.4)] tracking-wide mb-2 uppercase">
              MEMORY VAULT
            </h2>
            <p className="text-gray-200 text-lg drop-shadow-md mb-12">All your precious gaming memories.</p>

            {filteredMemories.length === 0 ? (
              <div className="w-full text-center py-20 flex-1 flex flex-col items-center">
                <svg className="w-16 h-16 text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                <p className="text-gray-400 font-medium text-lg">No memories found in the vault.</p>
                <Link href="/memories">
                  <button className="mt-4 text-[#cba6f7] underline hover:text-white transition-colors">Log your first memory</button>
                </Link>
              </div>
            ) : (
              <motion.div layout className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 pb-12">
                <AnimatePresence>
                  {filteredMemories.map((memory) => (
                    <MemoryCard key={memory.id} memory={memory} onDelete={handleDeleteMemory} />
                  ))}
                </AnimatePresence>
              </motion.div>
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

function MemoryCard({ memory, onDelete }) {
  return (
    <Link href={`/game/${memory.gameId}`} className="block h-full relative">
      <motion.div 
        layout
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.25 }}
        className="bg-[#cba6f7]/5 backdrop-blur-md border border-[#cba6f7]/20 rounded-3xl p-6 flex flex-col h-full hover:bg-[#cba6f7]/10 hover:border-[#cba6f7]/50 transition-all cursor-pointer group shadow-lg"
      >
        <button 
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDelete(memory.id); }} 
          className="absolute top-4 right-4 w-6 h-6 rounded-full bg-red-600/80 text-white font-bold text-[10px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg z-30 hover:bg-red-500 hover:scale-110"
        >
          ✕
        </button>

        <h3 className="font-transformers text-2xl text-[#0df904] tracking-wider mb-4 drop-shadow-[0_0_8px_rgba(13,249,4,0.3)] group-hover:text-white transition-colors">
          {memory.game}
        </h3>
        
        <p className="text-gray-300 text-sm md:text-base leading-relaxed mb-8 italic flex-1">
          {memory.quote}
        </p>

        <div className="flex justify-between items-end mt-auto pt-4 border-t border-white/5">
          <div className="flex items-center space-x-2">
            <span className="text-[#0df904] font-bold text-sm">Feeling:</span>
            <span className="text-gray-300 text-sm font-medium uppercase">{memory.feeling}</span>
          </div>
          <span className="text-[#cba6f7] text-sm font-medium opacity-80">
            {memory.date}
          </span>
        </div>
      </motion.div>
    </Link>
  );
}