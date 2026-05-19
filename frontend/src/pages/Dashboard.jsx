import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { FiFileText, FiClock, FiCheckCircle, FiAlertCircle, FiXCircle, FiPlusCircle, FiList } from 'react-icons/fi';

/**
 * Dashboard — shows complaint stats and quick actions.
 */
const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await api.get('/api/complaints');
        const complaints = data.data;

        const s = {
          total: complaints.length,
          pending: complaints.filter(c => c.status === 'Pending').length,
          inProgress: complaints.filter(c => c.status === 'In Progress').length,
          resolved: complaints.filter(c => c.status === 'Resolved').length,
          rejected: complaints.filter(c => c.status === 'Rejected').length
        };

        setStats(s);
        setRecent(complaints.slice(0, 5));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const statusBadge = (status) => {
    const map = {
      Pending: 'badge-pending',
      'In Progress': 'badge-inprogress',
      Resolved: 'badge-resolved',
      Rejected: 'badge-rejected'
    };
    return map[status] || 'badge-pending';
  };

  return (
    <div className="page-wrapper">
      <div className="container">
        {/* Greeting */}
        <div className="page-header">
          <div>
            <h2>Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0]}</span> 👋</h2>
            <p>Here's an overview of all registered complaints.</p>
          </div>
          <div className="flex gap-1">
            <Link to="/submit" className="btn btn-primary">
              <FiPlusCircle /> New Complaint
            </Link>
            <Link to="/complaints" className="btn btn-secondary">
              <FiList /> View All
            </Link>
          </div>
        </div>

        {/* Stats */}
        {loading ? (
          <div className="loading-screen"><div className="spinner spinner-lg" /><p>Loading data…</p></div>
        ) : (
          <>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon purple"><FiFileText /></div>
                <div>
                  <div className="stat-value">{stats.total}</div>
                  <div className="stat-label">Total Complaints</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon yellow"><FiClock /></div>
                <div>
                  <div className="stat-value">{stats.pending}</div>
                  <div className="stat-label">Pending</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon cyan"><FiAlertCircle /></div>
                <div>
                  <div className="stat-value">{stats.inProgress}</div>
                  <div className="stat-label">In Progress</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon green"><FiCheckCircle /></div>
                <div>
                  <div className="stat-value">{stats.resolved}</div>
                  <div className="stat-label">Resolved</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon red"><FiXCircle /></div>
                <div>
                  <div className="stat-value">{stats.rejected}</div>
                  <div className="stat-label">Rejected</div>
                </div>
              </div>
            </div>

            {/* Recent complaints */}
            <div className="card animate-in">
              <div className="flex items-center justify-between" style={{ marginBottom: '1.25rem' }}>
                <h3 style={{ fontSize: '1rem' }}>Recent Complaints</h3>
                <Link to="/complaints" className="btn btn-secondary btn-sm">View All</Link>
              </div>

              {recent.length === 0 ? (
                <div className="empty-state">
                  <div className="icon">📂</div>
                  <h3>No complaints yet</h3>
                  <p>Be the first to submit a complaint.</p>
                </div>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Category</th>
                        <th>Location</th>
                        <th>Status</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recent.map(c => (
                        <tr key={c._id}>
                          <td className="td-title">
                            <Link to={`/complaints/${c._id}`} style={{ color: 'var(--accent-2)' }}>
                              {c.title}
                            </Link>
                            <small>{c.name}</small>
                          </td>
                          <td>{c.category}</td>
                          <td>{c.location}</td>
                          <td><span className={`badge ${statusBadge(c.status)}`}>{c.status}</span></td>
                          <td style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                            {new Date(c.createdAt).toLocaleDateString('en-IN')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
