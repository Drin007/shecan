import React from 'react';
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import './AdminDashboard.css';


const STATUS_COLORS = { new: '#c8506a', read: '#2d7a50', replied: '#1a6eb5', archived: '#8a7a7a' };
const STATUS_LABELS = { new: '● New', read: '✓ Read', replied: '↩ Replied', archived: '⌂ Archived' };

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [filters, setFilters] = useState({ status: 'all', search: '', page: 1 });
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notesInput, setNotesInput] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const fetchStats = useCallback(async () => {
    try {
      const res = await api.get('/admin/stats');
      setStats(res.data.data);
    } catch {}
  }, []);

  const fetchContacts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: filters.page, limit: 8 };
      if (filters.status !== 'all') params.status = filters.status;
      if (filters.search) params.search = filters.search;
      const res = await api.get('/admin/contacts', { params });
      setContacts(res.data.data);
      setPagination(res.data.pagination);
    } catch {}
    setLoading(false);
  }, [filters]);

  useEffect(() => { fetchStats(); }, [fetchStats]);
  useEffect(() => { fetchContacts(); }, [fetchContacts]);

  const handleStatusChange = async (id, status) => {
    try {
      await api.patch(`/admin/contacts/${id}/status`, { status });
      showToast('Status updated ✓');
      fetchContacts();
      if (selected?._id === id) setSelected(prev => ({ ...prev, status }));
    } catch { showToast('Failed to update status'); }
  };

  const handleSaveNotes = async () => {
    try {
      await api.patch(`/admin/contacts/${selected._id}/notes`, { notes: notesInput });
      showToast('Notes saved ✓');
      setSelected(prev => ({ ...prev, adminNotes: notesInput }));
    } catch { showToast('Failed to save notes'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this submission permanently?')) return;
    try {
      await api.delete(`/admin/contacts/${id}`);
      showToast('Deleted successfully');
      setSelected(null);
      fetchContacts();
      fetchStats();
    } catch { showToast('Failed to delete'); }
  };

  const openContact = (contact) => {
    setSelected(contact);
    setNotesInput(contact.adminNotes || '');
    if (contact.status === 'new') handleStatusChange(contact._id, 'read');
  };

  const handleLogout = () => { logout(); navigate('/admin/login'); };

  return (
    <div className="dashboard">

      {toastMsg && <div className="toast">{toastMsg}</div>}

      <aside className="sidebar">
        <div className="sidebar__brand">
          <span style={{ fontSize:'1.4rem', color:'var(--rose)' }}>✿</span>
          <span className="sidebar__name">She Can</span>
        </div>
        <nav className="sidebar__nav">
          <button className="sidebar__item sidebar__item--active">📋 Submissions</button>
          <a href="/" className="sidebar__item">🌐 View Site</a>
        </nav>
        <div className="sidebar__user">
          <div className="sidebar__avatar">{user?.name?.[0] || 'A'}</div>
          <div className="sidebar__user-info">
            <span className="sidebar__user-name">{user?.name}</span>
            <span className="sidebar__user-role">{user?.role}</span>
          </div>
          <button className="sidebar__logout" onClick={handleLogout} title="Logout">⏻</button>
        </div>
      </aside>

      <main className="dashboard__main">
        <header className="dashboard__header">
          <div>
            <h1 className="dashboard__title">Contact Submissions</h1>
            <p className="dashboard__subtitle">Manage incoming messages</p>
          </div>
        </header>

        {stats && (
          <div className="stats-row">
            {[
              { label: 'Total', value: stats.total, icon: '📨', color: '#6b5b5b' },
              { label: 'New', value: stats.new, icon: '🔴', color: '#c8506a' },
              { label: 'This Week', value: stats.recentWeek, icon: '📅', color: '#1a6eb5' },
              { label: 'Replied', value: stats.replied, icon: '✅', color: '#2d7a50' },
            ].map(s => (
              <div key={s.label} className="stat-pill">
                <span className="stat-pill__icon">{s.icon}</span>
                <div>
                  <span className="stat-pill__value" style={{ color: s.color }}>{s.value}</span>
                  <span className="stat-pill__label">{s.label}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="filters">
          <input
            className="filters__search"
            placeholder="🔍  Search name, email, message..."
            value={filters.search}
            onChange={e => setFilters(p => ({ ...p, search: e.target.value, page: 1 }))}
          />
          <div className="filters__status">
            {['all','new','read','replied','archived'].map(s => (
              <button key={s}
                className={`filter-btn ${filters.status === s ? 'filter-btn--active' : ''}`}
                onClick={() => setFilters(p => ({ ...p, status: s, page: 1 }))}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="content-area">

          <div className={`contact-list ${selected ? 'contact-list--narrow' : ''}`}>
            {loading ? (
              <div className="loading-state">Loading submissions...</div>
            ) : contacts.length === 0 ? (
              <div className="empty-state">
                <span style={{ fontSize:'2.5rem' }}>📭</span>
                <p>No submissions found</p>
              </div>
            ) : (
              contacts.map(c => (
                <div key={c._id}
                  className={`contact-row ${selected?._id === c._id ? 'contact-row--active' : ''}`}
                  onClick={() => openContact(c)}
                >
                  <div className="contact-row__avatar">{c.name[0].toUpperCase()}</div>
                  <div className="contact-row__body">
                    <div className="contact-row__top">
                      <span className="contact-row__name">{c.name}</span>
                      <span className="contact-row__date">{new Date(c.createdAt).toLocaleDateString()}</span>
                    </div>
                    <span className="contact-row__email">{c.email}</span>
                    <p className="contact-row__preview">{c.message.substring(0, 80)}…</p>
                  </div>
                  <span className="contact-row__badge" style={{ background: STATUS_COLORS[c.status] + '22', color: STATUS_COLORS[c.status] }}>
                    {c.status}
                  </span>
                </div>
              ))
            )}

            {pagination.pages > 1 && (
              <div className="pagination">
                <button disabled={filters.page === 1} onClick={() => setFilters(p => ({ ...p, page: p.page - 1 }))}>←</button>
                <span>{filters.page} / {pagination.pages}</span>
                <button disabled={filters.page === pagination.pages} onClick={() => setFilters(p => ({ ...p, page: p.page + 1 }))}>→</button>
              </div>
            )}
          </div>

          {selected && (
            <div className="detail-panel">
              <div className="detail-panel__header">
                <h2 className="detail-panel__name">{selected.name}</h2>
                <button className="detail-panel__close" onClick={() => setSelected(null)}>✕</button>
              </div>
              <div className="detail-panel__meta">
                <span>📧 {selected.email}</span>
                <span>🕐 {new Date(selected.createdAt).toLocaleString()}</span>
                {selected.ipAddress && <span>🌐 {selected.ipAddress}</span>}
              </div>
              <div className="detail-panel__message">{selected.message}</div>

              <div className="detail-panel__section">
                <label className="detail-panel__section-label">Update Status</label>
                <div className="status-buttons">
                  {['new','read','replied','archived'].map(s => (
                    <button key={s}
                      className={`status-btn ${selected.status === s ? 'status-btn--active' : ''}`}
                      style={selected.status === s ? { background: STATUS_COLORS[s], color: '#fff' } : {}}
                      onClick={() => handleStatusChange(selected._id, s)}
                    >{STATUS_LABELS[s]}</button>
                  ))}
                </div>
              </div>

              <div className="detail-panel__section">
                <label className="detail-panel__section-label">Admin Notes</label>
                <textarea
                  className="detail-panel__notes"
                  rows={3}
                  placeholder="Add internal notes here..."
                  value={notesInput}
                  onChange={e => setNotesInput(e.target.value)}
                />
                <button className="btn btn--primary" style={{ padding:'.5rem 1.2rem', fontSize:'.85rem' }} onClick={handleSaveNotes}>
                  Save Notes
                </button>
              </div>

              <button className="detail-panel__delete" onClick={() => handleDelete(selected._id)}>
                🗑 Delete Submission
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
