import { useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { FiCpu, FiSend } from 'react-icons/fi';

const CATEGORIES = [
  'Water Supply', 'Electricity', 'Roads & Infrastructure',
  'Sanitation & Garbage', 'Public Safety', 'Health Services',
  'Education', 'Transportation', 'Noise Pollution', 'Other'
];

/**
 * AIAnalysis — standalone AI analyzer page.
 * Lets users test AI with any complaint text without saving it.
 */
const AIAnalysis = () => {
  const [form, setForm] = useState({ title: '', description: '', category: '' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description) {
      toast.error('Please provide a title and description.');
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const { data } = await api.post('/api/ai/analyze', {
        title: form.title,
        description: form.description,
        category: form.category || 'Other'
      });
      setResult(data.data);
      toast.success('AI analysis complete!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'AI analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  const priorityColor = (p) => ({
    Critical: '#ef4444', High: '#f59e0b', Medium: '#60a5fa', Low: '#10b981'
  })[p] || '#8b9cbf';

  return (
    <div className="page-wrapper">
      <div className="container" style={{ maxWidth: 800 }}>
        <div className="page-header">
          <div>
            <h2><span className="gradient-text">AI Complaint Analyzer</span></h2>
            <p>Enter complaint details to get instant AI-powered insights — priority, department, summary, and auto-response.</p>
          </div>
        </div>

        {/* Input form */}
        <div className="card animate-in" style={{ marginBottom: '1.5rem' }}>
          <form onSubmit={handleAnalyze}>
            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <label className="form-label">Complaint Title</label>
              <input
                id="ai-title"
                name="title"
                type="text"
                className="form-input"
                placeholder="e.g. Water Leakage Issue"
                value={form.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <label className="form-label">Category</label>
              <select
                id="ai-category"
                name="category"
                className="form-select"
                value={form.category}
                onChange={handleChange}
              >
                <option value="">-- Select Category (optional) --</option>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label className="form-label">Complaint Description</label>
              <textarea
                id="ai-description"
                name="description"
                className="form-textarea"
                placeholder="Describe the complaint in detail…"
                rows={6}
                value={form.description}
                onChange={handleChange}
                required
              />
            </div>

            <button
              id="ai-analyze-btn"
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={loading}
            >
              {loading ? <span className="spinner" /> : <FiCpu />}
              {loading ? 'Analyzing with AI…' : 'Analyze Complaint'}
            </button>
          </form>
        </div>

        {/* Loading */}
        {loading && (
          <div className="loading-screen" style={{ minHeight: 200 }}>
            <div className="spinner spinner-lg" />
            <p style={{ marginTop: '1rem' }}>🤖 AI is analyzing your complaint…</p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>This may take a few seconds.</p>
          </div>
        )}

        {/* Results */}
        {result && !loading && (
          <div className="ai-panel animate-in">
            <div className="ai-panel-header">
              <span className="ai-badge">🤖 AI Result</span>
              <h3 style={{ fontSize: '0.95rem' }}>Analysis Complete</h3>
            </div>

            <div className="ai-result-grid">
              {/* Priority */}
              <div className="ai-result-item" style={{ borderColor: priorityColor(result.priority) + '44' }}>
                <div className="label">Priority Level</div>
                <div className="value" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    style={{
                      display: 'inline-block', width: 10, height: 10, borderRadius: '50%',
                      background: priorityColor(result.priority)
                    }}
                  />
                  <span style={{ color: priorityColor(result.priority), fontWeight: 700 }}>
                    {result.priority}
                  </span>
                </div>
              </div>

              {/* Department */}
              <div className="ai-result-item">
                <div className="label">Responsible Department</div>
                <div className="value">🏛️ {result.department}</div>
              </div>
            </div>

            {/* Summary */}
            <div className="ai-summary-box">
              <div className="ai-label">📝 Complaint Summary</div>
              {result.summary}
            </div>

            {/* Auto response */}
            <div className="ai-response-box" style={{ marginTop: '0.75rem' }}>
              <div className="ai-label">💬 Auto-Generated Response</div>
              {result.autoResponse}
            </div>

            {/* Re-analyze */}
            <button
              className="btn btn-secondary btn-sm"
              style={{ marginTop: '1rem' }}
              onClick={() => { setResult(null); }}
            >
              <FiSend /> Analyze Another
            </button>
          </div>
        )}

        {/* Examples */}
        {!result && !loading && (
          <div className="card" style={{ marginTop: '1.5rem' }}>
            <h3 style={{ fontSize: '0.95rem', marginBottom: '1rem' }}>💡 Try these examples</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {[
                { title: 'Water pipeline burst near Sector 12 market', category: 'Water Supply', description: 'A major water pipeline has burst near the Sector 12 market in Ghaziabad. Water is flooding the road and nearby shops. The situation has been ongoing for 3 hours and residents are unable to access clean water.' },
                { title: 'Electricity outage for 2 days', category: 'Electricity', description: 'Our entire colony has been without electricity for the past 48 hours due to a transformer failure. Hospital equipment, elderly patients, and food storage are severely affected. This is a life-threatening emergency.' },
                { title: 'Garbage not collected for a week', category: 'Sanitation & Garbage', description: 'The garbage truck has not visited our street for the past 7 days. Waste is piling up on the street creating unhygienic conditions and foul smell.' }
              ].map((ex, i) => (
                <button
                  key={i}
                  className="btn btn-secondary"
                  style={{ justifyContent: 'flex-start', textAlign: 'left' }}
                  onClick={() => setForm({ title: ex.title, category: ex.category, description: ex.description })}
                >
                  <span style={{ marginRight: 8 }}>→</span>
                  <span style={{ fontSize: '0.85rem' }}>{ex.title}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIAnalysis;
