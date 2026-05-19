import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import {
  FiUser, FiMail, FiFileText, FiAlignLeft,
  FiTag, FiMapPin, FiSend, FiCpu
} from 'react-icons/fi';

const CATEGORIES = [
  'Water Supply', 'Electricity', 'Roads & Infrastructure',
  'Sanitation & Garbage', 'Public Safety', 'Health Services',
  'Education', 'Transportation', 'Noise Pollution', 'Other'
];

/**
 * ComplaintForm — Full complaint registration form.
 * Matches exam spec: name, email, title, description, category, location.
 * Optional: run AI analysis immediately after submission.
 */
const ComplaintForm = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', email: '', title: '', description: '',
    category: '', location: ''
  });
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name.trim())        e.name = 'Name is required.';
    if (!form.email.trim())       e.email = 'Email is required.';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Invalid email format.';
    if (!form.title.trim())       e.title = 'Title is required.';
    if (!form.description.trim()) e.description = 'Description is required.';
    if (form.description.length < 10) e.description = 'Description must be at least 10 characters.';
    if (!form.category)           e.category = 'Category is required.';
    if (!form.location.trim())    e.location = 'Location is required.';
    return e;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleSubmit = async (e, withAI = false) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      const { data } = await api.post('/api/complaints', form);
      const complaintId = data.data._id;
      toast.success('Complaint submitted successfully!');

      if (withAI) {
        setAnalyzing(true);
        try {
          await api.post('/api/ai/analyze', { complaintId });
          toast.success('AI analysis complete!');
        } catch {
          toast.error('AI analysis failed, but complaint was saved.');
        } finally {
          setAnalyzing(false);
        }
      }

      navigate(`/complaints/${complaintId}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="container" style={{ maxWidth: 780 }}>
        <div className="page-header">
          <div>
            <h2>Submit a <span className="gradient-text">Complaint</span></h2>
            <p>Fill in the details below. Our AI will analyze and route your complaint automatically.</p>
          </div>
        </div>

        <div className="card animate-in">
          <form onSubmit={(e) => handleSubmit(e, false)}>
            <div className="form-grid">
              {/* Name */}
              <div className="form-group">
                <label className="form-label">
                  <FiUser style={{ marginRight: 6, verticalAlign: 'middle' }} />Full Name *
                </label>
                <input
                  id="cf-name"
                  name="name"
                  type="text"
                  className="form-input"
                  placeholder="Rahul Kumar"
                  value={form.name}
                  onChange={handleChange}
                />
                {errors.name && <p className="form-error">{errors.name}</p>}
              </div>

              {/* Email */}
              <div className="form-group">
                <label className="form-label">
                  <FiMail style={{ marginRight: 6, verticalAlign: 'middle' }} />Email Address *
                </label>
                <input
                  id="cf-email"
                  name="email"
                  type="email"
                  className="form-input"
                  placeholder="rahul@gmail.com"
                  value={form.email}
                  onChange={handleChange}
                />
                {errors.email && <p className="form-error">{errors.email}</p>}
              </div>
            </div>

            {/* Title */}
            <div className="form-group" style={{ marginTop: '1.25rem' }}>
              <label className="form-label">
                <FiFileText style={{ marginRight: 6, verticalAlign: 'middle' }} />Complaint Title *
              </label>
              <input
                id="cf-title"
                name="title"
                type="text"
                className="form-input"
                placeholder="e.g. Water Leakage Issue near Market Area"
                value={form.title}
                onChange={handleChange}
              />
              {errors.title && <p className="form-error">{errors.title}</p>}
            </div>

            {/* Description */}
            <div className="form-group" style={{ marginTop: '1.25rem' }}>
              <label className="form-label">
                <FiAlignLeft style={{ marginRight: 6, verticalAlign: 'middle' }} />Complaint Description *
              </label>
              <textarea
                id="cf-description"
                name="description"
                className="form-textarea"
                placeholder="Describe the issue in detail (at least 10 characters)…"
                rows={5}
                value={form.description}
                onChange={handleChange}
              />
              {errors.description && <p className="form-error">{errors.description}</p>}
            </div>

            <div className="form-grid" style={{ marginTop: '1.25rem' }}>
              {/* Category */}
              <div className="form-group">
                <label className="form-label">
                  <FiTag style={{ marginRight: 6, verticalAlign: 'middle' }} />Category *
                </label>
                <select
                  id="cf-category"
                  name="category"
                  className="form-select"
                  value={form.category}
                  onChange={handleChange}
                >
                  <option value="">-- Select Category --</option>
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                {errors.category && <p className="form-error">{errors.category}</p>}
              </div>

              {/* Location */}
              <div className="form-group">
                <label className="form-label">
                  <FiMapPin style={{ marginRight: 6, verticalAlign: 'middle' }} />Location *
                </label>
                <input
                  id="cf-location"
                  name="location"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Ghaziabad, Sector 5"
                  value={form.location}
                  onChange={handleChange}
                />
                {errors.location && <p className="form-error">{errors.location}</p>}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2" style={{ marginTop: '2rem', flexWrap: 'wrap' }}>
              <button
                id="cf-submit"
                type="submit"
                className="btn btn-primary btn-lg"
                disabled={loading || analyzing}
              >
                {loading ? <span className="spinner" /> : <FiSend />}
                {loading ? 'Submitting…' : 'Submit Complaint'}
              </button>

              <button
                id="cf-submit-ai"
                type="button"
                className="btn btn-secondary btn-lg"
                disabled={loading || analyzing}
                onClick={(e) => handleSubmit(e, true)}
              >
                {analyzing ? <span className="spinner" /> : <FiCpu />}
                {analyzing ? 'Analyzing…' : 'Submit & Analyze with AI'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ComplaintForm;
