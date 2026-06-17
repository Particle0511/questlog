"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSession, signOut } from "next-auth/react"; 
import { useRouter } from "next/navigation"; 

export default function ProfilePage() {
  const { data: session, status, update } = useSession(); 
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState({
    name: "LOADING...",
    handle: "@loading",
    bio: "Loading legacy...",
    avatarId: 1, 
  });
  const [stats, setStats] = useState({
    gamingSince: "...",
    questScore: "...",
    achievements: "...",
    totalHours: "...",
    favoriteGame: { title: "Loading...", image: "/images/timeline-bg.png", developer: "..." }
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ ...user });
  const [isSaving, setIsSaving] = useState(false);

  
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth");
    }
  }, [status, router]);

 
  useEffect(() => {
    const fetchProfileData = async () => {
      if (status === "loading" || status === "unauthenticated") return;

      try {
        const res = await fetch("/api/user/profile");
        if (res.ok) {
          const data = await res.json();
          
         
          const dbName = data.username || session?.user?.name || "Gamer";
          const savedAvatar = localStorage.getItem("userAvatarId");
          const savedBio = localStorage.getItem("userBio");
          const savedHandle = localStorage.getItem("userHandle");

          const currentHandle = savedHandle || `@${dbName.toLowerCase().replace(/\s/g, "")}`;
          const currentBio = savedBio || data.bio || "Just a gamer who loves stories...";
          const currentAvatar = savedAvatar ? parseInt(savedAvatar) : 1;
          
          const profileData = { name: dbName.toUpperCase(), handle: currentHandle, bio: currentBio, avatarId: currentAvatar };
          
          setUser(profileData);
          setEditForm(profileData);
          setStats(data.stats);
        }
      } catch (error) {
        console.error("Failed to load profile data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfileData();
  }, [status, session]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    
    try {
      localStorage.setItem("userAvatarId", editForm.avatarId); 
      localStorage.setItem("userBio", editForm.bio);
      localStorage.setItem("userHandle", editForm.handle);

      await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: editForm.name })
      });

      await update();

      setUser(editForm); 
      setIsEditing(false);
    } catch (error) {
      console.error("Failed to save profile:", error);
    } finally {
      setIsSaving(false);
    }
  };

  if (status === "loading" || status === "unauthenticated" || isLoading) {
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
            <SidebarLink href="/esports-hub" label="Esports Hub" />
            <SidebarLink href="/profile" label="Profile" active={true} /> 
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
        
        <header className="flex justify-end items-center w-full mb-10">
          <div className="w-12 h-12 bg-[#cba6f7] rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(203,166,247,0.5)] overflow-hidden border-2 border-[#cba6f7]">
            <img src={session?.user?.image || `/images/avatars/${user.avatarId}.png`} alt="User Avatar" className="w-full h-full object-cover" />
          </div>
        </header>

        <motion.div className="flex flex-col flex-1 max-w-5xl mx-auto w-full" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          
          <h2 className="font-transformers text-4xl md:text-5xl text-[#0df904] drop-shadow-[0_0_15px_rgba(13,249,4,0.4)] tracking-wide mb-8 uppercase">
            PROFILE
          </h2>

        
          <div className="w-full bg-[#1c1826]/80 backdrop-blur-md border border-white/5 rounded-[2rem] p-8 md:p-10 flex flex-col md:flex-row items-center justify-between shadow-lg mb-8 gap-6">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-8 text-center md:text-left">
              
              <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-[#cba6f7] flex-shrink-0 shadow-[0_0_20px_rgba(203,166,247,0.4)] bg-[#cba6f7]">
                <img 
                  src={session?.user?.image || `/images/avatars/${user.avatarId}.png`} 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none'; 
                    e.target.parentElement.innerHTML = `<span class="text-black font-bold text-5xl flex items-center justify-center h-full">${user.name.charAt(0)}</span>`;
                  }}
                />
              </div>
              
              <div className="flex flex-col justify-center h-full mt-2">
                <h3 className="font-transformers text-4xl text-[#0df904] tracking-widest uppercase">{user.name}</h3>
                <p className="text-gray-400 font-medium text-lg mt-1 mb-3">{user.handle}</p>
                <p className="text-gray-200">{user.bio}</p>
              </div>
            </div>

          
            <div className="flex flex-col sm:flex-row gap-4 flex-shrink-0">
              <button 
                onClick={() => { setEditForm({ ...user }); setIsEditing(true); }}
                className="px-6 py-2.5 rounded-full font-bold border-2 border-[#0df904] text-[#0df904] hover:bg-[#0df904] hover:text-black transition-all"
              >
                Edit Profile
              </button>
              <button 
                onClick={() => signOut({ callbackUrl: "/" })}
                className="px-6 py-2.5 rounded-full font-bold border-2 border-red-500 text-red-500 hover:bg-red-500 hover:text-black transition-all hover:shadow-[0_0_15px_rgba(239,68,68,0.5)]"
              >
                Log Out
              </button>
            </div>
          </div>

         
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div className="bg-[#1c1826]/80 backdrop-blur-md border border-white/5 rounded-3xl p-8 flex flex-col items-center justify-center shadow-lg hover:border-[#cba6f7]/40 transition-colors">
              <p className="text-white font-bold text-lg mb-3">Gaming Since</p>
              <p className="font-transformers text-5xl text-[#cba6f7] drop-shadow-md">{stats.gamingSince}</p>
            </div>
            <div className="bg-[#1c1826]/80 backdrop-blur-md border border-white/5 rounded-3xl p-8 flex flex-col items-center justify-center shadow-lg hover:border-[#cba6f7]/40 transition-colors">
              <p className="text-white font-bold text-lg mb-3">Quest Score</p>
              <p className="font-transformers text-5xl text-[#cba6f7] drop-shadow-md">{stats.questScore}</p>
            </div>
            <div className="bg-[#1c1826]/80 backdrop-blur-md border border-white/5 rounded-3xl p-8 flex flex-col items-center justify-center shadow-lg hover:border-[#cba6f7]/40 transition-colors">
              <p className="text-white font-bold text-lg mb-3">Achievements</p>
              <p className="font-transformers text-5xl text-[#cba6f7] drop-shadow-md">{stats.achievements}</p>
            </div>
          </div>

         
          <div className="grid grid-cols-1 md:grid-cols-5 gap-8 pb-12">
            <div className="md:col-span-3 relative rounded-3xl overflow-hidden border border-white/5 group shadow-lg bg-[#1c1826]/80 min-h-[250px]">
              <img 
                src={stats.favoriteGame.image} 
                alt="Favorite Game" 
                className="absolute inset-0 w-full h-full object-cover opacity-50 transition-opacity duration-500" 
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/40 to-transparent"></div>
              
              <div className="absolute bottom-8 left-8 z-10 max-w-[80%]">
                <h4 className="font-transformers text-2xl text-[#0df904] tracking-widest mb-2 drop-shadow-lg">FAVORITE GAME</h4>
                <p className="text-white font-bold text-xl drop-shadow-md break-words leading-tight uppercase">{stats.favoriteGame.title}</p>
                <p className="text-gray-300 text-sm mt-1">{stats.favoriteGame.developer}</p>
              </div>
            </div>

            <div className="md:col-span-2 bg-[#1c1826]/80 backdrop-blur-md border border-white/5 rounded-3xl p-8 flex flex-col justify-between shadow-lg min-h-[250px]">
              <div>
                <h4 className="font-transformers text-2xl text-[#0df904] tracking-widest mb-2">TOTAL HOURS</h4>
                <p className="font-transformers text-4xl text-[#cba6f7] drop-shadow-md">{stats.totalHours}</p>
              </div>
              <div className="flex items-end justify-between gap-2 h-24 mt-6">
                <div className="w-1/5 bg-[#0df904] h-[30%] rounded-t-sm hover:h-[35%] transition-all"></div>
                <div className="w-1/5 bg-[#0df904] h-[45%] rounded-t-sm hover:h-[50%] transition-all"></div>
                <div className="w-1/5 bg-[#0df904] h-[65%] rounded-t-sm hover:h-[70%] transition-all"></div>
                <div className="w-1/5 bg-[#0df904] h-[100%] rounded-t-sm hover:scale-y-105 origin-bottom transition-all shadow-[0_0_10px_rgba(13,249,4,0.5)]"></div>
                <div className="w-1/5 bg-[#0df904] h-[55%] rounded-t-sm hover:h-[60%] transition-all"></div>
              </div>
            </div>
          </div>
        </motion.div>
      </main>

     
      <AnimatePresence>
        {isEditing && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="bg-[#0a0a0a] border border-[#0df904]/40 rounded-3xl p-8 w-full max-w-lg shadow-[0_0_50px_rgba(13,249,4,0.15)]"
            >
              <h3 className="font-transformers text-3xl text-[#0df904] tracking-widest mb-6">EDIT PROFILE</h3>

              <form onSubmit={handleSaveProfile} className="flex flex-col space-y-5">
                <div>
                  <label className="text-white text-sm font-bold block mb-3">Choose Avatar</label>
                  <div className="flex gap-3 justify-between">
                    {[1, 2, 3, 4, 5, 6].map((num) => (
                      <div 
                        key={num}
                        onClick={() => setEditForm({ ...editForm, avatarId: num })}
                        className={`w-14 h-14 rounded-full overflow-hidden cursor-pointer transition-all border-2 bg-gray-800 ${editForm.avatarId === num ? 'border-[#0df904] scale-110 shadow-[0_0_15px_rgba(13,249,4,0.5)]' : 'border-transparent opacity-60 hover:opacity-100'}`}
                      >
                        <img 
                          src={`/images/avatars/${num}.png`} 
                          alt={`Avatar ${num}`} 
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col space-y-1">
                  <label className="text-white text-sm font-bold">Display Name</label>
                  <input 
                    type="text" required maxLength={15}
                    value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 text-white font-bold uppercase rounded-xl py-3 px-4 focus:outline-none focus:border-[#0df904] transition-all"
                  />
                </div>

                <div className="flex flex-col space-y-1">
                  <label className="text-white text-sm font-bold">Handle</label>
                  <input 
                    type="text" required maxLength={20}
                    value={editForm.handle} onChange={(e) => setEditForm({ ...editForm, handle: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 text-gray-300 rounded-xl py-3 px-4 focus:outline-none focus:border-[#0df904] transition-all"
                  />
                </div>

                <div className="flex flex-col space-y-1 mb-2">
                  <label className="text-white text-sm font-bold">Bio</label>
                  <textarea 
                    rows={2} maxLength={100}
                    value={editForm.bio} onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 text-white rounded-xl py-3 px-4 focus:outline-none focus:border-[#0df904] transition-all resize-none"
                  />
                </div>

                <div className="flex items-center gap-4 pt-4">
                  <button type="button" onClick={() => setIsEditing(false)} className="flex-1 py-3 rounded-xl font-bold text-gray-300 hover:text-white hover:bg-white/5 transition-all">Cancel</button>
                  <button disabled={isSaving} type="submit" className="flex-1 py-3 rounded-xl font-bold bg-[#0df904] text-black hover:bg-[#0df904]/80 transition-all disabled:opacity-50">
                    {isSaving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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