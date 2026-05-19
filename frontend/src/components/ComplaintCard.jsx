import { useNavigate } from 'react-router-dom';
import { FiMapPin, FiClock, FiTag, FiEye, FiTrash2 } from 'react-icons/fi';

/**
 * ComplaintCard — compact card view for a single complaint.
 */
const ComplaintCard = ({ complaint, onDelete }) => {
  const navigate = useNavigate();

  const statusClass = {
    Pending: 'badge-pending',
    'In Progress': 'badge-inprogress',
    Resolved: 'badge-resolved',
    Rejected: 'badge-rejected'
  }[complaint.status] || 'badge-pending';

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric'
    });

  return (
    <div className="card animate-in" style={{ cursor: 'default' }}>
      {/* Header row */}
      <div className="flex items-center justify-between" style={{ marginBottom: '0.75rem' }}>
        <span className={`badge ${statusClass}`}>{complaint.status}</span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <FiClock style={{ verticalAlign: 'middle', marginRight: 4 }} />
          {formatDate(complaint.createdAt)}
        </span>
      </div>

      {/* Title */}
      <h3 style={{ fontSize: '1rem', marginBottom: '0.4rem', lineHeight: 1.4 }}>
        {complaint.title}
      </h3>
      <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', marginBottom: '1rem',
        overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
        {complaint.description}
      </p>

      {/* Meta */}
      <div className="flex gap-2" style={{ flexWrap: 'wrap', marginBottom: '1rem' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4,
          fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
          <FiTag /> {complaint.category}
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4,
          fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
          <FiMapPin /> {complaint.location}
        </span>
      </div>

      {/* AI badge */}
      {complaint.aiAnalysis?.priority && (
        <div className="flex gap-1" style={{ marginBottom: '1rem' }}>
          <span className={`badge badge-${complaint.aiAnalysis.priority.toLowerCase()}`}>
            🤖 {complaint.aiAnalysis.priority}
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>
            · {complaint.aiAnalysis.department}
          </span>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-1">
        <button className="btn btn-secondary btn-sm"
          onClick={() => navigate(`/complaints/${complaint._id}`)}>
          <FiEye /> View
        </button>
        {onDelete && (
          <button className="btn btn-danger btn-sm" onClick={() => onDelete(complaint._id)}>
            <FiTrash2 /> Delete
          </button>
        )}
      </div>
    </div>
  );
};

export default ComplaintCard;
