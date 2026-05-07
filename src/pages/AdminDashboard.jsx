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
  Mail, Phone, Briefcase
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
    try {
      const [ordRes, serRes, catRes, statRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/admin/bookings/`, { credentials: 'include' }),
        fetch(`${API_BASE_URL}/api/services/`, { credentials: 'include' }),
        fetch(`${API_BASE_URL}/api/categories/`, { credentials: 'include' }),
        fetch(`${API_BASE_URL}/api/admin/stats/`, { credentials: 'include' })
      ]);
      
      const ordData = await ordRes.json();
      const serData = await serRes.json();
      const catData = await catRes.json();
      const statData = await statRes.json();
      
      setOrders(ordData.bookings || []);
      setServices(serData.services || []);
      setCategories(catData.categories || []);
      setStats(statData);

      try {
        const agRes = await fetch(`${API_BASE_URL}/api/admin/agents/`, { credentials: 'include' });
        if (agRes.ok) {
          const agData = await agRes.json();
          setAgents(agData.agents || []);
        }
      } catch (agErr) {
        console.error("Agents fetch failed:", agErr);
      }
    } catch (err) {
      console.error("Main dashboard fetch failed:", err);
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
        method: 'PUT', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: editCategory.name })
      });
      if (!res.ok) throw new Error('Update failed');
      setEditCategory(null);
      fetchData();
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
      onClick={() => setActiveTab(id)}
      style={{
        width: '100%', display: 'flex', alignItems: 'center', gap: '0.8rem',
        padding: '1rem', borderRadius: '12px', border: 'none', cursor: 'pointer',
        background: activeTab === id ? 'rgba(255,255,255,0.1)' : 'transparent',
        color: activeTab === id ? 'white' : 'rgba(255,255,255,0.5)',
        fontWeight: 700, fontSize: '0.9rem', transition: 'all 0.2s'
      }}
    >
      <Icon size={20} />
      {label}
      {activeTab === id && <motion.div layoutId="dot" style={{ marginLeft: 'auto', width: 6, height: 6, borderRadius: '50%', background: 'var(--primary)' }} />}
    </button>
  );

  if (loading) return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0E1629' }}>
      <Clock className="spin" size={40} color="var(--primary)" />
    </div>
  );

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#F8FAFC', color: '#1E293B', position: 'relative' }}>
      
      {/* Mobile Backdrop */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.4)', backdropFilter: 'blur(4px)', zIndex: 100 }}
          />
        )}
      </AnimatePresence>

      <aside style={{ 
        width: '280px', background: '#0F172A', padding: '2rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem',
        position: 'fixed', top: 0, bottom: 0, left: 0, zIndex: 101, transition: '0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        boxShadow: '10px 0 30px rgba(0,0,0,0.1)',
      }} className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '3rem', padding: '0 0.5rem' }}>
           <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ width: 42, height: 42, borderRadius: '12px', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', flexShrink: 0, boxShadow: 'var(--shadow-primary)' }}>
                 <Layers size={22} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
                 <span style={{ color: 'white', fontWeight: 900, fontSize: '1.25rem', letterSpacing: '-0.02em' }}>BachMates</span>
                 <span style={{ fontSize: '0.65rem', fontWeight: 800, opacity: 0.4, letterSpacing: '0.05em', marginTop: '2px' }}>ADMIN CONSOLE</span>
              </div>
           </div>
           <button className="mobile-only" onClick={() => setSidebarOpen(false)} style={{ background: 'transparent', color: 'white', border: 'none' }}><X size={24} /></button>
        </div>

        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
           <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.7rem', fontWeight: 900, letterSpacing: '0.1em', marginBottom: '0.5rem', paddingLeft: '1rem' }}>OVERVIEW</p>
           <SidebarItem id="dashboard" icon={LayoutDashboard} label="Dashboard" />
           
           <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.7rem', fontWeight: 900, letterSpacing: '0.1em', marginTop: '1rem', marginBottom: '0.5rem', paddingLeft: '1rem' }}>MANAGEMENT</p>
           <SidebarItem id="orders" icon={ClipboardList} label="Orders" />
           <SidebarItem id="services" icon={Package} label="Services" />
           <SidebarItem id="categories" icon={Tag} label="Categories" />
           <SidebarItem id="agents" icon={Briefcase} label="Agents" />
        </nav>

        <button onClick={handleLogout} style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '0.8rem', padding: '1rem', borderRadius: '12px', border: 'none', background: 'rgba(239,68,68,0.1)', color: '#EF4444', fontWeight: 800, cursor: 'pointer' }}><LogOut size={20} /> Logout</button>
      </aside>

      <main style={{ 
        flex: 1, overflowY: 'auto', padding: '2rem 5%', 
        transition: '0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        width: '100%'
      }} className="admin-main">
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem', flexWrap: 'wrap', gap: '1rem' }}>
           <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <button className="mobile-only" onClick={() => setSidebarOpen(true)} style={{ background: 'white', padding: '0.6rem', borderRadius: '12px', boxShadow: 'var(--shadow-sm)', border: 'none' }}>
                 <Activity size={24} color="var(--primary)" />
              </button>
              <div>
                 <h2 style={{ fontWeight: 950, fontSize: '1.75rem', letterSpacing: '-0.04em', margin: 0 }}>
                    {activeTab.toUpperCase()}
                 </h2>
                 <p style={{ color: '#64748B', fontWeight: 700, fontSize: '0.9rem', margin: 0 }}>Operational Insight</p>
              </div>
           </div>
           <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', background: 'white', padding: '0.6rem 1rem', borderRadius: '14px', boxShadow: 'var(--shadow-sm)' }}>
                 <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <UserIcon size={16} color="var(--primary)" />
                 </div>
                 <span style={{ fontWeight: 900, fontSize: '0.9rem', color: 'var(--dark)' }} className="hide-mobile">{adminUser?.email.split('@')[0]}</span>
              </div>
           </div>
        </header>

        <AnimatePresence mode="wait">
           {activeTab === 'dashboard' ? (
             <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                   <div style={{ background: 'white', padding: '1.75rem', borderRadius: '24px', boxShadow: 'var(--shadow-sm)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                      <p style={{ color: '#64748B', fontSize: '0.75rem', fontWeight: 750, marginBottom: '0.6rem', letterSpacing: '0.02em' }}>TOTAL REVENUE</p>
                      <h3 style={{ fontSize: '1.85rem', fontWeight: 900, color: 'var(--dark)' }}>₹{stats.revenue}</h3>
                   </div>
                   <div style={{ background: 'white', padding: '1.75rem', borderRadius: '24px', boxShadow: 'var(--shadow-sm)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                      <p style={{ color: '#64748B', fontSize: '0.75rem', fontWeight: 750, marginBottom: '0.6rem', letterSpacing: '0.02em' }}>TOTAL ORDERS</p>
                      <h3 style={{ fontSize: '1.85rem', fontWeight: 900, color: 'var(--dark)' }}>{stats.total_bookings}</h3>
                   </div>
                   <div style={{ background: 'white', padding: '1.75rem', borderRadius: '24px', boxShadow: 'var(--shadow-sm)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                      <p style={{ color: '#64748B', fontSize: '0.75rem', fontWeight: 750, marginBottom: '0.6rem', letterSpacing: '0.02em' }}>COMPLETION RATE</p>
                      <h3 style={{ fontSize: '1.85rem', fontWeight: 900, color: 'var(--dark)' }}>{stats.completion_rate}%</h3>
                   </div>
                   <div style={{ background: 'white', padding: '1.75rem', borderRadius: '24px', boxShadow: 'var(--shadow-sm)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                      <p style={{ color: '#64748B', fontSize: '0.75rem', fontWeight: 750, marginBottom: '0.6rem', letterSpacing: '0.02em' }}>ACTIVE SERVICES</p>
                      <h3 style={{ fontSize: '1.85rem', fontWeight: 900, color: 'var(--dark)' }}>{stats.active_services}</h3>
                   </div>
                </section>
                <div style={{ background: 'white', padding: '2rem', borderRadius: '24px', boxShadow: 'var(--shadow-sm)' }}>
                   <h4 style={{ fontWeight: 800, marginBottom: '1.5rem' }}>Recent Order Activity</h4>
                   <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {orders.slice(0, 5).map(o => (
                        <div key={o.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', border: '1px solid #F1F5F9', borderRadius: '16px' }}>
                           <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                              <div style={{ width: 40, height: 40, borderRadius: '10px', background: '#F8FAFC', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Clock size={18} /></div>
                              <div>
                                 <p style={{ fontWeight: 800, fontSize: '0.9rem', margin: 0 }}>{o.service_title}</p>
                                 <p style={{ fontSize: '0.75rem', color: '#64748B', margin: 0 }}>Order #{o.id} by {o.user_email}</p>
                              </div>
                           </div>
                           <span className={`status-badge status-${o.status}`}>{o.status}</span>
                        </div>
                      ))}
                   </div>
                </div>
             </motion.div>
           ) : activeTab === 'categories' ? (
              <motion.div key="categories" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                 <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', background: 'white', padding: '1.5rem', borderRadius: '24px', boxShadow: 'var(--shadow-sm)' }}>
                    <input 
                      value={newCategoryName} 
                      onChange={e => setNewCategoryName(e.target.value)}
                      placeholder="New Category Name"
                      style={{ flex: 1, borderRadius: '12px', background: '#F8FAFC' }}
                    />
                    <button className="btn btn-primary" onClick={handleAddCategory}><Plus size={18} /> Add Category</button>
                 </div>
                 <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1.5rem' }}>
                    {categories.map(c => (
                      <div key={c.id} style={{ background: 'white', padding: '1.5rem', borderRadius: '24px', boxShadow: 'var(--shadow-sm)', position: 'relative' }}>
                         <div style={{ position: 'absolute', top: '1rem', right: '1rem', display: 'flex', gap: '0.5rem' }}>
                            <button onClick={() => setEditCategory(c)} style={{ background: '#F8FAFC', border: 'none', borderRadius: '8px', padding: '6px', cursor: 'pointer' }}><Edit2 size={14} /></button>
                            <button onClick={() => handleDeleteCategory(c.id)} style={{ background: '#FEF2F2', border: 'none', borderRadius: '8px', padding: '6px', color: '#EF4444', cursor: 'pointer' }}><Trash2 size={14} /></button>
                         </div>
                         <div style={{ width: 50, height: 50, background: '#F1F5F9', borderRadius: '14px', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
                            <Tag size={24} />
                         </div>
                         <h4 style={{ fontWeight: 800, margin: 0 }}>{c.name}</h4>
                      </div>
                    ))}
                 </div>
              </motion.div>
           ) : activeTab === 'agents' ? (
              <motion.div key="agents" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                 <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '2rem' }}>
                    <button className="btn btn-primary" onClick={() => setIsAddingAgent(true)}>
                       <Plus size={20} /> Add New Agent
                    </button>
                 </div>
                 <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                    {agents.map(a => (
                       <div key={a.id} style={{ background: 'white', borderRadius: '24px', padding: '1.5rem', boxShadow: 'var(--shadow-sm)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                             <div style={{ width: 48, height: 48, borderRadius: '12px', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Mail size={24} />
                             </div>
                             <button onClick={() => handleDeleteAgent(a.id)} style={{ background: '#FEF2F2', border: 'none', borderRadius: '8px', padding: '6px', color: '#EF4444' }}>
                                <Trash2 size={16} />
                             </button>
                          </div>
                          <h4 style={{ fontWeight: 800, marginBottom: '0.2rem' }}>{a.name}</h4>
                          <p style={{ fontSize: '0.85rem', color: '#64748B', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Mail size={14} /> {a.email}</p>
                          <div style={{ marginTop: '1.2rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                             {a.categories.map(cat => (
                                <span key={cat} style={{ fontSize: '0.7rem', fontWeight: 800, background: '#F1F5F9', color: '#64748B', padding: '4px 10px', borderRadius: '50px' }}>{cat}</span>
                             ))}
                          </div>
                       </div>
                    ))}
                 </div>
              </motion.div>
           ) : activeTab === 'orders' ? (
             <motion.div key="orders" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div style={{ background: 'white', borderRadius: '24px', padding: '1.5rem', boxShadow: 'var(--shadow-sm)', overflowX: 'auto' }}>
                   <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '800px' }}>
                      <thead style={{ background: '#F8FAFC' }}>
                         <tr style={{ textAlign: 'left' }}>
                            <th style={{ padding: '1.2rem', color: '#64748B', fontWeight: 800 }}>ID</th>
                            <th style={{ padding: '1.2rem', color: '#64748B', fontWeight: 800 }}>USER</th>
                            <th style={{ padding: '1.2rem', color: '#64748B', fontWeight: 800 }}>SERVICE</th>
                            <th style={{ padding: '1.2rem', color: '#64748B', fontWeight: 800 }}>ASSIGNED AGENT</th>
                            <th style={{ padding: '1.2rem', color: '#64748B', fontWeight: 800 }}>STATUS</th>
                            <th style={{ padding: '1.2rem', color: '#64748B', fontWeight: 800 }}>ACTION</th>
                         </tr>
                      </thead>
                      <tbody>
                         {orders.map(o => (
                           <tr key={o.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                              <td style={{ padding: '1.2rem', fontWeight: 800 }}>#{o.id}</td>
                              <td style={{ padding: '1.2rem', fontWeight: 600 }}>{o.user_email}</td>
                              <td style={{ padding: '1.2rem', fontWeight: 700 }}>{o.service_title}</td>
                              <td style={{ padding: '1.2rem' }}>
                                 {o.assigned_agent ? (
                                    <div>
                                       <p style={{ margin: 0, fontWeight: 800, fontSize: '0.9rem' }}>{o.assigned_agent}</p>
                                       <p style={{ margin: 0, fontSize: '0.75rem', color: '#64748B' }}>{o.assigned_agent_email}</p>
                                    </div>
                                 ) : (
                                    <span style={{ color: '#94A3B8', fontSize: '0.8rem', fontStyle: 'italic' }}>Pending Acceptance</span>
                                 )}
                              </td>
                              <td style={{ padding: '1.2rem' }}>
                                 <span className={`status-badge status-${o.status}`}>{o.status}</span>
                              </td>
                              <td style={{ padding: '1.2rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                 <select value={o.status} onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)} style={{ padding: '0.6rem', borderRadius: '10px', fontWeight: 800 }}>
                                    <option value="WAITING">Waiting</option>
                                    <option value="ACCEPTED">Accepted</option>
                                    <option value="COMPLETED">Completed</option>
                                 </select>
                                 <button onClick={() => handleDeleteBooking(o.id)} style={{ background: '#FEF2F2', border: 'none', borderRadius: '10px', padding: '0.6rem', color: '#EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Trash2 size={16} />
                                 </button>
                              </td>
                           </tr>
                         ))}
                      </tbody>
                   </table>
                </div>
             </motion.div>
           ) : activeTab === 'services' ? (
             <motion.div key="services" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '2rem' }}>
                   <motion.button className="btn btn-primary" onClick={() => { setIsAddingService(true); setEditService({ title: '', category_id: categories[0]?.id, price: 0, description: '', image_url: '', is_featured: false }); }}>
                     <Plus size={20} /> Create New Service
                   </motion.button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.5rem' }}>
                   {services.map(s => (
                      <div key={s.id} style={{ background: 'white', borderRadius: '24px', padding: '1.25rem', boxShadow: 'var(--shadow-sm)', display: 'flex', alignItems: 'center', gap: '1.25rem', transition: '0.3s' }}>
                         <img src={s.image_url} alt="" style={{ width: 90, height: 90, borderRadius: '16px', objectFit: 'cover', flexShrink: 0 }} />
                         <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                            <span style={{ fontSize: '0.7rem', fontWeight: 900, color: 'var(--primary)', letterSpacing: '0.02em', textTransform: 'uppercase' }}>{s.category_name}</span>
                            <h4 style={{ fontWeight: 850, margin: '0.2rem 0', fontSize: '1.05rem', color: 'var(--dark)' }}>{s.title}</h4>
                            <p style={{ fontWeight: 900, fontSize: '1.1rem', color: 'var(--dark)' }}>₹{s.price}</p>
                         </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                           <button onClick={() => setEditService(s)} style={{ background: '#F8FAFC', padding: 10, borderRadius: 12, border: 'none', transition: '0.2s' }} className="hover-scale"><Edit2 size={16} /></button>
                           <button onClick={() => handleDeleteService(s.id)} style={{ background: '#FEF2F2', padding: 10, borderRadius: 12, border: 'none', color: '#EF4444', transition: '0.2s' }} className="hover-scale"><Trash2 size={16} /></button>
                        </div>
                     </div>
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
