import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getWish, verifyWishPin } from '../api';
import { motion, AnimatePresence } from 'framer-motion';
import { Gift, Cake, Download, FileText, PartyPopper, Loader2, Lock, ShieldCheck, AlertCircle, Sparkles, Star } from 'lucide-react';

const ConfettiPiece = ({ index, isStopping }) => {
  const colors = ['#6366f1', '#a855f7', '#ec4899', '#3b82f6', '#f43f5e', '#fbbf24'];
  const color = colors[index % colors.length];
  const size = Math.random() * 8 + 4;
  const left = Math.random() * 100;
  const delay = Math.random() * 5; // Reduced delay spread
  const duration = Math.random() * 3 + 4;

  return (
    <motion.div
      initial={{ top: -20, left: `${left}%`, rotate: 0, opacity: 1 }}
      animate={{ 
        top: '110vh', 
        rotate: 720, 
        left: `${left + (Math.random() * 20 - 10)}%`,
        opacity: isStopping ? 0 : [1, 1, 0]
      }}
      transition={{ 
        duration, 
        delay, 
        repeat: isStopping ? 0 : Infinity, 
        ease: "linear" 
      }}
      className="fixed pointer-events-none z-[100]"
      style={{
        backgroundColor: color,
        width: size,
        height: size,
        borderRadius: index % 3 === 0 ? '50%' : '2px',
      }}
    />
  );
};

const Confetti = () => {
  const [isStopping, setIsStopping] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Start fading out after 15 seconds
    const stopTimer = setTimeout(() => setIsStopping(true), 15000);
    // Fully remove after animations finish (approx 10s more)
    const removeTimer = setTimeout(() => setIsVisible(false), 25000);
    
    return () => {
      clearTimeout(stopTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[100]">
      <AnimatePresence>
        {Array.from({ length: 60 }).map((_, i) => (
          <ConfettiPiece key={i} index={i} isStopping={isStopping} />
        ))}
      </AnimatePresence>
    </div>
  );
};

const FloatingElement = ({ children, delay = 0, x = 0, y = 0 }) => (
  <motion.div
    animate={{ 
      y: [y, y - 20, y],
      x: [x, x + 10, x],
      rotate: [0, 5, 0]
    }}
    transition={{ 
      duration: 5, 
      delay, 
      repeat: Infinity, 
      ease: "easeInOut" 
    }}
    className="absolute pointer-events-none opacity-20"
  >
    {children}
  </motion.div>
);

const WishInput = () => {
  const [userWish, setUserWish] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!userWish.trim()) return;
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-blue-500/10 border border-blue-500/20 p-6 rounded-2xl text-center"
      >
        <p className="text-blue-300 font-bold text-lg">✨ Your wish is going to fulfill soon! ✨</p>
        <p className="text-slate-500 text-sm mt-2">The universe has received your message.</p>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input 
        type="text"
        placeholder="I wish for..."
        className="flex-1 bg-slate-950/50 border border-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition-all text-white placeholder:text-slate-700"
        value={userWish}
        onChange={(e) => setUserWish(e.target.value)}
      />
      <button 
        type="submit"
        className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-bold transition-all active:scale-95"
      >
        Send
      </button>
    </form>
  );
};

const WishPage = () => {
  const { id } = useParams();
  const [wish, setWish] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pin, setPin] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchWish = async () => {
      try {
        const data = await getWish(id);
        setWish(data);
      } catch (error) {
        console.error("Error fetching wish:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchWish();
  }, [id]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setVerifying(true);
    setError('');
    try {
      const data = await verifyWishPin(id, pin);
      setWish(data);
    } catch (err) {
      setError('Incorrect PIN. Please try again.');
      setPin('');
    } finally {
      setVerifying(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center text-white">
        <motion.div
          animate={{ scale: [1, 1.2, 1], rotate: [0, 180, 360] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="relative mb-8"
        >
          <div className="absolute inset-0 bg-purple-500 blur-2xl opacity-20" />
          <Loader2 className="w-16 h-16 text-purple-500 relative z-10" />
        </motion.div>
        <p className="text-slate-400 font-bold tracking-widest uppercase text-xs animate-pulse">Unwrapping your surprise...</p>
      </div>
    );
  }

  if (!wish) {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center text-white p-6 text-center">
        <motion.div 
          initial={{ scale: 0 }} 
          animate={{ scale: 1 }} 
          className="bg-red-500/10 p-8 rounded-full mb-8 border border-red-500/20 shadow-2xl shadow-red-500/10"
        >
          <Cake className="w-20 h-20 text-red-500" />
        </motion.div>
        <h1 className="text-4xl font-black mb-4">Celebration Lost?</h1>
        <p className="text-slate-400 max-w-md text-lg">We couldn't find this specific celebration. It might have been deleted or the link is incorrect.</p>
        <button 
          onClick={() => window.location.href = '/'}
          className="mt-10 px-8 py-3 bg-slate-800 rounded-full hover:bg-slate-700 transition-all font-bold"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  const isLocked = wish.is_protected && !wish.message;

  return (
    <div className="min-h-screen bg-[#020617] text-white overflow-hidden selection:bg-purple-500/30 font-sans">
      {!isLocked && <Confetti />}
      
      {/* Immersive Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          animate={{ scale: [1, 1.2, 1], x: [0, 50, 0], y: [0, 30, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-[10%] -left-[10%] w-[80%] h-[80%] bg-blue-600/10 blur-[150px] rounded-full" 
        />
        <motion.div 
          animate={{ scale: [1, 1.3, 1], x: [0, -40, 0], y: [0, -50, 0] }}
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-[10%] -right-[10%] w-[80%] h-[80%] bg-purple-600/10 blur-[150px] rounded-full" 
        />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 contrast-150 brightness-150" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-6 py-20 lg:py-40 flex flex-col items-center">
        <AnimatePresence mode="wait">
          {isLocked ? (
            <motion.div
              key="locked"
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1, filter: 'blur(20px)' }}
              transition={{ type: 'spring', damping: 20 }}
              className="w-full max-w-lg bg-slate-900/40 backdrop-blur-3xl border border-slate-800/50 p-10 md:p-14 rounded-[3rem] shadow-2xl text-center relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-purple-500/5 to-transparent pointer-events-none" />
              
              <motion.div 
                animate={{ rotate: [0, -10, 10, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="w-24 h-24 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-3xl flex items-center justify-center text-white mx-auto mb-10 shadow-2xl shadow-purple-500/20 group-hover:scale-110 transition-transform duration-500"
              >
                <Lock size={44} />
              </motion.div>

              <h2 className="text-4xl font-black mb-4">Unlock Surprise</h2>
              <p className="text-slate-400 text-lg mb-10 leading-relaxed">
                Hey <span className="text-white font-bold">{wish.name}</span>! <br />
                A special celebration is waiting for you.
              </p>
              
              <form onSubmit={handleVerify} className="space-y-6">
                <div className="relative group">
                  <input
                    type="password"
                    placeholder="••••"
                    className="w-full bg-slate-950/50 border-2 border-slate-800 rounded-2xl py-6 px-6 text-center text-4xl tracking-[0.8em] font-mono focus:outline-none focus:border-purple-500 transition-all placeholder:text-slate-800"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    autoFocus
                  />
                  <ShieldCheck className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-700 group-focus-within:text-purple-500 transition-colors" size={24} />
                </div>
                
                <AnimatePresence>
                  {error && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="flex items-center justify-center gap-2 text-red-400 font-bold text-sm bg-red-400/5 py-3 rounded-xl border border-red-400/10"
                    >
                      <AlertCircle size={18} /> {error}
                    </motion.div>
                  )}
                </AnimatePresence>
                
                <button
                  type="submit"
                  disabled={verifying || pin.length < 1}
                  className="w-full h-20 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xl rounded-2xl shadow-2xl shadow-purple-500/20 transform active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-30 disabled:grayscale"
                >
                  {verifying ? <Loader2 className="animate-spin" /> : <Sparkles size={24} />}
                  <span>{verifying ? "Unlocking..." : "Reveal Celebration"}</span>
                </button>
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="w-full"
            >
              <FloatingElement delay={0} x={-100} y={-50}><Star size={40} className="text-yellow-400" /></FloatingElement>
              <FloatingElement delay={1} x={300} y={100}><Cake size={30} className="text-pink-400" /></FloatingElement>
              <FloatingElement delay={2} x={-200} y={400}><PartyPopper size={35} className="text-blue-400" /></FloatingElement>
              <FloatingElement delay={3} x={400} y={-100}><Sparkles size={25} className="text-purple-400" /></FloatingElement>

              <div className="text-center mb-24 relative">
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', damping: 15, delay: 0.2 }}
                  className="inline-flex items-center gap-3 bg-gradient-to-r from-blue-500/10 to-purple-500/10 text-blue-300 px-6 py-3 rounded-full text-sm font-black mb-10 border border-white/5 backdrop-blur-md shadow-2xl"
                >
                  <PartyPopper size={20} className="text-blue-400" /> 
                  <span className="tracking-widest uppercase">It's Party Time!</span>
                </motion.div>
                
                <motion.h1 
                  initial={{ y: 50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 1, delay: 0.4 }}
                  className="text-5xl md:text-[6rem] font-black mb-12 tracking-tighter leading-[0.8] drop-shadow-2xl"
                >
                  <span className="block bg-gradient-to-r from-white via-blue-200 to-white bg-clip-text text-transparent animate-gradient-text uppercase">Happy</span>
                  <span className="block bg-gradient-to-r from-blue-400 via-purple-400 to-pink-500 bg-clip-text text-transparent italic px-4 animate-gradient-text uppercase">
                    {wish.occasion || 'Celebration'}
                  </span>
                </motion.h1>
                
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 1, delay: 0.6 }}
                  className="relative inline-block"
                >
                  <h2 className="text-6xl md:text-[8rem] font-black mb-8 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-500 bg-clip-text text-transparent animate-gradient-text tracking-tighter">
                    {wish.name}!
                  </h2>
                  <div className="absolute -right-12 -top-6 rotate-12 bg-pink-600 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-tighter shadow-lg">Yay!</div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 1, delay: 0.8 }}
                  className="max-w-3xl mx-auto"
                >
                  <p className="text-xl md:text-3xl text-slate-400 leading-relaxed font-medium">
                    "{wish.message}"
                  </p>
                </motion.div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl mx-auto">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 1 }}
                  className="group bg-slate-900/30 backdrop-blur-xl border border-white/5 p-10 rounded-[3rem] shadow-2xl hover:bg-slate-900/50 transition-all duration-500"
                >
                  <div className="w-16 h-16 bg-blue-500/10 rounded-3xl flex items-center justify-center text-blue-400 mb-8 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
                    <Sparkles size={32} />
                  </div>
                  <h3 className="text-2xl font-black mb-4 uppercase tracking-tight">Make a Wish 🌟</h3>
                  <p className="text-slate-400 leading-relaxed text-lg mb-6">What is your biggest dream today? Type it below and send it to the stars.</p>
                  
                  <div className="relative">
                    <WishInput />
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 1.2 }}
                  className="group bg-slate-900/30 backdrop-blur-xl border border-white/5 p-10 rounded-[3rem] shadow-2xl hover:bg-slate-900/50 transition-all duration-500"
                >
                  <div className="w-16 h-16 bg-pink-500/10 rounded-3xl flex items-center justify-center text-pink-400 mb-8 group-hover:scale-110 group-hover:-rotate-6 transition-all duration-500">
                    <Gift size={32} />
                  </div>
                  <h3 className="text-2xl font-black mb-4 uppercase tracking-tight">A Gift For You</h3>
                  <p className="text-slate-400 leading-relaxed text-lg mb-10">We've attached a special greeting card or personal letter just for you. Open it below!</p>
                  
                  {wish.pdf_path ? (
                    <motion.a 
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      href={`http://localhost:8000${wish.pdf_path}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-3 w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-black py-5 rounded-2xl shadow-2xl shadow-purple-500/20 transition-all"
                    >
                      <Download size={22} />
                      <span>DOWNLOAD CARD</span>
                    </motion.a>
                  ) : (
                    <div className="flex items-center gap-3 text-slate-500 font-bold text-sm bg-slate-950/50 p-5 rounded-2xl border border-white/5">
                      <FileText size={20} />
                      <span className="tracking-widest uppercase">No attachment provided</span>
                    </div>
                  )}
                </motion.div>
              </div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1, delay: 1.5 }}
                className="mt-40 text-center flex flex-col items-center"
              >
                <div className="flex items-center gap-4 text-slate-700 mb-6">
                  <div className="w-16 h-px bg-slate-900" />
                  <Cake size={20} className="text-purple-500/50 fill-purple-500/10 animate-pulse" />
                  <div className="w-16 h-px bg-slate-900" />
                </div>
                <p className="text-slate-600 text-[10px] font-black uppercase tracking-[0.3em]">
                  Designed for the moments that matter
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default WishPage;
