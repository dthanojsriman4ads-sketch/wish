import React, { useState, useEffect } from 'react';
import { createWish, listWishes, deleteWish, updateWish } from '../api';
import { QRCodeCanvas } from 'qrcode.react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, User, Mail, MessageSquare, FileUp, Loader2, ExternalLink, QrCode, Download, Copy, Check, Shield, Lock, Unlock, Trash2, Edit3, X, Sparkles } from 'lucide-react';

const AdminPage = () => {
  const [wishes, setWishes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    dob: '',
    occasion: 'Birthday',
    message: '',
    pdf_file: null,
    pin: '',
    auto_mail_enabled: false
  });
  const [copiedId, setCopiedId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    fetchWishes();
  }, []);

  const fetchWishes = async () => {
    try {
      const data = await listWishes();
      setWishes(data);
    } catch (error) {
      console.error("Error fetching wishes:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData();
    formData.append('name', form.name);
    formData.append('email', form.email);
    formData.append('dob', form.dob);
    formData.append('occasion', form.occasion);
    formData.append('message', form.message);
    if (form.pdf_file) {
      formData.append('pdf_file', form.pdf_file);
    }
    if (form.pin) {
      formData.append('pin', form.pin);
    }
    formData.append('auto_mail_enabled', form.auto_mail_enabled);

    try {
      if (editingId) {
        await updateWish(editingId, formData);
        setEditingId(null);
      } else {
        await createWish(formData);
      }
      setForm({ name: '', email: '', dob: '', occasion: 'Birthday', message: '', pdf_file: null, pin: '' });
      fetchWishes();
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error("Error saving wish:", error);
      alert("Failed to save wish. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this wish?")) return;
    try {
      await deleteWish(id);
      fetchWishes();
    } catch (error) {
      console.error("Error deleting wish:", error);
    }
  };

  const handleEdit = (wish) => {
    setEditingId(wish.id);
    setForm({
      name: wish.name,
      email: wish.email || '',
      dob: wish.dob,
      occasion: wish.occasion || 'Birthday',
      message: wish.message || '',
      pdf_file: null,
      pin: wish.pin || '',
      auto_mail_enabled: wish.auto_mail_enabled || false
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({ name: '', email: '', dob: '', occasion: 'Birthday', message: '', pdf_file: null, pin: '', auto_mail_enabled: false });
  };

  const handleDownloadQR = (id, name) => {
    const canvas = document.getElementById(`qr-${id}`);
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = url;
    link.download = `QR-${name.replace(/\s+/g, '-')}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyLink = (id) => {
    const url = `${window.location.origin}/wish/${id}`;
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-white p-4 md:p-8 selection:bg-blue-500/30">
      <div className="max-w-7xl mx-auto">
        <motion.header 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 text-center md:text-left"
        >
          <div className="flex flex-col md:flex-row md:items-end gap-4 md:justify-between">
            <div>
              <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 bg-clip-text text-transparent">
                Celebration Hub
              </h1>
              <p className="text-slate-400 mt-3 text-lg max-w-2xl">
                Create magical digital experiences and QR surprises for any special occasion.
              </p>
            </div>
            <div className="hidden md:block">
              <div className="flex items-center gap-2 text-slate-500 text-sm bg-slate-800/50 px-4 py-2 rounded-full border border-slate-700/50">
                <Sparkles size={16} className="text-yellow-500" />
                <span>Ready to spread some joy?</span>
              </div>
            </div>
          </div>
        </motion.header>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
          {/* Create Wish Form */}
          <div className="xl:col-span-4">
            <motion.div 
              layout
              className={`bg-slate-900/50 backdrop-blur-xl rounded-3xl p-6 border ${editingId ? 'border-amber-500/50 shadow-amber-500/10' : 'border-slate-800'} shadow-2xl sticky top-8`}
            >
              <h2 className="text-2xl font-bold mb-8 flex items-center justify-between">
                <span className="flex items-center gap-3 text-white">
                  <Calendar className={editingId ? "text-amber-400" : "text-blue-400"} /> 
                  {editingId ? "Edit Masterpiece" : "New Wish"}
                </span>
                {editingId && (
                  <button 
                    onClick={cancelEdit} 
                    className="p-2 hover:bg-slate-800 rounded-full text-slate-500 hover:text-white transition-all transform hover:rotate-90"
                  >
                    <X size={20} />
                  </button>
                )}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-400 ml-1">Recipient's Name</label>
                  <div className="relative group">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Alex Johnson"
                      className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all text-white placeholder:text-slate-600"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-400 ml-1">Email (Optional)</label>
                    <div className="relative group">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
                      <input
                        type="email"
                        placeholder="alex@email.com"
                        className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all text-white placeholder:text-slate-600"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-400 ml-1">Event Date</label>
                    <input
                      type="date"
                      required
                      className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl py-4 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all text-white"
                      value={form.dob}
                      onChange={(e) => setForm({ ...form, dob: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-400 ml-1">Occasion Type</label>
                  <select
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl py-4 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all text-white appearance-none"
                    value={form.occasion}
                    onChange={(e) => setForm({ ...form, occasion: e.target.value })}
                  >
                    <option value="Birthday">Birthday 🎂</option>
                    <option value="Anniversary">Anniversary 💍</option>
                    <option value="Graduation">Graduation 🎓</option>
                    <option value="Promotion">Promotion 🚀</option>
                    <option value="Wedding">Wedding 🎊</option>
                    <option value="Custom">Custom Surprise ✨</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-400 ml-1">Celebration Message</label>
                  <div className="relative group">
                    <MessageSquare className="absolute left-4 top-4 w-5 h-5 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
                    <textarea
                      placeholder="Tell them something beautiful..."
                      className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all text-white placeholder:text-slate-600 min-h-[120px] resize-none"
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-400 ml-1">Attach PDF (Card)</label>
                    <div className="relative group cursor-pointer h-[58px]">
                      <input
                        type="file"
                        accept=".pdf"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        onChange={(e) => setForm({ ...form, pdf_file: e.target.files[0] })}
                      />
                      <div className="flex items-center gap-2 w-full h-full bg-slate-950/50 border border-slate-800 border-dashed rounded-2xl px-4 group-hover:border-blue-500/50 transition-all">
                        <FileUp className="w-5 h-5 text-slate-500 group-hover:text-blue-400" />
                        <span className="text-slate-500 group-hover:text-blue-400 text-sm truncate pr-2">
                          {form.pdf_file ? form.pdf_file.name : "Select PDF"}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-400 ml-1">PIN Protection</label>
                    <div className="relative group">
                      <Shield className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
                      <input
                        type="text"
                        placeholder="1234"
                        maxLength={6}
                        className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all text-white placeholder:text-slate-600"
                        value={form.pin}
                        onChange={(e) => setForm({ ...form, pin: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 bg-slate-950/50 border border-slate-800 rounded-2xl p-4">
                  <div className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer"
                      checked={form.auto_mail_enabled}
                      onChange={(e) => setForm({ ...form, auto_mail_enabled: e.target.checked })}
                    />
                    <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-slate-300">Auto-Email Surprise</span>
                    <span className="text-[10px] text-slate-500">Send at 12 AM on the Day</span>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className={`w-full relative overflow-hidden group py-4 rounded-2xl font-bold text-white transition-all transform active:scale-95 shadow-lg shadow-blue-500/20
                      ${editingId 
                        ? 'bg-gradient-to-r from-amber-500 to-orange-600' 
                        : 'bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600'}
                    `}
                  >
                    <div className="flex items-center justify-center gap-3 relative z-10">
                      {loading ? (
                        <Loader2 className="animate-spin" />
                      ) : (
                        editingId ? <Edit3 size={20} /> : <Sparkles size={20} />
                      )}
                      <span>{loading ? "Working..." : (editingId ? "Save Changes" : "Create Celebration")}</span>
                    </div>
                    <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                  </button>
                </div>
              </form>
            </motion.div>
          </div>

          {/* Wishes List */}
          <div className="xl:col-span-8">
            <div className="bg-slate-900/30 backdrop-blur-sm rounded-[2rem] p-6 md:p-8 border border-slate-800/50 shadow-2xl min-h-[700px]">
              <div className="flex items-center justify-between mb-10">
                <h2 className="text-3xl font-black text-white flex items-center gap-4">
                  Archive of Joy
                  <span className="text-sm font-medium bg-blue-500/10 text-blue-400 px-3 py-1 rounded-full border border-blue-500/20">
                    {wishes.length} {wishes.length === 1 ? 'wish' : 'wishes'}
                  </span>
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <AnimatePresence mode="popLayout">
                  {wishes.map((wish, index) => (
                    <motion.div
                      key={wish.id}
                      layout
                      initial={{ opacity: 0, scale: 0.9, y: 20 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.8, x: -50 }}
                      transition={{ duration: 0.4, delay: index * 0.05 }}
                      className="group bg-slate-950/40 hover:bg-slate-900/60 rounded-3xl p-6 border border-slate-800/80 hover:border-blue-500/30 transition-all duration-300 shadow-xl hover:shadow-2xl hover:shadow-blue-500/5"
                    >
                      <div className="flex justify-between items-start mb-6">
                        <div className="space-y-1">
                          <h3 className="font-bold text-xl text-white group-hover:text-blue-400 transition-colors">
                            {wish.name} 
                            <span className="ml-2 text-xs font-normal text-slate-500 bg-slate-800 px-2 py-0.5 rounded-md uppercase tracking-wider">
                              {wish.occasion}
                            </span>
                          </h3>
                          <p className="text-xs text-slate-500 flex items-center gap-2">
                            <Calendar size={12} /> {new Date(wish.dob).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleEdit(wish)}
                            className="p-3 bg-slate-900/80 rounded-xl hover:bg-amber-500/10 text-slate-500 hover:text-amber-400 transition-all border border-slate-800 hover:border-amber-500/30"
                            title="Edit"
                          >
                            <Edit3 size={18} />
                          </button>
                          <button 
                            onClick={() => handleDelete(wish.id)}
                            className="p-3 bg-slate-900/80 rounded-xl hover:bg-red-500/10 text-slate-500 hover:text-red-400 transition-all border border-slate-800 hover:border-red-500/30"
                            title="Delete"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                      
                      <div className="flex gap-6 items-center">
                        <div className="relative group/qr">
                          <div className="bg-white p-2 rounded-2xl shadow-[0_0_20px_rgba(255,255,255,0.05)] group-hover/qr:shadow-[0_0_25px_rgba(255,255,255,0.15)] transition-all transform group-hover/qr:scale-105">
                            <QRCodeCanvas 
                              id={`qr-${wish.id}`}
                              value={`${window.location.origin}/wish/${wish.id}`} 
                              size={500} 
                              style={{ width: '100px', height: '100px' }}
                            />
                          </div>
                          <button
                            onClick={() => handleDownloadQR(wish.id, wish.name)}
                            className="absolute -bottom-2 -right-2 bg-blue-600 p-2 rounded-lg text-white opacity-0 group-hover/qr:opacity-100 transition-opacity shadow-lg"
                            title="Download PNG"
                          >
                            <Download size={14} />
                          </button>
                        </div>
                        <div className="flex-1 space-y-4">
                          <p className="text-sm text-slate-400 line-clamp-3 italic leading-relaxed">"{wish.message}"</p>
                          <div className="flex flex-wrap gap-2">
                            <button
                              onClick={() => handleCopyLink(wish.id)}
                              className={`flex items-center gap-2 text-xs px-4 py-2 rounded-xl border transition-all duration-300 font-bold
                                ${copiedId === wish.id 
                                  ? "bg-green-500/10 text-green-400 border-green-500/30" 
                                  : "bg-slate-900/80 text-purple-400 border-slate-800 hover:border-purple-500/30 hover:bg-purple-500/5"}
                              `}
                            >
                              {copiedId === wish.id ? (
                                <><Check size={14} /> Link Copied</>
                              ) : (
                                <><Copy size={14} /> Share Link</>
                              )}
                            </button>
                            <a 
                              href={`/wish/${wish.id}`} 
                              target="_blank" 
                              className="flex items-center gap-2 text-xs px-4 py-2 rounded-xl bg-slate-900/80 text-blue-400 border border-slate-800 hover:border-blue-500/30 hover:bg-blue-500/5 transition-all font-bold"
                            >
                              <ExternalLink size={14} /> View Page
                            </a>
                          </div>
                        </div>
                      </div>

                      <div className="mt-6 flex flex-wrap gap-3 pt-6 border-t border-slate-800/50">
                        {wish.pdf_path && (
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-400/5 border border-emerald-400/10 px-3 py-1 rounded-full">
                            <FileUp size={12} /> Document Attached
                          </span>
                        )}
                        {wish.pin && (
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-400/5 border border-amber-400/10 px-3 py-1 rounded-full">
                            <Lock size={12} /> Protected (PIN: {wish.pin})
                          </span>
                        )}
                        {wish.auto_mail_enabled && (
                          <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border ${
                            wish.mail_sent 
                              ? "text-blue-400 bg-blue-400/5 border-blue-400/10" 
                              : "text-purple-400 bg-purple-400/5 border-purple-400/10"
                          }`}>
                            <Mail size={12} /> {wish.mail_sent ? "Email Delivered" : "Email Scheduled"}
                          </span>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {wishes.length === 0 && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="col-span-full flex flex-col items-center justify-center py-40 text-slate-600 bg-slate-900/20 rounded-[2rem] border-2 border-dashed border-slate-800"
                  >
                    <div className="bg-slate-800/50 p-6 rounded-full mb-6">
                      <QrCode size={64} className="opacity-20" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-400 mb-2">No wishes generated yet</h3>
                    <p className="max-w-xs text-center leading-relaxed">Start creating magical birthday moments by filling the form on the left.</p>
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Success Toast */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-green-500 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 z-[100] font-bold"
          >
            <div className="bg-white/20 p-1 rounded-full">
              <Check size={20} />
            </div>
            <span>Celebration saved successfully!</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminPage;
