"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";

export default function AuthPage() {
  const router = useRouter();
  
 
  const [authMode, setAuthMode] = useState("login");

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [username, setUsername] = useState("");
  const [dob, setDob] = useState("");

 
  const [message, setMessage] = useState({ text: "", type: "" });
  const [isLoading, setIsLoading] = useState(false);

 
  const switchMode = (mode) => {
    setAuthMode(mode);
    setMessage({ text: "", type: "" });
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: "", type: "" }); // Clear previous messages
    setIsLoading(true);

    if (authMode === "signup") {
      //  Frontend Validation
      if (password !== confirmPassword) {
        setMessage({ text: "Passwords do not match!", type: "error" });
        setIsLoading(false);
        return;
      }
      
      
      try {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, username, dob })
        });
        
        const data = await res.json();
        
         
        if (!res.ok) {
          setMessage({ text: data.message || "Registration failed.", type: "error" });
          setIsLoading(false);
          return;
        }
        
        
        const signInRes = await signIn("credentials", {
          redirect: false,
          email,
          password
        });
        
        if (signInRes?.error) {
          setMessage({ text: "Account created! Please log in.", type: "success" });
          switchMode("login");
        } else {
          router.push("/dashboard");
        }
      } catch (err) {
        setMessage({ text: "Network error. Please try again.", type: "error" });
      }

    } else if (authMode === "login") {
     
      try {
        const res = await signIn("credentials", {
          redirect: false, 
          email,
          password,
        });

     
        if (res?.error) {
          setMessage({ text: "Invalid email or password.", type: "error" });
        } else {
        
          router.push("/dashboard");
        }
      } catch (err) {
        setMessage({ text: "Something went wrong.", type: "error" });
      }

    } else if (authMode === "forgot") {
      setMessage({ text: "Password reset link sent to your email!", type: "success" });
      
      setTimeout(() => switchMode("login"), 3000); 
    }
    
    setIsLoading(false);
  };

  return (
    <motion.div 
      className="relative w-screen h-screen overflow-hidden bg-black font-satoshi"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1, ease: "easeInOut" }}
    >
      
     
      <video 
        className="absolute inset-0 w-full h-full object-cover z-0 opacity-80" 
        src="/videos/login.mp4" 
        autoPlay 
        loop 
        muted 
        playsInline 
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-black/80 z-0"></div>

     
      <div className="absolute top-0 left-0 w-full h-24 z-50 pointer-events-none">
        <Link href="/" className="pointer-events-auto absolute top-8 left-12">
          <motion.h1 
            className="text-3xl md:text-4xl font-transformers tracking-widest text-[#cba6f7] hover:drop-shadow-[0_0_15px_rgba(203,166,247,0.8)] transition-all"
            initial={{ x: -30, opacity: 0 }} 
            animate={{ x: 0, opacity: 1 }} 
            transition={{ delay: 0.2, duration: 1.2, ease: "easeOut" }}
          >
            QUESTLOG
          </motion.h1>
        </Link>
      </div>

    
      <div className="relative z-10 w-full h-full max-w-[90rem] mx-auto px-12 md:px-24 flex flex-col md:flex-row items-center justify-between">
        
       
        <motion.div 
          className="flex flex-col justify-center w-full md:w-1/2 text-left mt-32 md:mt-0"
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 1.2, ease: "easeOut" }}
        >
          <h2 className="font-transformers text-5xl md:text-6xl lg:text-[5rem] leading-tight uppercase tracking-wider text-[#cba6f7] drop-shadow-[0_0_20px_rgba(203,166,247,0.4)] mb-4">
            WELCOME HOME, <br/> GAMER.
          </h2>
          <p className="font-satoshi text-lg md:text-xl text-white font-medium drop-shadow-md tracking-wide">
            Preserve Your Gaming Legacy.
          </p>
        </motion.div>

       
        <motion.div 
          className="flex flex-col items-center md:items-end justify-center w-full md:w-1/2 mt-16 md:mt-0"
          initial={{ x: 50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.6, duration: 1.2, ease: "easeOut" }}
        >
          <div className="relative z-20 w-full max-w-md bg-[#0a0a0a]/80 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-8 md:p-10 shadow-[0_0_50px_rgba(0,0,0,0.8)] overflow-hidden">
            
           
            <div className={`absolute -top-20 -right-20 w-40 h-40 rounded-full blur-[80px] transition-colors duration-700 pointer-events-none ${authMode === 'login' || authMode === 'forgot' ? 'bg-[#cba6f7]/30' : 'bg-[#0df904]/20'}`}></div>

           
            <div className="flex justify-center gap-8 mb-8 border-b border-white/10 pb-4 relative z-10">
              <button 
                onClick={() => switchMode("login")}
                className={`font-transformers text-2xl tracking-widest transition-all ${authMode === "login" || authMode === "forgot" ? 'text-[#cba6f7] drop-shadow-[0_0_10px_rgba(203,166,247,0.5)]' : 'text-gray-500 hover:text-gray-300'}`}
              >
                LOG IN
              </button>
              <button 
                onClick={() => switchMode("signup")}
                className={`font-transformers text-2xl tracking-widest transition-all ${authMode === "signup" ? 'text-[#0df904] drop-shadow-[0_0_10px_rgba(13,249,4,0.5)] border border-[#0df904] px-4 rounded-md' : 'text-gray-500 hover:text-gray-300'}`}
              >
                SIGN UP
              </button>
            </div>

           
            <AnimatePresence>
              {message.text && (
                <motion.div
                  initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                  animate={{ opacity: 1, height: "auto", marginBottom: 20 }}
                  exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                  className={`relative z-10 flex items-center justify-center px-4 py-3 rounded-xl border ${
                    message.type === "error" 
                      ? "bg-red-500/10 border-red-500/50 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.2)]" 
                      : "bg-green-500/10 border-green-500/50 text-[#0df904] shadow-[0_0_15px_rgba(13,249,4,0.2)]"
                  }`}
                >
                  <p className="text-sm font-bold text-center tracking-wide">{message.text}</p>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
              <motion.div
                key={authMode}
                initial={{ opacity: 0, x: authMode === "login" ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: authMode === "login" ? 20 : -20 }}
                transition={{ duration: 0.3 }}
                className="relative z-10"
              >
                
               
                {authMode === "forgot" ? (
                  <form onSubmit={handleAuthSubmit} className="flex flex-col gap-5">
                    <div className="text-center mb-4">
                      <h3 className="text-white text-xl font-bold mb-2">Reset Password</h3>
                      <p className="text-gray-400 text-sm">Enter your email and we'll send you a link to get back into the game.</p>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-white text-sm font-bold pl-1">Email Address</label>
                      <input 
                        type="email" required placeholder="name@example.com" 
                        value={email} onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 text-white rounded-xl py-3.5 px-4 focus:outline-none transition-all placeholder-gray-500 focus:border-[#cba6f7]"
                      />
                    </div>

                    <button disabled={isLoading} type="submit" className="w-full font-bold text-black py-4 rounded-xl mt-2 transition-all shadow-lg hover:scale-[1.02] bg-[#cba6f7] hover:bg-[#b98df0] shadow-[0_0_15px_rgba(203,166,247,0.4)] disabled:opacity-50 disabled:hover:scale-100">
                      {isLoading ? "Processing..." : "Send Reset Link"}
                    </button>

                    <button 
                      type="button" 
                      onClick={() => switchMode("login")}
                      className="text-sm font-bold text-gray-400 hover:text-white transition-colors mt-2"
                    >
                      Wait, I remember it! Back to Login
                    </button>
                  </form>

                ) : (
                
                  <>
                    {/* OAUTH PROVIDERS */}
                    <div className="flex flex-col gap-3 mb-6">
                      <button 
                        type="button"
                        onClick={() => signIn("discord", { callbackUrl: "/dashboard" })}
                        className="flex items-center justify-center gap-3 w-full bg-[#5865F2] hover:bg-[#4752C4] text-white font-bold py-3.5 rounded-2xl transition-colors shadow-lg"
                      >
                        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"/></svg>
                        Continue with Discord
                      </button>
                      <button 
                        type="button"
                        onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
                        className="flex items-center justify-center gap-3 w-full bg-white hover:bg-gray-200 text-black font-bold py-3.5 rounded-2xl transition-colors shadow-lg"
                      >
                        <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                        Continue with Google
                      </button>
                    </div>

                    <div className="flex items-center gap-4 mb-6">
                      <div className="h-px bg-white/10 flex-1"></div>
                      <span className="text-gray-500 font-bold text-xs uppercase tracking-widest">OR EMAIL</span>
                      <div className="h-px bg-white/10 flex-1"></div>
                    </div>

                    
                    <form onSubmit={handleAuthSubmit} className="flex flex-col gap-4">
                      
                      {authMode === "signup" && (
                        <div className="flex flex-col sm:flex-row gap-4">
                          <div className="flex flex-col gap-1 w-full">
                            <label className="text-white text-sm font-bold pl-1">Username</label>
                            <input 
                              type="text" required placeholder="GamerTag" 
                              value={username} onChange={(e) => setUsername(e.target.value)}
                              className="w-full bg-white/5 border border-white/10 text-white rounded-xl py-3 px-4 focus:outline-none transition-all placeholder-gray-500 focus:border-[#0df904]"
                            />
                          </div>
                          <div className="flex flex-col gap-1 w-full">
                            <label className="text-white text-sm font-bold pl-1">Date of Birth</label>
                            <input 
                              type="date" required 
                              value={dob} onChange={(e) => setDob(e.target.value)}
                              className="w-full bg-white/5 border border-white/10 text-white rounded-xl py-3 px-4 focus:outline-none transition-all focus:border-[#0df904] [color-scheme:dark]"
                            />
                          </div>
                        </div>
                      )}

                      <div className="flex flex-col gap-1">
                        <label className="text-white text-sm font-bold pl-1">Email Address</label>
                        <input 
                          type="email" required placeholder="name@example.com" 
                          value={email} onChange={(e) => setEmail(e.target.value)}
                          className={`w-full bg-white/5 border border-white/10 text-white rounded-xl py-3 px-4 focus:outline-none transition-all placeholder-gray-500 ${authMode === "login" ? 'focus:border-[#cba6f7]' : 'focus:border-[#0df904]'}`}
                        />
                      </div>

                      {authMode === "signup" ? (
                        <div className="flex flex-col sm:flex-row gap-4">
                          <div className="flex flex-col gap-1 w-full">
                            <label className="text-white text-sm font-bold pl-1">Password</label>
                            <input 
                              type="password" required placeholder="••••••••" 
                              value={password} onChange={(e) => setPassword(e.target.value)}
                              className="w-full bg-white/5 border border-white/10 text-white rounded-xl py-3 px-4 focus:outline-none transition-all placeholder-gray-500 focus:border-[#0df904]"
                            />
                          </div>
                          <div className="flex flex-col gap-1 w-full">
                            <label className="text-white text-sm font-bold pl-1">Confirm Password</label>
                            <input 
                              type="password" required placeholder="••••••••" 
                              value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                              className="w-full bg-white/5 border border-white/10 text-white rounded-xl py-3 px-4 focus:outline-none transition-all placeholder-gray-500 focus:border-[#0df904]"
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-1">
                          <div className="flex justify-between items-center pl-1">
                            <label className="text-white text-sm font-bold">Password</label>
                            <button 
                              type="button" 
                              onClick={() => switchMode("forgot")}
                              className="text-xs text-[#cba6f7] hover:text-white transition-colors"
                            >
                              Forgot?
                            </button>
                          </div>
                          <input 
                            type="password" required placeholder="••••••••" 
                            value={password} onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 text-white rounded-xl py-3 px-4 focus:outline-none transition-all placeholder-gray-500 focus:border-[#cba6f7]"
                          />
                        </div>
                      )}

                      <button 
                        disabled={isLoading}
                        type="submit" 
                        className={`w-full font-bold text-black py-4 rounded-xl mt-3 transition-all shadow-lg hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100 ${authMode === "login" ? 'bg-[#cba6f7] hover:bg-[#b98df0] shadow-[0_0_15px_rgba(203,166,247,0.4)]' : 'bg-[#0df904] hover:bg-[#0df904]/80 shadow-[0_0_15px_rgba(13,249,4,0.4)]'}`}
                      >
                        {isLoading ? "Processing..." : (authMode === "login" ? "Enter Questlog" : "Create Account")}
                      </button>
                    </form>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

      </div>
    </motion.div>
  );
}