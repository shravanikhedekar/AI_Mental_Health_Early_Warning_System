import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

import Landing         from './pages/Landing';
import Login           from './pages/Login';
import Register        from './pages/Register';
import Dashboard       from './pages/Dashboard';
import Assessment      from './pages/Assessment';
import AssessmentResult from './pages/AssessmentResult';
import MoodTracker     from './pages/MoodTracker';
import Journal         from './pages/Journal';
import Recommendations from './pages/Recommendations';
import Doctors         from './pages/Doctors';
import Timetable       from './pages/Timetable';
import Chatbot         from './pages/Chatbot';
import Profile         from './pages/Profile';
import AdminPanel      from './pages/AdminPanel';
import NotFound        from './pages/NotFound';
import Layout          from './components/Layout';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, token, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  if (!token || !user) return <Navigate to="/login" replace />;
  if (adminOnly && !user.is_admin) return <Navigate to="/dashboard" replace />;
  return children;
};

const PublicRoute = ({ children }) => {
  const { token } = useAuth();
  if (token) return <Navigate to="/dashboard" replace />;
  return children;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login"    element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

      <Route path="/dashboard" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
      <Route path="/assessment" element={<ProtectedRoute><Layout><Assessment /></Layout></ProtectedRoute>} />
      <Route path="/assessment/result/:id" element={<ProtectedRoute><Layout><AssessmentResult /></Layout></ProtectedRoute>} />
      <Route path="/mood"            element={<ProtectedRoute><Layout><MoodTracker /></Layout></ProtectedRoute>} />
      <Route path="/journal"         element={<ProtectedRoute><Layout><Journal /></Layout></ProtectedRoute>} />
      <Route path="/recommendations" element={<ProtectedRoute><Layout><Recommendations /></Layout></ProtectedRoute>} />
      <Route path="/doctors"         element={<ProtectedRoute><Layout><Doctors /></Layout></ProtectedRoute>} />
      <Route path="/timetable"       element={<ProtectedRoute><Layout><Timetable /></Layout></ProtectedRoute>} />
      <Route path="/chatbot"         element={<ProtectedRoute><Layout><Chatbot /></Layout></ProtectedRoute>} />
      <Route path="/profile"         element={<ProtectedRoute><Layout><Profile /></Layout></ProtectedRoute>} />
      <Route path="/admin"           element={<ProtectedRoute adminOnly><Layout><AdminPanel /></Layout></ProtectedRoute>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1a1a40',
              color: '#e2e8f0',
              border: '1px solid #374151',
            },
            success: { iconTheme: { primary: '#26c6c6', secondary: '#05051a' } },
            error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
      </Router>
    </AuthProvider>
  );
}

export default App;
