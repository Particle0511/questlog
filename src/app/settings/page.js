"use client";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "next-auth/react"; 
import { useRouter } from "next/navigation"; 

export default function SettingsPage() {
  const { data: session, status, update } = useSession(); 
  const router = useRouter(); 

  const [avatarId, setAvatarId] = useState(1);
  const [activeTab, setActiveTab] = useState("Account");
  const [isSaving, setIsSaving] = useState(false);
  const [isPurging, setIsPurging] = useState(false);
  

  const [showPurgeConfirm, setShowPurgeConfirm] = useState(false);

 
  const [storageUsed, setStorageUsed] = useState("0 KB");
  const [storagePercentage, setStoragePercentage] = useState(0);

  const [toast, setToast] = useState({ show: false, message: "", type: "success" });

  const [accountData, setAccountData] = useState({
    username: "",
    email: "",
    bio: "",
  });

  const [systemData, setSystemData] = useState({
    timeFormat: "12-Hour",
    theme: "Dark"
  });

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth");
    }
  }, [status, router]);

  useEffect(() => {
    if (session?.user) {
      const savedBio = localStorage.getItem("userBio");
      setAccountData({
        username: session.user.username || session.user.name || "",
        email: session.user.email || "",
        bio: session.user.bio || savedBio || "Just a gamer who loves stories...",
      });
    }

    const savedAvatar = localStorage.getItem("userAvatarId");
    if (savedAvatar) setAvatarId(parseInt(savedAvatar));

    
    const savedSystem = localStorage.getItem("questlog_system_config");
    if (savedSystem) setSystemData(JSON.parse(savedSystem));

  
    calculateStorage();
  }, [session]);

  const calculateStorage = () => {
    let _lsTotal = 0, _xLen, _x;
    for (_x in localStorage) {
      if (!localStorage.hasOwnProperty(_x)) continue;
      _xLen = ((localStorage[_x].length + _x.length) * 2);
      _lsTotal += _xLen;
    }
    const kbTotal = (_lsTotal / 1024).toFixed(2);
    setStorageUsed(`${kbTotal} KB`);
    
    
    const percentage = Math.min((kbTotal / 5120) * 100, 100).toFixed(1);
    setStoragePercentage(percentage);
  };

  const tabs = ["Account", "System Config", "Data Diagnostics", "Danger Zone"];

  const showNotification = (msg, type = "success") => {
    setToast({ show: true, message: msg, type });
    setTimeout(() => setToast({ show: false, message: "", type: "success" }), 3000); 
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    
    try {
      if (activeTab === "Account") {
        await fetch("/api/user/profile", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            username: accountData.username, 
            bio: accountData.bio 
          })
        });

        await update(); 
        localStorage.setItem("userBio", accountData.bio);
      }

      if (activeTab === "System Config") {
        localStorage.setItem("questlog_system_config", JSON.stringify(systemData));
      }

      showNotification(`${activeTab} updated successfully!`);
    } catch (error) {
      console.error("Failed to save settings:", error);
      showNotification(`Failed to save ${activeTab}.`, "error");
    } finally {
      setIsSaving(false);
    }
  };

  
  const executePurge = async () => {
    setIsPurging(true);
    try {
      const res = await fetch("/api/user/purge", { method: "DELETE" });
      if (res.ok) {
        setShowPurgeConfirm(false);
        showNotification("Database wiped successfully.", "success");
        setTimeout(() => { router.push("/dashboard"); }, 2000);
      } else {
        setShowPurgeConfirm(false);
        showNotification("Failed to purge database.", "error");
      }
    } catch (error) {
      setShowPurgeConfirm(false);
      showNotification("Server error during purge.", "error");
    } finally {
      setIsPurging(false);
    }
  };

  const handleClearCache = () => {
    const avatar = localStorage.getItem("userAvatarId");
    const bio = localStorage.getItem("userBio");
    localStorage.clear();
    if (avatar) localStorage.setItem("userAvatarId", avatar);
    if (bio) localStorage.setItem("userBio", bio);
    
    calculateStorage();
    showNotification("Local cache cleared successfully.");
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
        <img src="/images/timeline-bg.png" alt="Settings Background" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/70 to-black/95"></div>
      </div>

      <div className="hidden xl:block absolute top-0 right-[8%] w-[25%] max-w-[400px] h-screen z-[5] pointer-events-none" style={{ WebkitMaskImage: 'linear-gradient(to bottom, black 80%, transparent 100%)' }}>
        <XboxMatrixRain />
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
            <SidebarLink href="/profile" label="Profile" />
            <SidebarLink href="/settings" label="Settings" active={true} />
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
          <Link href="/profile">
            <div className="w-12 h-12 bg-[#cba6f7] rounded-full flex items-center justify-center cursor-pointer hover:scale-105 transition-transform shadow-[0_0_15px_rgba(203,166,247,0.5)] overflow-hidden border-2 border-[#cba6f7]">
              <img src={session?.user?.image || `/images/avatars/${avatarId}.png`} alt="User Avatar" className="w-full h-full object-cover" />
            </div>
          </Link>
        </header>

        <motion.div className="flex flex-col flex-1" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          
          <h2 className="font-transformers text-4xl md:text-5xl text-[#0df904] drop-shadow-[0_0_15px_rgba(13,249,4,0.4)] tracking-wide mb-8 uppercase">
            SETTINGS
          </h2>

          <div className="flex flex-col xl:flex-row gap-16 w-full h-full pb-10">
            
            <div className="w-full max-w-2xl flex flex-col flex-shrink-0">
              
              <div className="flex gap-8 border-b border-white/10 mb-10 overflow-x-auto custom-scrollbar">
                {tabs.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`pb-4 text-lg font-bold transition-all border-b-2 whitespace-nowrap ${
                      activeTab === tab 
                        ? tab === "Danger Zone" ? "border-red-500 text-red-500 drop-shadow-[0_0_10px_rgba(239,68,68,0.5)]" : "border-[#cba6f7] text-[#cba6f7] drop-shadow-[0_0_10px_rgba(203,166,247,0.5)]" 
                        : "border-transparent text-gray-400 hover:text-gray-200"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <AnimatePresence mode="wait">
                <motion.div 
                  key={activeTab}
                  initial={{ opacity: 0, x: -10 }} 
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.2 }}
                  className="flex flex-col space-y-8"
                >
                  
                  {activeTab === "Account" && (
                    <form onSubmit={handleSaveSettings} className="flex flex-col space-y-8">
                      <h3 className="font-transformers text-2xl text-[#0df904] tracking-widest mb-2">PROFILE INFORMATION</h3>
                      <div className="flex flex-col space-y-6">
                        <div className="flex flex-col space-y-2">
                          <label className="text-white font-medium text-lg">Display Name</label>
                          <input 
                            type="text" required
                            value={accountData.username}
                            onChange={(e) => setAccountData({...accountData, username: e.target.value})}
                            className="w-full bg-white/5 backdrop-blur-md border border-white/10 text-white font-medium rounded-xl py-4 px-4 focus:outline-none focus:border-[#cba6f7] transition-all"
                          />
                        </div>

                        <div className="flex flex-col space-y-2">
                          <label className="text-white font-medium text-lg flex items-center justify-between">
                            <span>Email</span>
                            <span className="text-xs text-red-400 bg-red-500/10 px-2 py-1 rounded">Cannot be changed</span>
                          </label>
                          <input 
                            type="email" readOnly
                            value={accountData.email}
                            className="w-full bg-white/5 opacity-50 backdrop-blur-md border border-white/10 text-white font-medium rounded-xl py-4 px-4 cursor-not-allowed"
                          />
                        </div>

                        <div className="flex flex-col space-y-2">
                          <label className="text-white font-medium text-lg">Bio</label>
                          <textarea 
                            rows={4}
                            value={accountData.bio}
                            onChange={(e) => setAccountData({...accountData, bio: e.target.value})}
                            className="w-full bg-white/5 backdrop-blur-md border border-white/10 text-white font-medium rounded-xl py-4 px-4 focus:outline-none focus:border-[#cba6f7] transition-all resize-none"
                          />
                        </div>
                      </div>
                      
                      <button disabled={isSaving} type="submit" className="w-full bg-[#0df904]/10 border-2 border-[#0df904] text-[#0df904] hover:bg-[#0df904] hover:text-black font-bold text-lg py-4 rounded-2xl transition-all shadow-[0_0_20px_rgba(13,249,4,0.2)] disabled:opacity-50">
                        {isSaving ? "Saving..." : "Save Account"}
                      </button>
                    </form>
                  )}

                  {activeTab === "System Config" && (
                    <form onSubmit={handleSaveSettings} className="flex flex-col space-y-8">
                      <h3 className="font-transformers text-2xl text-[#cba6f7] tracking-widest mb-2">INTERFACE BEHAVIOR</h3>
                      
                      <div className="flex flex-col space-y-8">
                        <div className="flex flex-col space-y-4">
                          <label className="text-white font-medium text-lg">Timeline Clock Format</label>
                          <div className="flex items-center space-x-4">
                            {["12-Hour", "24-Hour"].map((option) => (
                              <button
                                key={option} type="button" 
                                onClick={() => setSystemData({...systemData, timeFormat: option})}
                                className={`px-8 py-2 rounded-full font-bold text-sm transition-all duration-300 ${systemData.timeFormat === option ? "bg-[#cba6f7] text-black shadow-[0_0_15px_rgba(203,166,247,0.4)]" : "text-gray-400 hover:text-white border border-white/10"}`}
                              >
                                {option}
                              </button>
                            ))}
                          </div>
                          <p className="text-sm text-gray-500 italic mt-2">Dictates how timestamps render across the Dashboard and Timeline views.</p>
                        </div>
                      </div>
                      
                      <button disabled={isSaving} type="submit" className="w-full bg-[#cba6f7]/10 border-2 border-[#cba6f7] text-[#cba6f7] hover:bg-[#cba6f7] hover:text-black font-bold text-lg py-4 rounded-2xl transition-all shadow-[0_0_20px_rgba(203,166,247,0.2)] disabled:opacity-50">
                        {isSaving ? "Applying..." : "Apply Config"}
                      </button>
                    </form>
                  )}

                  {activeTab === "Data Diagnostics" && (
                    <div className="flex flex-col space-y-8">
                      <h3 className="font-transformers text-2xl text-blue-400 tracking-widest mb-2">STORAGE QUOTA</h3>
                      
                      <div className="bg-blue-900/10 border border-blue-500/30 p-8 rounded-2xl space-y-6">
                        <div className="flex justify-between items-end">
                          <div className="flex flex-col">
                            <span className="text-gray-400 text-sm font-bold tracking-widest uppercase">Local Cache Used</span>
                            <span className="text-4xl font-transformers text-blue-400 mt-1">{storageUsed}</span>
                          </div>
                          <span className="text-gray-500 text-sm">/ 5120 KB Max</span>
                        </div>
                        
                        <div className="w-full bg-black/50 rounded-full h-3 overflow-hidden border border-white/5">
                          <div className="bg-blue-500 h-full rounded-full transition-all duration-1000" style={{ width: `${storagePercentage}%` }}></div>
                        </div>
                        
                        <p className="text-sm text-gray-400 leading-relaxed">
                          Your local cache stores session variables, fallback bio text, and Base64-encoded image payloads during upload processing. If this approaches 100%, the app may fail to process new scrapbook images.
                        </p>
                        
                        <button onClick={handleClearCache} className="px-6 py-2 border border-blue-500 text-blue-400 rounded-lg text-sm font-bold hover:bg-blue-500 hover:text-black transition-colors">
                          Flush Local Cache
                        </button>
                      </div>
                    </div>
                  )}

                  {activeTab === "Danger Zone" && (
                    <div className="flex flex-col space-y-8">
                      <h3 className="font-transformers text-2xl text-red-500 tracking-widest mb-2">SYSTEM PURGE</h3>
                      
                      <div className="bg-red-900/10 border border-red-500/30 p-8 rounded-2xl space-y-6">
                        <div className="flex items-center gap-4 text-red-500">
                          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                          </svg>
                          <span className="font-bold text-xl uppercase tracking-widest">Destructive Action</span>
                        </div>
                        
                        <p className="text-gray-300 leading-relaxed">
                          Executing a system purge will permanently destroy all records associated with your account from the PostgreSQL database. This includes:
                        </p>
                        <ul className="list-disc list-inside text-gray-400 space-y-2 ml-4">
                          <li>All stored Game Memories and Scrapbook URLs</li>
                          <li>Your entire Game Library status and logged hours</li>
                          <li>All Esports tracked teams and match highlights</li>
                        </ul>
                        
                        <div className="pt-4 border-t border-red-500/20">
                          {/* --- CHANGED: Now opens the custom modal --- */}
                          <button 
                            onClick={() => setShowPurgeConfirm(true)}
                            className="w-full bg-red-600/20 border-2 border-red-600 text-red-500 hover:bg-red-600 hover:text-white font-bold text-lg py-4 rounded-xl transition-all shadow-[0_0_15px_rgba(220,38,38,0.3)]"
                          >
                            WIPE ALL DATA
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                </motion.div>
              </AnimatePresence>

            </div>
          </div>
        </motion.div>
      </main>

      
      <AnimatePresence>
        {showPurgeConfirm && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md px-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} 
              animate={{ scale: 1, y: 0 }} 
              exit={{ scale: 0.9, y: 20 }} 
              className="bg-[#0a0a0a] border border-red-500/50 rounded-3xl p-8 w-full max-w-md shadow-[0_0_50px_rgba(239,68,68,0.2)] flex flex-col items-center text-center"
            >
              <div className="w-16 h-16 bg-red-600/20 rounded-full flex items-center justify-center mb-4 border border-red-500">
                <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              
              <h3 className="font-transformers text-3xl text-red-500 tracking-widest mb-2">SYSTEM PURGE</h3>
              <p className="text-gray-300 text-sm mb-8 leading-relaxed">
                WARNING: This will permanently delete all your Memories, Library, and Esports data. This cannot be undone. Are you absolutely sure?
              </p>
              
              <div className="flex w-full gap-4">
                <button 
                  onClick={() => setShowPurgeConfirm(false)} 
                  disabled={isPurging} 
                  className="flex-1 py-3 rounded-xl font-bold text-gray-300 hover:text-white hover:bg-white/5 border border-transparent hover:border-white/10 transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={executePurge} 
                  disabled={isPurging} 
                  className="flex-1 py-3 rounded-xl font-bold bg-red-600 text-white hover:bg-red-500 transition-all shadow-[0_0_15px_rgba(220,38,38,0.4)] disabled:opacity-50"
                >
                  {isPurging ? "Purging..." : "Confirm Purge"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      
      <AnimatePresence>
        {toast.show && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className={`fixed bottom-10 right-10 z-50 flex items-center gap-3 backdrop-blur-lg border text-white px-6 py-4 rounded-2xl shadow-2xl ${
              toast.type === "success" 
                ? "bg-[#1c1826]/95 border-[#0df904] shadow-[0_0_25px_rgba(13,249,4,0.25)]" 
                : "bg-red-900/90 border-red-500 shadow-[0_0_25px_rgba(239,68,68,0.4)]"
            }`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${toast.type === "success" ? "bg-[#0df904]" : "bg-red-500"}`}>
              {toast.type === "success" ? (
                <svg className="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </div>
            <p className="font-bold tracking-wide">{toast.message}</p>
          </motion.div>
        )}
      </AnimatePresence>
      
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { height: 4px; }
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