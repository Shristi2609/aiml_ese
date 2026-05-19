import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import {
  FiArrowLeft, FiEdit2, FiCpu, FiTrash2,
  FiMapPin, FiTag, FiUser, FiMail, FiCalendar
} from 'react-icons/fi';

const STATUSES = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

/**
 * ComplaintDetail — view single complaint + update status + AI analysis panel.
 */
const ComplaintDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get(`/api/complaints/${id}`);
        setComplaint(data.data);
        setSelectedStatus(data.data.status);
      } catch {
        toast.error('Complaint not found.');
        navigate('/complaints');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id, navigate]);

  const handleStatusUpdate = async () => {
    setUpdating(true);
    try {
      const { data } = await api.put(`/api/complaints/${id}`, { status: selectedStatus });
      setComplaint(data.data);
      toast.success('Status updated!');
    } catch {
      toast.error('Update failed.');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this complaint permanently?')) return;
    try {
      await api.delete(`/api/complaints/${id}`);
      toast.success('Complaint deleted.');
      navigate('/complaints');
    } catch {
      toast.error('Delete failed.');
    }
  };

  const handleAIAnalyze = async () => {
    setAnalyzing(true);
    try {
      const { data } = await api.post('/api/ai/analyze', { complaintId: id });
      setComplaint(prev => ({ ...prev, aiAnalysis: data.data }));
      toast.success('AI analysis complete!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'AI analysis failed.');
    } finally {
      setAnalyzing(false);
    }
  };

  const statusClass = (s) => ({
    Pending: 'badge-pending',
    'In Progress': 'badge-inprogress',
    Resolved: 'badge-resolved',
    Rejected: 'badge-rejected'
  })[s] || 'badge-pending';

  if (loading) return (
    <div className="page-wrapper">
      <div className="loading-screen"><div className="spinner spinner-lg" /><p>Loading complaint…</p></div>
    </div>
  );

  if (!complaint) return null;

  const hasAI = complaint.aiAnalysis?.priority;

  return (
    <div className="page-wrapper">
      <div className="container" style={{ maxWidth: 820 }}>
        {/* Breadcrumb */}
        <div style={{ marginBottom: '1.5rem' }}>
          <Link to="/complaints" className="btn btn-secondary btn-sm">
            <FiArrowLeft /> Back to Complaints
          </Link>
        </div>

        {/* Header */}
        <div className="card animate-in" style={{ marginBottom: '1.25rem' }}>
          <div className="flex items-center justify-between" style={{ marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <span className={`badge ${statusClass(complaint.status)}`} style={{ fontSize: '0.8rem' }}>
              {complaint.status}
            </span>
            <div className="flex gap-1">
              <button className="btn btn-danger btn-sm" onClick={handleDelete}>
                <FiTrash2 /> Delete
              </button>
            </div>
          </div>

          <h2 style={{ fontSize: '1.4rem', marginBottom: '0.75rem' }}>{complaint.title}</h2>

          <div className="detail-grid">
            <div className="detail-item">
              <div className="d-label"><FiUser style={{ marginRight: 4 }} />Complainant</div>
              <div className="d-value">{complaint.name}</div>
            </div>
            <div className="detail-item">
              <div className="d-label"><FiMail style={{ marginRight: 4 }} />Email</div>
              <div className="d-value">{complaint.email}</div>
            </div>
            <div className="detail-item">
              <div className="d-label"><FiTag style={{ marginRight: 4 }} />Category</div>
              <div className="d-value">{complaint.category}</div>
            </div>
            <div className="detail-item">
              <div className="d-label"><FiMapPin style={{ marginRight: 4 }} />Location</div>
              <div className="d-value">{complaint.location}</div>
            </div>
            <div className="detail-item">
              <div className="d-label"><FiCalendar style={{ marginRight: 4 }} />Submitted On</div>
              <div className="d-value">{new Date(complaint.createdAt).toLocaleString('en-IN')}</div>
            </div>
          </div>

          <div style={{ marginTop: '1.25rem' }}>
            <div className="d-label" style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
              Description
            </div>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: '0.9rem' }}>
              {complaint.description}
            </p>
          </div>
        </div>

        {/* Status Update */}
        <div className="card animate-in" style={{ marginBottom: '1.25rem' }}>
          <h3 style={{ fontSize: '0.95rem', marginBottom: '1rem' }}>
            <FiEdit2 style={{ marginRight: 6, verticalAlign: 'middle' }} />
            Update Complaint Status
          </h3>
          <div className="flex gap-2" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
            <select
              id="detail-status"
              className="form-select"
              style={{ minWidth: 200 }}
              value={selectedStatus}
              onChange={e => setSelectedStatus(e.target.value)}
            >
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
            <button
              id="detail-update-btn"
              className="btn btn-primary"
              onClick={handleStatusUpdate}
              disabled={updating || selectedStatus === complaint.status}
            >
              {updating ? <span className="spinner" /> : <FiEdit2 />}
              {updating ? 'Updating…' : 'Update Status'}
            </button>
          </div>
        </div>

        {/* AI Analysis */}
        <div className="ai-panel animate-in">
          <div className="ai-panel-header">
            <span className="ai-badge">🤖 AI Analysis</span>
            <h3 style={{ fontSize: '0.95rem' }}>AI-Powered Complaint Insights</h3>
            {!hasAI && (
              <button
                id="detail-analyze-btn"
                className="btn btn-primary btn-sm"
                style={{ marginLeft: 'auto' }}
                onClick={handleAIAnalyze}
                disabled={analyzing}
              >
                {analyzing ? <span className="spinner" /> : <FiCpu />}
                {analyzing ? 'Analyzing…' : 'Run AI Analysis'}
              </button>
            )}
          </div>

          {!hasAI && !analyzing ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              Click "Run AI Analysis" to get priority detection, department recommendation, summary, and auto-response.
            </p>
          ) : analyzing ? (
            <div className="loading-screen" style={{ minHeight: 120 }}>
              <div className="spinner spinner-lg" />
              <p>AI is analyzing the complaint…</p>
            </div>
          ) : (
            <>
              <div className="ai-result-grid">
                <div className="ai-result-item">
                  <div className="label">Priority</div>
                  <div className="value">
                    <span className={`badge badge-${complaint.aiAnalysis.priority.toLowerCase()}`} style={{ fontSize: '0.82rem' }}>
                      {complaint.aiAnalysis.priority}
                    </span>
                  </div>
                </div>
                <div className="ai-result-item">
                  <div className="label">Responsible Department</div>
                  <div className="value">{complaint.aiAnalysis.department}</div>
                </div>
                {complaint.aiAnalysis.analyzedAt && (
                  <div className="ai-result-item">
                    <div className="label">Analyzed At</div>
                    <div className="value" style={{ fontSize: '0.83rem' }}>
                      {new Date(complaint.aiAnalysis.analyzedAt).toLocaleString('en-IN')}
                    </div>
                  </div>
                )}
              </div>

              <div className="ai-summary-box">
                <div className="ai-label">📝 AI Summary</div>
                {complaint.aiAnalysis.summary}
              </div>

              <div className="ai-response-box">
                <div className="ai-label">💬 Auto-Generated Response to Complainant</div>
                {complaint.aiAnalysis.autoResponse}
              </div>

              <button
                className="btn btn-secondary btn-sm"
                style={{ marginTop: '1rem' }}
                onClick={handleAIAnalyze}
                disabled={analyzing}
              >
                <FiCpu /> Re-Analyze
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ComplaintDetail;
