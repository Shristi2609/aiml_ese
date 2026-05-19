import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { FiSearch, FiFilter, FiPlusCircle, FiEye, FiTrash2, FiRefreshCw } from 'react-icons/fi';

const CATEGORIES = [
  'All', 'Water Supply', 'Electricity', 'Roads & Infrastructure',
  'Sanitation & Garbage', 'Public Safety', 'Health Services',
  'Education', 'Transportation', 'Noise Pollution', 'Other'
];

const STATUSES = ['All', 'Pending', 'In Progress', 'Resolved', 'Rejected'];

/**
 * ComplaintList — full table view with filter by category, search by location.
 */
const ComplaintList = () => {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');
  const [locationSearch, setLocationSearch] = useState('');
  const [searchMode, setSearchMode] = useState(false); // true = location search results

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    setSearchMode(false);
    try {
      const params = {};
      if (category !== 'All') params.category = category;
      if (status !== 'All') params.status = status;
      const { data } = await api.get('/api/complaints', { params });
      setComplaints(data.data);
    } catch (err) {
      toast.error('Failed to load complaints.');
    } finally {
      setLoading(false);
    }
  }, [category, status]);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  const handleLocationSearch = async (e) => {
    e.preventDefault();
    if (!locationSearch.trim()) { fetchComplaints(); return; }
    setLoading(true);
    setSearchMode(true);
    try {
      const { data } = await api.get(`/api/complaints/search?location=${encodeURIComponent(locationSearch)}`);
      setComplaints(data.data);
    } catch {
      toast.error('Search failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this complaint?')) return;
    try {
      await api.delete(`/api/complaints/${id}`);
      toast.success('Complaint deleted.');
      setComplaints(prev => prev.filter(c => c._id !== id));
    } catch {
      toast.error('Delete failed.');
    }
  };

  const statusClass = (s) => ({
    Pending: 'badge-pending',
    'In Progress': 'badge-inprogress',
    Resolved: 'badge-resolved',
    Rejected: 'badge-rejected'
  })[s] || 'badge-pending';

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="page-header">
          <div>
            <h2><span className="gradient-text">All Complaints</span></h2>
            <p>
              {searchMode
                ? `Showing location search results for "${locationSearch}"`
                : `${complaints.length} complaint${complaints.length !== 1 ? 's' : ''} found`}
            </p>
          </div>
          <Link to="/submit" className="btn btn-primary">
            <FiPlusCircle /> New Complaint
          </Link>
        </div>

        {/* Filter Bar */}
        <div className="filter-bar">
          {/* Location search */}
          <form onSubmit={handleLocationSearch} className="flex gap-1" style={{ flex: 1, minWidth: 260 }}>
            <div className="search-input-wrap" style={{ flex: 1 }}>
              <FiSearch className="search-icon" />
              <input
                id="cl-search"
                type="text"
                className="form-input"
                placeholder="Search by location…"
                value={locationSearch}
                onChange={e => setLocationSearch(e.target.value)}
              />
            </div>
            <button type="submit" id="cl-search-btn" className="btn btn-secondary">Search</button>
            {searchMode && (
              <button type="button" className="btn btn-secondary" onClick={() => { setLocationSearch(''); fetchComplaints(); }}>
                <FiRefreshCw />
              </button>
            )}
          </form>

          {/* Category filter */}
          <div className="flex items-center gap-1">
            <FiFilter style={{ color: 'var(--text-muted)' }} />
            <select
              id="cl-category"
              className="form-select"
              style={{ minWidth: 180 }}
              value={category}
              onChange={e => setCategory(e.target.value)}
            >
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>

          {/* Status filter */}
          <select
            id="cl-status"
            className="form-select"
            style={{ minWidth: 150 }}
            value={status}
            onChange={e => setStatus(e.target.value)}
          >
            {STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>

        {/* Table */}
        <div className="card" style={{ padding: 0 }}>
          {loading ? (
            <div className="loading-screen"><div className="spinner spinner-lg" /><p>Loading…</p></div>
          ) : complaints.length === 0 ? (
            <div className="empty-state">
              <div className="icon">🔍</div>
              <h3>No complaints found</h3>
              <p>Try adjusting your filters or search terms.</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Complaint Title</th>
                    <th>Category</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>AI Priority</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {complaints.map((c, i) => (
                    <tr key={c._id}>
                      <td style={{ color: 'var(--text-muted)', fontFamily: 'monospace' }}>{i + 1}</td>
                      <td className="td-title">
                        {c.title}
                        <small>{c.name} · {c.email}</small>
                      </td>
                      <td>{c.category}</td>
                      <td>{c.location}</td>
                      <td><span className={`badge ${statusClass(c.status)}`}>{c.status}</span></td>
                      <td>
                        {c.aiAnalysis?.priority ? (
                          <span className={`badge badge-${c.aiAnalysis.priority.toLowerCase()}`}>
                            {c.aiAnalysis.priority}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>—</span>
                        )}
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                        {new Date(c.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td>
                        <div className="flex gap-1">
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => navigate(`/complaints/${c._id}`)}
                            title="View"
                          >
                            <FiEye />
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(c._id)}
                            title="Delete"
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ComplaintList;
