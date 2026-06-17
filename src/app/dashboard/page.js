"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "next-auth/react"; 
import { useRouter } from "next/navigation"; 

export default function DashboardPage() {
  const { data: session, status } = useSession(); 
  const router = useRouter(); 

  const [isLoading, setIsLoading] = useState(true);
  const [userData, setUserData] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const [avatarId, setAvatarId] = useState(1);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/auth");
  }, [status, router]);

  useEffect(() => {
    const savedAvatar = localStorage.getItem("userAvatarId");
    if (savedAvatar) setAvatarId(parseInt(savedAvatar));
  }, []);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (status === "loading" || status === "unauthenticated") return; 

      try {
        const res = await fetch("/api/dashboard/stats");
        if (res.ok) {
          const data = await res.json();
          
          let playingGames = (data.library || [])
            .filter(l => l.status === 'PLAYING')
            .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
            .slice(0, 4);

          if (playingGames.length === 0) {
            playingGames = (data.library || [])
              .filter(l => l.status !== 'COMPLETED')
              .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
              .slice(0, 4);
          }

          const formattedContinuePlaying = playingGames.map(l => ({
            id: l.gameId,
            image: l.game?.coverImageUrl || "/images/placeholder.jpg",
            title: l.game?.title || "Unknown Game",
            progress: `${l.hoursLogged} hours logged`
          }));

          setUserData({
            username: session?.user?.username || session?.user?.name || "Gamer",
            stats: data.stats || { gamesPlayed: 0, completed: 0, hoursLogged: 0, achievements: 0 },
            recentGameActivity: data.recentGameActivity || [],
            recentEsportsActivity: data.recentEsportsActivity || [],
            continuePlaying: formattedContinuePlaying
          });
        }
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [status, session]); 

  const filteredGameActivity = userData?.recentGameActivity.filter(activity => 
    activity.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    activity.subtext.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const filteredEsportsActivity = userData?.recentEsportsActivity.filter(activity => 
    activity.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    activity.subtext.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const filteredContinuePlaying = userData?.continuePlaying.filter(game => 
    game.title.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  if (status === "loading" || status === "unauthenticated" || !userData) {
    return (
      <div className="w-screen h-screen bg-black flex items-center justify-center">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} className="w-12 h-12 border-4 border-[#0df904] border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen bg-black text-white font-satoshi overflow-hidden">
      
      <aside className="relative w-64 h-full flex flex-col justify-between border-r-2 border-t-2 border-[#cba6f7] rounded-tr-[40px] bg-[#030303] z-20">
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
            <SidebarLink href="/dashboard" label="Home" active={true} />
            <SidebarLink href="/timeline" label="Timeline" />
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

      <main className="flex-1 h-full overflow-y-auto px-12 py-10 relative">
        <div className="absolute top-0 right-0 w-1/2 h-64 bg-gradient-to-bl from-[#0a4a08]/40 to-transparent pointer-events-none -z-10 blur-3xl"></div>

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
              className="w-full bg-gray-100 text-black font-medium rounded-full py-3 pl-12 pr-6 focus:outline-none focus:ring-2 focus:ring-[#cba6f7] transition-all"
            />
          </div>

          <Link href="/profile">
            <div className="w-12 h-12 bg-[#cba6f7] rounded-full flex items-center justify-center cursor-pointer hover:scale-105 transition-transform shadow-[0_0_15px_rgba(203,166,247,0.5)] overflow-hidden border-2 border-[#cba6f7]">
              <img src={session?.user?.image || `/images/avatars/${avatarId}.png`} alt="User Avatar" className="w-full h-full object-cover" />
            </div>
          </Link>
        </header>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          
          <div className="mb-8">
            <h2 className="font-transformers text-4xl md:text-5xl text-[#0df904] drop-shadow-[0_0_15px_rgba(13,249,4,0.4)] tracking-wide mb-2 uppercase">
              WELCOME BACK, {userData.username}!
            </h2>
            <p className="text-gray-300 text-lg">What quest will you continue today?</p>
          </div>

          <div className="w-full bg-[#051804]/60 border-2 border-[#0df904] rounded-[40px] p-4 flex flex-col md:flex-row gap-4 mb-12 shadow-[0_0_30px_rgba(13,249,4,0.15)]">
            <AnimatedStatCard finalNumber={userData.stats.gamesPlayed} label="GAMES PLAYED" />
            <AnimatedStatCard finalNumber={userData.stats.completed} label="COMPLETED" />
            <AnimatedStatCard finalNumber={userData.stats.hoursLogged} label="HOURS LOGGED" suffix="H" />
            <AnimatedStatCard finalNumber={userData.stats.achievements} label="MEMORIES LOGGED" />
          </div>

          {filteredGameActivity.length === 0 && filteredEsportsActivity.length === 0 && filteredContinuePlaying.length === 0 ? (
            <div className="w-full flex flex-col items-center justify-center py-20 border-2 border-dashed border-white/10 rounded-[40px] bg-white/5 backdrop-blur-sm">
              <svg className="w-16 h-16 text-gray-500 mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="font-transformers text-2xl text-gray-400 tracking-widest mb-3">NO QUESTS LOGGED YET</h3>
              <p className="text-gray-500 font-medium text-lg text-center max-w-md">
                {searchQuery 
                  ? `No quests or memories found matching "${searchQuery}"` 
                  : "Your gaming library is completely empty. Start forging your legacy by adding your first game!"}
              </p>
              {!searchQuery && (
                <Link href="/library">
                  <button className="mt-8 px-8 py-3 rounded-full font-bold bg-[#cba6f7] text-black hover:bg-[#b98df0] transition-all shadow-[0_0_15px_rgba(203,166,247,0.4)] hover:scale-105">
                    Go to Library
                  </button>
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 pb-12">
              <div>
                <h3 className="font-transformers text-2xl text-[#0df904] tracking-widest mb-6">RECENT GAME ACTIVITY</h3>
                <div className="flex flex-col space-y-6">
                  <AnimatePresence>
                    {filteredGameActivity.map((activity) => (
                      <ActivityItem key={activity.id} {...activity} />
                    ))}
                    {filteredGameActivity.length === 0 && (
                      <p className="text-gray-500 italic">No recent game logs found.</p>
                    )}
                  </AnimatePresence>
                </div>

             
                <h3 className="font-transformers text-2xl text-[#cba6f7] tracking-widest mb-6 mt-12">RECENT ESPORTS MEMORIES</h3>
                <div className="flex flex-col space-y-6">
                  <AnimatePresence>
                    {filteredEsportsActivity.map((activity) => (
                      <ActivityItem key={activity.id} {...activity} />
                    ))}
                    {filteredEsportsActivity.length === 0 && (
                      <p className="text-gray-500 italic">No recent esports memories found.</p>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <div>
                <h3 className="font-transformers text-2xl text-[#0df904] tracking-widest mb-6">CONTINUE PLAYING</h3>
                <div className="flex flex-col space-y-6">
                  <AnimatePresence>
                    {filteredContinuePlaying.map((game) => (
                      <ContinueItem key={game.id} {...game} />
                    ))}
                    {filteredContinuePlaying.length === 0 && (
                      <p className="text-gray-500 italic">No games currently active in your library.</p>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </main>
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

function AnimatedStatCard({ finalNumber, label, suffix = "" }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const duration = 1000;
    if (finalNumber === 0) {
      setCount(0);
      return;
    }
    const increment = finalNumber / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= finalNumber) {
        setCount(finalNumber);
        clearInterval(timer);
      } else {
        setCount(Math.ceil(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [finalNumber]);
  return (
    <div className="flex-1 bg-gradient-to-b from-[#1c1c1c] to-black rounded-3xl py-8 px-4 flex flex-col items-center justify-center shadow-inner border border-white/5">
      <span className="font-transformers text-[#0df904] text-5xl md:text-6xl mb-2 drop-shadow-[0_0_10px_rgba(13,249,4,0.5)]">{count}{suffix}</span>
      <span className="text-xs font-bold text-white uppercase tracking-[0.2em]">{label}</span>
    </div>
  );
}


function ActivityItem({ id, type, image, title, subtext, time }) {
  const targetUrl = type === "ESPORTS" ? `/esports/${id}` : `/game/${id}`;
  
  return (
    <Link href={targetUrl}>
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.2 }} className="flex items-start justify-between w-full p-2 hover:bg-white/5 rounded-xl transition-colors cursor-pointer group">
        <div className="flex items-center space-x-5">
          <img src={image} alt={title} className="w-14 h-20 object-cover rounded-md shadow-md bg-gray-800" />
          <div className="flex flex-col">
            <span className={`text-lg font-bold text-white mb-1 transition-colors ${type === 'ESPORTS' ? 'group-hover:text-[#cba6f7]' : 'group-hover:text-[#0df904]'}`}>{title}</span>
            <span className="text-gray-400 text-sm">{subtext}</span>
          </div>
        </div>
        <span className={`${type === 'ESPORTS' ? 'text-[#cba6f7]' : 'text-[#0df904]'} text-xs font-bold pt-1`}>{time}</span>
      </motion.div>
    </Link>
  );
}

function ContinueItem({ id, image, title, progress }) {
  return (
    <Link href={`/game/${id}`}>
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.2 }} className="flex items-start w-full p-2 hover:bg-white/5 rounded-xl transition-colors cursor-pointer group">
        <div className="flex items-center space-x-5">
          <img src={image} alt={title} className="w-16 h-16 object-cover rounded-xl shadow-md bg-gray-800" />
          <div className="flex flex-col justify-center h-full">
            <span className="text-lg font-bold text-white mb-1 group-hover:text-[#0df904] transition-colors">{title}</span>
            <span className="text-[#cba6f7] text-sm font-medium">{progress}</span>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}