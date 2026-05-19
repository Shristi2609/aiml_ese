import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FiShield, FiList, FiPlusCircle, FiLogOut, FiHome, FiCpu
} from 'react-icons/fi';

/**
 * Navbar — sticky top navigation with auth state.
 */
const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {/* Brand */}
        <NavLink to="/" className="navbar-brand">
          <div className="brand-icon">🛡️</div>
          <span className="gradient-text">CivicAI</span>
        </NavLink>

        {/* Links */}
        {isAuthenticated && (
          <ul className="navbar-links">
            <li><NavLink to="/dashboard"><FiHome /> Dashboard</NavLink></li>
            <li><NavLink to="/complaints"><FiList /> Complaints</NavLink></li>
            <li><NavLink to="/submit"><FiPlusCircle /> Submit</NavLink></li>
            <li><NavLink to="/ai-analysis"><FiCpu /> AI Analysis</NavLink></li>
          </ul>
        )}

        {/* Right: user info + logout */}
        <div className="navbar-right">
          {isAuthenticated ? (
            <>
              <div className="user-chip">
                <div className="user-avatar">{initials}</div>
                <span>{user?.name?.split(' ')[0]}</span>
                {user?.role === 'admin' && (
                  <FiShield title="Admin" style={{ color: 'var(--accent-1)', fontSize: '0.8rem' }} />
                )}
              </div>
              <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
                <FiLogOut /> Logout
              </button>
            </>
          ) : (
            <NavLink to="/login" className="btn btn-primary btn-sm">Login</NavLink>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
