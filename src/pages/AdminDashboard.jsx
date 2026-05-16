import React, { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AdminAuthContext } from '../context/AdminAuthContext';
import { useNavigate } from 'react-router-dom';
import API_BASE_URL from '../apiConfig';
import { 
  Package, ClipboardList, Plus, Edit2, Trash2, 
  Clock, Save, X, Layers, Settings, LogOut, 
  LayoutDashboard, User as UserIcon, Bell, ChevronRight,
  TrendingUp, Activity, CreditCard, FolderPlus, Tag,
  Mail, Phone, Briefcase, Menu
} from 'lucide-react';

const AdminDashboard = () => {
  const { adminUser, logoutAdmin } = useContext(AdminAuthContext);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard'); 
  const [orders, setOrders] = useState([]);
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [agents, setAgents] = useState([]);
  const [stats, setStats] = useState({ revenue: 0, total_bookings: 0, completion_rate: 0, active_services: 0 });
  const [loading, setLoading] = useState(true);
  
  const [editService, setEditService] = useState(null);
  const [isAddingService, setIsAddingService] = useState(false);
  const [isAddingAgent, setIsAddingAgent] = useState(false);
  const [newAgent, setNewAgent] = useState({ name: '', email: '', phone: '', category_ids: [] });
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editCategory, setEditCategory] = useState(null);

  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const fetchSafe = async (url) => {
      try {
        const r = await fetch(url, { credentials: 'include' });
        if (!r.ok) return null;
        return await r.json();
      } catch (e) { 
        console.error(`Fetch error for ${url}:`, e);
        return null; 
      }
    };

    try {
      // Fetch everything independently so one 404 doesn't break the whole dashboard
      const bData = await fetchSafe(`${API_BASE_URL}/api/admin/bookings/`);
      if (bData) setOrders(bData.bookings || []);

      const sData = await fetchSafe(`${API_BASE_URL}/api/services/`);
      if (sData) setServices(sData.services || []);

      const cData = await fetchSafe(`${API_BASE_URL}/api/categories/`);
      if (cData) setCategories(cData.categories || []);

      const stData = await fetchSafe(`${API_BASE_URL}/api/admin/stats/`);
      if (stData) setStats(stData);

      const aData = await fetchSafe(`${API_BASE_URL}/api/admin/agents/`);
      if (aData) setAgents(aData.agents || []);

    } catch (err) {
      console.error("Dashboard sync error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateOrderStatus = async (id, status) => {
    try {
      await fetch(`${API_BASE_URL}/api/admin/bookings/${id}/`, {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      fetchData();
    } catch (err) { alert(err.message); }
  };

  const handleDeleteService = async (id) => {
    if (!window.confirm('Delete this service?')) return;
    try {
      await fetch(`${API_BASE_URL}/api/services/${id}/`, {
        method: 'DELETE', credentials: 'include'
      });
      fetchData();
    } catch (err) { alert(err.message); }
  };

  const handleSaveService = async (serviceData) => {
    const isNew = !serviceData.id;
    const url = isNew ? `${API_BASE_URL}/api/services/` : `${API_BASE_URL}/api/services/${serviceData.id}/`;
    
    const formData = new FormData();
    formData.append('title', serviceData.title);
    formData.append('category_id', serviceData.category_id);
    formData.append('price', serviceData.price);
    formData.append('description', serviceData.description || '');
    formData.append('is_featured', serviceData.is_featured || false);
    
    if (serviceData.image_file) {
      formData.append('image', serviceData.image_file);
    } else {
      formData.append('image_url', serviceData.image_url || '');
    }
    
    try {
      const res = await fetch(url, {
        method: 'POST', credentials: 'include',
        body: formData
      });
      if (!res.ok) throw new Error('Save failed');
      setEditService(null);
      setIsAddingService(false);
      fetchData();
    } catch (err) { alert(err.message); }
  };

  const handleAddCategory = async () => {
    if (!newCategoryName) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/categories/`, {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newCategoryName, icon: 'Grid' })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add category');
      setNewCategoryName('');
      fetchData();
      alert("Category added!");
    } catch (err) { alert(err.message); }
  };

  const handleUpdateCategory = async () => {
    if (!editCategory) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/categories/${editCategory.id}/`, {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: editCategory.name })
      });
      if (!res.ok) throw new Error('Update failed');
      setEditCategory(null);
      fetchData();
      alert("Category updated! [V2]");
    } catch (err) { alert(err.message); }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      await fetch(`${API_BASE_URL}/api/admin/categories/${id}/`, {
        method: 'DELETE', credentials: 'include'
      });
      fetchData();
    } catch (err) { alert(err.message); }
  };

  const handleAddAgent = async () => {
    if (!newAgent.email || !newAgent.name) {
      alert("Name and Email are required");
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/agents/`, {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAgent)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add agent');
      setIsAddingAgent(false);
      setNewAgent({ name: '', email: '', phone: '', category_ids: [] });
      fetchData();
      alert("Agent added successfully!");
    } catch (err) { alert(err.message); }
  };

  const [editAgent, setEditAgent] = useState(null);

  const handleUpdateAgent = async () => {
    if (!editAgent) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/agents/${editAgent.id}/`, {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editAgent)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Update failed');
      setEditAgent(null);
      fetchData();
      alert("Agent updated successfully! [V2]");
    } catch (err) { alert(err.message); }
  };

  const handleDeleteAgent = async (id) => {
    if (!window.confirm('Delete this agent?')) return;
    try {
      await fetch(`${API_BASE_URL}/api/admin/agents/${id}/`, {
        method: 'DELETE', credentials: 'include'
      });
      fetchData();
    } catch (err) { alert(err.message); }
  };

  const handleDeleteBooking = async (id) => {
    if (!window.confirm('Are you sure you want to delete this booking? This action cannot be undone.')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/bookings/${id}/delete/`, {
        method: 'DELETE', credentials: 'include'
      });
      if (!res.ok) throw new Error('Delete failed');
      fetchData();
    } catch (err) { alert(err.message); }
  };

  const handleLogout = () => {
    logoutAdmin();
    navigate('/login');
  };

  const SidebarItem = ({ id, icon: Icon, label }) => (
    <button
      onClick={() => {
        setActiveTab(id);
        if (window.innerWidth < 1100) setSidebarOpen(false);
      }}
      style={{
        width: '100%', display: 'flex', alignItems: 'center', gap: '0.8rem',
        padding: '0.9rem 1.2rem', borderRadius: '14px', border: 'none', cursor: 'pointer',
        background: activeTab === id ? 'rgba(92,98,241,0.1)' : 'transparent',
        color: activeTab === id ? 'white' : 'rgba(255,255,255,0.45)',
        fontWeight: 700, fontSize: '0.9rem', transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        position: 'relative'
      }}
    >
      <Icon size={18} style={{ opacity: activeTab === id ? 1 : 0.6 }} />
      {label}
      {activeTab === id && (
        <motion.div 
          layoutId="dot" 
          className="active-dot"
          style={{ 
            marginLeft: 'auto', width: 8, height: 8, borderRadius: '50%', 
            background: 'var(--primary)', boxShadow: '0 0 10px var(--primary)' 
          }} 
        />
      )}
    </button>
  );

  // Animation variants
  const containerVars = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVars = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
  };

  if (loading) return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0F172A' }}>
      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
        <Activity size={40} color="var(--primary)" />
      </motion.div>
    </div>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)', color: 'var(--dark)', position: 'relative' }}>
      
      {/* Mobile Backdrop */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(8px)', zIndex: 1000 }}
          />
        )}
      </AnimatePresence>

      <aside style={{ 
        width: '280px', background: '#0F172A', padding: '2.5rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '0.8rem',
        position: 'fixed', top: 0, bottom: 0, left: 0, zIndex: 1001, transition: '0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        boxShadow: '10px 0 40px rgba(0,0,0,0.2)',
      }} className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '3.5rem', padding: '0 0.5rem' }}>
           <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
              <motion.div 
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                style={{ width: 44, height: 44, borderRadius: '14px', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', flexShrink: 0, boxShadow: 'var(--shadow-primary)' }}
              >
                 <Layers size={22} />
              </motion.div>
              <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
                 <span style={{ color: 'white', fontWeight: 950, fontSize: '1.4rem', letterSpacing: '-0.03em' }}>BachMates</span>
                 <span style={{ fontSize: '0.6rem', fontWeight: 800, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.1em', marginTop: '4px', textTransform: 'uppercase' }}>Console</span>
              </div>
           </div>
           <button className="mobile-only" onClick={() => setSidebarOpen(false)} style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: 'none', width: 36, height: 36, borderRadius: '10px' }}><X size={20} /></button>
        </div>

        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
           <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.65rem', fontWeight: 900, letterSpacing: '0.15em', marginBottom: '0.8rem', paddingLeft: '1.2rem' }}>MAIN MENU</p>
           <SidebarItem id="dashboard" icon={LayoutDashboard} label="Overview" />
           <SidebarItem id="orders" icon={ClipboardList} label="Bookings" />
           
           <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.65rem', fontWeight: 900, letterSpacing: '0.15em', marginTop: '1.5rem', marginBottom: '0.8rem', paddingLeft: '1.2rem' }}>CATALOG</p>
           <SidebarItem id="services" icon={Package} label="Services" />
           <SidebarItem id="categories" icon={Tag} label="Categories" />
           <SidebarItem id="agents" icon={Briefcase} label="Agents" />
        </nav>

        <button onClick={handleLogout} style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '0.8rem', padding: '1.1rem', borderRadius: '16px', border: 'none', background: 'rgba(239,68,68,0.08)', color: '#F87171', fontWeight: 800, cursor: 'pointer', transition: '0.3s' }} onMouseEnter={(e) => e.target.style.background = 'rgba(239,68,68,0.15)'} onMouseLeave={(e) => e.target.style.background = 'rgba(239,68,68,0.08)'}><LogOut size={20} /> Logout</button>
      </aside>

      <main style={{ 
        flex: 1, overflowX: 'hidden', minWidth: 0,
        transition: '0.4s cubic-bezier(0.16, 1, 0.3, 1)',
      }} className="admin-main">
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem', flexWrap: 'wrap', gap: '1.5rem' }}>
           <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
              <button className="mobile-only" onClick={() => setSidebarOpen(true)} style={{ background: 'white', padding: '0.8rem', borderRadius: '15px', boxShadow: 'var(--shadow-md)', border: 'none' }}>
                 <Menu size={24} color="var(--primary)" />
              </button>
              <div>
                 <h2 style={{ fontWeight: 950, fontSize: 'clamp(1.5rem, 4vw, 2.2rem)', letterSpacing: '-0.05em', margin: 0, textTransform: 'capitalize' }}>
                    {activeTab}
                 </h2>
                 <p style={{ color: 'var(--muted)', fontWeight: 700, fontSize: '0.9rem', margin: '4px 0 0 0' }}>Manage your operational data</p>
              </div>
           </div>
           <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
              <motion.div whileHover={{ scale: 1.02 }} style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', background: 'white', padding: '0.7rem 1.2rem', borderRadius: '16px', boxShadow: 'var(--shadow-sm)', border: '1px solid rgba(0,0,0,0.02)' }}>
                 <div style={{ width: 36, height: 36, borderRadius: '12px', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <UserIcon size={18} color="var(--primary)" />
                 </div>
                 <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }} className="hide-mobile">
                    <span style={{ fontWeight: 900, fontSize: '0.9rem', color: 'var(--dark)' }}>{adminUser?.email.split('@')[0]}</span>
                    <span style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--muted)', marginTop: '2px' }}>Super Admin</span>
                 </div>
              </motion.div>
           </div>
        </header>

        <AnimatePresence mode="wait">
           {activeTab === 'dashboard' ? (
             <motion.div key="dashboard" variants={containerVars} initial="hidden" animate="visible" exit="hidden">
                <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '3rem' }}>
                   {[
                     { label: 'TOTAL REVENUE', val: `₹${stats.revenue}`, icon: CreditCard, color: 'var(--primary)' },
                     { label: 'TOTAL ORDERS', val: stats.total_bookings, icon: ClipboardList, color: '#10B981' },
                     { label: 'COMPLETION RATE', val: `${stats.completion_rate}%`, icon: Activity, color: '#F59E0B' },
                     { label: 'ACTIVE SERVICES', val: stats.active_services, icon: Package, color: '#6366F1' }
                   ].map((s, i) => (
                     <motion.div key={i} variants={itemVars} className="card hover-scale" style={{ padding: '1.5rem', display: 'flex', gap: '1.2rem', alignItems: 'center' }}>
                        <div style={{ width: 48, height: 48, borderRadius: '14px', background: `${s.color}10`, color: s.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                           <s.icon size={22} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                           <p style={{ color: 'var(--muted)', fontSize: '0.65rem', fontWeight: 800, marginBottom: '0.2rem', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>{s.label}</p>
                           <h3 style={{ fontSize: '1.5rem', fontWeight: 950, color: 'var(--dark)', margin: 0 }}>{s.val}</h3>
                        </div>
                     </motion.div>
                   ))}
                </section>
                <motion.div variants={itemVars} style={{ background: 'white', padding: 'clamp(1.5rem, 5vw, 2.5rem)', borderRadius: '32px', boxShadow: 'var(--shadow-md)', border: '1px solid rgba(0,0,0,0.02)' }}>
                   <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                      <h4 style={{ fontWeight: 900, fontSize: '1.25rem', letterSpacing: '-0.02em' }}>Recent Order Activity</h4>
                      <button className="btn btn-sm" style={{ background: 'var(--bg)', fontWeight: 800 }}>View All</button>
                   </div>
                   <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {orders.slice(0, 5).map(o => (
                        <motion.div whileHover={{ x: 5 }} key={o.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.2rem', background: '#F8FAFC', borderRadius: '20px', border: '1px solid transparent', transition: '0.2s', flexWrap: 'wrap', gap: '1rem' }}>
                           <div style={{ display: 'flex', gap: '1.2rem', alignItems: 'center', minWidth: '200px', flex: 1 }}>
                              <div style={{ width: 44, height: 44, borderRadius: '12px', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 10px rgba(0,0,0,0.03)' }}><Clock size={20} color="var(--primary)" /></div>
                              <div style={{ minWidth: 0 }}>
                                 <p style={{ fontWeight: 900, fontSize: '1rem', margin: 0, color: 'var(--dark)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{o.service_title}</p>
                                 <p style={{ fontSize: '0.8rem', color: 'var(--muted)', fontWeight: 700, margin: '2px 0 0 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Order #{o.id} • {o.user_email}</p>
                              </div>
                           </div>
                           <span className={`status-badge status-${o.status}`} style={{ boxShadow: '0 4px 10px rgba(0,0,0,0.05)', marginLeft: 'auto' }}>{o.status}</span>
                        </motion.div>
                      ))}
                   </div>
                </motion.div>
             </motion.div>
           ) : activeTab === 'categories' ? (
              <motion.div key="categories" variants={containerVars} initial="hidden" animate="visible">
                 <motion.div variants={itemVars} style={{ display: 'flex', gap: '1rem', marginBottom: '2.5rem', background: 'white', padding: '1.5rem', borderRadius: '28px', boxShadow: 'var(--shadow-sm)', flexWrap: 'wrap' }}>
                    <input 
                      value={newCategoryName} 
                      onChange={e => setNewCategoryName(e.target.value)}
                      placeholder="Enter new category name..."
                      style={{ flex: 1, minWidth: '200px', borderRadius: '15px', background: '#F8FAFC', padding: '1rem 1.5rem' }}
                    />
                    <button className="btn btn-primary" onClick={handleAddCategory} style={{ borderRadius: '15px', padding: '1rem 2rem' }}><Plus size={20} /> Add Category</button>
                 </motion.div>
                 <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                    {categories.map((c, i) => (
                      <motion.div variants={itemVars} key={c.id} className="card hover-scale" style={{ padding: '2rem', borderRadius: '28px', position: 'relative', overflow: 'hidden' }}>
                         <div style={{ position: 'absolute', top: '1.2rem', right: '1.2rem', display: 'flex', gap: '0.5rem' }}>
                            <button onClick={() => setEditCategory(c)} style={{ background: 'var(--bg)', border: 'none', borderRadius: '10px', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><Edit2 size={16} /></button>
                            <button onClick={() => handleDeleteCategory(c.id)} style={{ background: '#FEF2F2', border: 'none', borderRadius: '10px', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#EF4444', cursor: 'pointer' }}><Trash2 size={16} /></button>
                         </div>
                         <div style={{ width: 60, height: 60, background: 'var(--primary-light)', borderRadius: '18px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
                            <Tag size={28} />
                         </div>
                         <h4 style={{ fontWeight: 900, margin: 0, fontSize: '1.2rem' }}>{c.name}</h4>
                         <p style={{ fontSize: '0.8rem', color: 'var(--muted)', fontWeight: 700, marginTop: '0.5rem' }}>Managed Category</p>
                      </motion.div>
                    ))}
                 </div>
              </motion.div>
           ) : activeTab === 'agents' ? (
              <motion.div key="agents" variants={containerVars} initial="hidden" animate="visible">
                 <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '2.5rem' }}>
                    <motion.button variants={itemVars} className="btn btn-primary" style={{ padding: '1rem 2rem', borderRadius: '18px' }} onClick={() => setIsAddingAgent(true)}>
                       <Plus size={22} /> Add New Agent
                    </motion.button>
                 </div>
                 <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
                    {agents.map((a, i) => (
                       <motion.div variants={itemVars} key={a.id} className="card hover-scale" style={{ borderRadius: '32px', padding: '1.5rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.2rem' }}>
                             <div style={{ width: 48, height: 48, borderRadius: '15px', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: 'var(--shadow-primary)' }}>
                                <Briefcase size={24} />
                             </div>
                             <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button onClick={() => setEditAgent(a)} style={{ background: 'var(--bg)', border: 'none', borderRadius: '10px', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', flexShrink: 0 }}>
                                   <Edit2 size={16} />
                                </button>
                                <button onClick={() => handleDeleteAgent(a.id)} style={{ background: '#FEF2F2', border: 'none', borderRadius: '10px', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#EF4444', flexShrink: 0 }}>
                                   <Trash2 size={16} />
                                </button>
                             </div>
                          </div>
                          <h4 style={{ fontWeight: 950, fontSize: '1.2rem', marginBottom: '0.4rem', letterSpacing: '-0.02em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.name}</h4>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', minWidth: 0 }}>
                             <p style={{ fontSize: '0.85rem', color: 'var(--muted)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}><Mail size={14} /> {a.email}</p>
                             <p style={{ fontSize: '0.85rem', color: 'var(--muted)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Phone size={14} /> {a.phone}</p>
                          </div>
                          <div style={{ marginTop: '1.2rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                             {a.categories.map(cat => (
                                <span key={cat} style={{ fontSize: '0.7rem', fontWeight: 800, background: 'var(--bg)', color: 'var(--primary)', padding: '5px 12px', borderRadius: '50px' }}>{cat}</span>
                             ))}
                          </div>
                       </motion.div>
                    ))}
                 </div>
              </motion.div>
           ) : activeTab === 'orders' ? (
              <motion.div key="orders" variants={containerVars} initial="hidden" animate="visible">
                 <motion.div variants={itemVars} style={{ background: 'white', borderRadius: '32px', padding: '1.5rem', boxShadow: 'var(--shadow-md)', border: '1px solid rgba(0,0,0,0.02)', overflow: 'hidden' }}>
                    <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
                       <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '900px' }}>
                          <thead>
                             <tr style={{ textAlign: 'left', borderBottom: '2px solid #F1F5F9' }}>
                                <th style={{ padding: '1.5rem 1rem', color: 'var(--muted)', fontWeight: 800, fontSize: '0.85rem' }}>ORDER ID</th>
                                <th style={{ padding: '1.5rem 1rem', color: 'var(--muted)', fontWeight: 800, fontSize: '0.85rem' }}>CUSTOMER</th>
                                <th style={{ padding: '1.5rem 1rem', color: 'var(--muted)', fontWeight: 800, fontSize: '0.85rem' }}>SERVICE</th>
                                <th style={{ padding: '1.5rem 1rem', color: 'var(--muted)', fontWeight: 800, fontSize: '0.85rem' }}>ASSIGNED AGENT</th>
                                <th style={{ padding: '1.5rem 1rem', color: 'var(--muted)', fontWeight: 800, fontSize: '0.85rem' }}>STATUS</th>
                                <th style={{ padding: '1.5rem 1rem', color: 'var(--muted)', fontWeight: 800, fontSize: '0.85rem' }}>MANAGEMENT</th>
                             </tr>
                          </thead>
                          <tbody>
                             {orders.map(o => (
                               <tr key={o.id} style={{ borderBottom: '1px solid #F8FAFC', transition: '0.2s' }} className="hover-row">
                                  <td style={{ padding: '1.5rem 1rem', fontWeight: 950, color: 'var(--primary)' }}>#{o.id}</td>
                                  <td style={{ padding: '1.5rem 1rem', fontWeight: 800, fontSize: '0.9rem' }}>{o.user_email}</td>
                                  <td style={{ padding: '1.5rem 1rem', fontWeight: 900, color: 'var(--dark)' }}>{o.service_title}</td>
                                  <td style={{ padding: '1.5rem 1rem' }}>
                                     {o.assigned_agent ? (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                                           <div style={{ width: 36, height: 36, borderRadius: '10px', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}><Briefcase size={18} /></div>
                                           <div>
                                              <p style={{ margin: 0, fontWeight: 900, fontSize: '0.9rem' }}>{o.assigned_agent}</p>
                                              <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--muted)', fontWeight: 700 }}>{o.assigned_agent_email}</p>
                                           </div>
                                        </div>
                                     ) : (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#94A3B8' }}>
                                           <Clock size={16} />
                                           <span style={{ fontSize: '0.85rem', fontWeight: 700, fontStyle: 'italic' }}>Pending Match</span>
                                        </div>
                                     )}
                                  </td>
                                  <td style={{ padding: '1.5rem 1rem' }}>
                                     <span className={`status-badge status-${o.status}`} style={{ padding: '0.4rem 1rem', fontSize: '0.7rem' }}>{o.status}</span>
                                  </td>
                                  <td style={{ padding: '1.5rem 1rem' }}>
                                     <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                                        <select value={o.status} onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)} style={{ padding: '0.7rem 1rem', borderRadius: '12px', fontWeight: 800, fontSize: '0.85rem', background: '#F8FAFC', border: '1px solid #E2E8F0', cursor: 'pointer' }}>
                                           <option value="WAITING">Waiting</option>
                                           <option value="ACCEPTED">Accepted</option>
                                           <option value="COMPLETED">Completed</option>
                                        </select>
                                        <button onClick={() => handleDeleteBooking(o.id)} style={{ background: '#FEF2F2', border: 'none', borderRadius: '12px', width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#EF4444', transition: '0.2s' }} onMouseEnter={(e) => e.target.style.background = '#FEE2E2'} onMouseLeave={(e) => e.target.style.background = '#FEF2F2'}>
                                           <Trash2 size={18} />
                                         </button>
                                     </div>
                                  </td>
                               </tr>
                             ))}
                          </tbody>
                       </table>
                    </div>
                 </motion.div>
              </motion.div>
           ) : activeTab === 'services' ? (
              <motion.div key="services" variants={containerVars} initial="hidden" animate="visible">
                 <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '2.5rem' }}>
                    <motion.button variants={itemVars} className="btn btn-primary" style={{ padding: '1.1rem 2.2rem', borderRadius: '20px' }} onClick={() => { setIsAddingService(true); setEditService({ title: '', category_id: categories[0]?.id, price: 0, description: '', image_url: '', is_featured: false }); }}>
                       <Plus size={22} /> Create Service
                    </motion.button>
                 </div>
                 <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
                    {services.map((s, i) => (
                       <motion.div variants={itemVars} key={s.id} className="card hover-scale" style={{ borderRadius: '32px', padding: '1.2rem', display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
                          <div style={{ position: 'relative', flexShrink: 0 }}>
                             <img src={s.image_url} alt="" style={{ width: 90, height: 90, borderRadius: '18px', objectFit: 'cover', boxShadow: '0 8px 20px rgba(0,0,0,0.1)' }} />
                             {s.is_featured && <div style={{ position: 'absolute', top: -6, right: -6, background: 'var(--accent)', color: 'white', padding: '3px 7px', borderRadius: '6px', fontSize: '0.6rem', fontWeight: 900 }}>HOT</div>}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                             <span style={{ fontSize: '0.7rem', fontWeight: 900, color: 'var(--primary)', letterSpacing: '0.05em', textTransform: 'uppercase', opacity: 0.8 }}>{s.category_name}</span>
                             <h4 style={{ fontWeight: 950, margin: '0.2rem 0', fontSize: '1.1rem', color: 'var(--dark)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.title}</h4>
                             <p style={{ fontWeight: 950, fontSize: '1.2rem', color: 'var(--dark)', margin: 0 }}>₹{s.price}</p>
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flexShrink: 0 }}>
                             <button onClick={() => setEditService(s)} style={{ background: 'var(--bg)', width: 36, height: 36, borderRadius: 12, border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><Edit2 size={16} /></button>
                             <button onClick={() => handleDeleteService(s.id)} style={{ background: '#FEF2F2', width: 36, height: 36, borderRadius: 12, border: 'none', color: '#EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><Trash2 size={16} /></button>
                          </div>
                       </motion.div>
                    ))}
                 </div>
              </motion.div>
           ) : null}
        </AnimatePresence>
      </main>

      {/* Modals */}
      <AnimatePresence>
        {isAddingAgent && (
           <div className="modal-overlay" onClick={() => setIsAddingAgent(false)}>
              <motion.div className="modal-content" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} onClick={e => e.stopPropagation()} style={{ maxWidth: '480px', borderRadius: '32px' }}>
                 <h3 style={{ fontWeight: 950, fontSize: '1.5rem', marginBottom: '1.5rem' }}>Add Agent Profile</h3>
                 <div className="form-group">
                    <label>Agent Name</label>
                    <input value={newAgent.name} onChange={e => setNewAgent({...newAgent, name: e.target.value})} placeholder="e.g. Rahul Sharma" />
                 </div>
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                       <label>Email Address</label>
                       <input type="email" value={newAgent.email} onChange={e => setNewAgent({...newAgent, email: e.target.value})} placeholder="rahul@example.com" />
                    </div>
                    <div className="form-group">
                       <label>Phone Number</label>
                       <input value={newAgent.phone} onChange={e => setNewAgent({...newAgent, phone: e.target.value})} placeholder="+91 ..." />
                    </div>
                 </div>
                 <div className="form-group">
                    <label>Assigned Categories</label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem', marginTop: '0.5rem' }}>
                       {categories.map(c => (
                          <label key={c.id} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer', background: newAgent.category_ids.includes(c.id) ? 'rgba(92,98,241,0.1)' : '#F8FAFC', padding: '0.8rem', borderRadius: '12px', transition: '0.2s' }}>
                             <input type="checkbox" checked={newAgent.category_ids.includes(c.id)} onChange={e => {
                                const ids = e.target.checked ? [...newAgent.category_ids, c.id] : newAgent.category_ids.filter(id => id !== c.id);
                                setNewAgent({...newAgent, category_ids: ids});
                             }} style={{ width: 'auto' }} />
                             {c.name}
                          </label>
                       ))}
                    </div>
                 </div>
                 <button className="btn btn-dark" style={{ width: '100%', marginTop: '1rem', padding: '1.2rem' }} onClick={handleAddAgent}>Save Agent Profile</button>
              </motion.div>
           </div>
        )}
        
        {editAgent && (
           <div className="modal-overlay" onClick={() => setEditAgent(null)}>
              <motion.div className="modal-content" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} onClick={e => e.stopPropagation()} style={{ maxWidth: '480px', borderRadius: '32px' }}>
                 <h3 style={{ fontWeight: 950, fontSize: '1.5rem', marginBottom: '1.5rem' }}>Edit Agent Profile</h3>
                 <div className="form-group">
                    <label>Agent Name</label>
                    <input value={editAgent.name} onChange={e => setEditAgent({...editAgent, name: e.target.value})} placeholder="e.g. Rahul Sharma" />
                 </div>
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                       <label>Email Address</label>
                       <input type="email" value={editAgent.email} onChange={e => setEditAgent({...editAgent, email: e.target.value})} placeholder="rahul@example.com" />
                    </div>
                    <div className="form-group">
                       <label>Phone Number</label>
                       <input value={editAgent.phone} onChange={e => setEditAgent({...editAgent, phone: e.target.value})} placeholder="+91 ..." />
                    </div>
                 </div>
                 <div className="form-group">
                    <label>Assigned Categories</label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem', marginTop: '0.5rem' }}>
                        {categories.map(c => (
                           <label key={c.id} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer', background: (editAgent.category_ids || []).includes(c.id) ? 'rgba(92,98,241,0.1)' : '#F8FAFC', padding: '0.8rem', borderRadius: '12px', transition: '0.2s' }}>
                              <input type="checkbox" checked={(editAgent.category_ids || []).includes(c.id)} onChange={e => {
                                 const currentIds = editAgent.category_ids || [];
                                 const ids = e.target.checked ? [...currentIds, c.id] : currentIds.filter(id => id !== c.id);
                                 setEditAgent({...editAgent, category_ids: ids});
                              }} style={{ width: 'auto' }} />
                              {c.name}
                           </label>
                        ))}
                    </div>
                 </div>
                 <button className="btn btn-dark" style={{ width: '100%', marginTop: '1rem', padding: '1.2rem' }} onClick={handleUpdateAgent}>Update Agent Profile</button>
              </motion.div>
           </div>
        )}
        
        {editCategory && (
           <div className="modal-overlay" onClick={() => setEditCategory(null)}>
              <motion.div className="modal-content" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} onClick={e => e.stopPropagation()} style={{ maxWidth: '400px', borderRadius: '24px' }}>
                 <h3 style={{ fontWeight: 950, fontSize: '1.25rem', marginBottom: '1.5rem' }}>Edit Category</h3>
                 <div className="form-group">
                    <label>Category Name</label>
                    <input value={editCategory.name} onChange={e => setEditCategory({...editCategory, name: e.target.value})} />
                 </div>
                 <button className="btn btn-dark" style={{ width: '100%', marginTop: '0.5rem' }} onClick={handleUpdateCategory}>Save Changes</button>
              </motion.div>
           </div>
        )}

        {editService && (
           <div className="modal-overlay" onClick={() => { setEditService(null); setIsAddingService(false); }}>
              <motion.div className="modal-content" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} onClick={e => e.stopPropagation()} style={{ width: '100%', borderRadius: '32px' }}>
                 <h3 style={{ fontWeight: 950, fontSize: '1.5rem', marginBottom: '2rem' }}>{isAddingService ? 'Create New Service' : 'Modify Service Record'}</h3>
                 <div className="form-group">
                    <label>Service Title</label>
                    <input value={editService.title} onChange={e => setEditService({...editService, title: e.target.value})} placeholder="e.g. Deep Cleaning" />
                 </div>
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                    <div className="form-group">
                       <label>Service Category</label>
                       <select value={editService.category_id} onChange={e => setEditService({...editService, category_id: e.target.value})}>
                          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                       </select>
                    </div>
                    <div className="form-group">
                       <label>Base Price (₹)</label>
                       <input type="number" value={editService.price} onChange={e => setEditService({...editService, price: e.target.value})} />
                    </div>
                 </div>
                 <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                    <div className="form-group">
                       <label>Service Photo</label>
                       <input 
                         type="file" 
                         onChange={e => setEditService({...editService, image_file: e.target.files[0]})} 
                         style={{ 
                           padding: '0.6rem', background: '#F8FAFC', fontSize: '0.8rem', 
                           border: editService.image_file ? '2px solid var(--primary)' : '2px solid transparent' 
                         }} 
                       />
                    </div>
                    <div className="form-group">
                       <label>Or Image URL</label>
                       <input 
                         value={editService.image_url} 
                         onChange={e => setEditService({...editService, image_url: e.target.value})} 
                         placeholder="https://..."
                       />
                    </div>
                 </div>
                 <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                    <label>Service Description</label>
                    <textarea 
                      value={editService.description} 
                      onChange={e => setEditService({...editService, description: e.target.value})} 
                      style={{ minHeight: '100px' }}
                      placeholder="Describe what this service includes..."
                    ></textarea>
                 </div>
                 <button className="btn btn-dark" style={{ width: '100%', padding: '1.2rem', fontWeight: 900 }} onClick={() => handleSaveService(editService)}>Save Service Record</button>
              </motion.div>
           </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default AdminDashboard;
