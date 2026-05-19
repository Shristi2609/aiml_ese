import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ComplaintForm from './pages/ComplaintForm';
import ComplaintList from './pages/ComplaintList';
import ComplaintDetail from './pages/ComplaintDetail';
import AIAnalysis from './pages/AIAnalysis';

/**
 * App — root component with routing and providers.
 */
function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />

        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute><Dashboard /></ProtectedRoute>
          } />
          <Route path="/submit" element={
            <ProtectedRoute><ComplaintForm /></ProtectedRoute>
          } />
          <Route path="/complaints" element={
            <ProtectedRoute><ComplaintList /></ProtectedRoute>
          } />
          <Route path="/complaints/:id" element={
            <ProtectedRoute><ComplaintDetail /></ProtectedRoute>
          } />
          <Route path="/ai-analysis" element={
            <ProtectedRoute><AIAnalysis /></ProtectedRoute>
          } />

          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>

        {/* Toast notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1a1f35',
              color: '#f0f4ff',
              border: '1px solid rgba(108, 99, 255, 0.3)',
              borderRadius: '10px',
              fontSize: '0.875rem'
            },
            success: { iconTheme: { primary: '#10b981', secondary: '#1a1f35' } },
            error:   { iconTheme: { primary: '#ef4444', secondary: '#1a1f35' } }
          }}
        />
      </Router>
    </AuthProvider>
  );
}

export default App;
