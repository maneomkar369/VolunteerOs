import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Page components
import Landing from './pages/Landing';
import Login from './pages/Login';
import NGORegister from './pages/NGORegister';
import VolunteerRegister from './pages/VolunteerRegister';
import ProtectedRoute from './pages/ProtectedRoute';

// Lazy loaded components
const NGODashboard = lazy(() => import('./pages/NGODashboard'));
const VolunteerDashboard = lazy(() => import('./pages/VolunteerDashboard'));
const ImpactMap = lazy(() => import('./pages/ImpactMap'));
const AIAssistant = lazy(() => import('./pages/AIAssistant'));
const Communications = lazy(() => import('./pages/Communications'));
const Profile = lazy(() => import('./pages/Profile'));
const Settings = lazy(() => import('./pages/Settings'));
const HelpCenter = lazy(() => import('./pages/HelpCenter'));
const CreateCampaign = lazy(() => import('./pages/CreateCampaign'));
const CampaignDetails = lazy(() => import('./pages/CampaignDetails'));
const CertificateAdmin = lazy(() => import('./pages/CertificateAdmin'));

// Layout components
import Navbar from './components/Navbar';
import DashboardLayout from './components/DashboardLayout';
import Spinner from './components/Spinner';

// Toast notifications
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Main App Content
function AppContent() {
  const { userData, loading } = useAuth();

  if (loading) {
    return <Spinner fullPage />;
  }

  return (
    <div className="min-h-screen bg-white">
      <ToastContainer 
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
      <Suspense fallback={<Spinner fullPage />}>
        <Routes>
        {/* Public routes - with Navbar */}
        <Route element={<Landing />} path="/" />
        <Route element={<><Navbar /><Login /></>} path="/login" />
        <Route element={<><Navbar /><NGORegister /></>} path="/register/ngo" />
        <Route element={<><Navbar /><VolunteerRegister /></>} path="/register/volunteer" />
        
        {/* Dashboard routes - with DashboardLayout */}
        <Route 
          path="/ngo/dashboard" 
          element={
            <ProtectedRoute requiredRole="ngo">
              <DashboardLayout>
                <NGODashboard />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />
        <Route 
          path="/campaigns/create" 
          element={
            <ProtectedRoute requiredRole="ngo">
              <DashboardLayout>
                <CreateCampaign />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />
        <Route 
          path="/campaigns/:id" 
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <CampaignDetails />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />
        <Route 
          path="/ngo/certificates" 
          element={
            <ProtectedRoute requiredRole="ngo">
              <DashboardLayout>
                <CertificateAdmin />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />
        <Route 
          path="/volunteer/dashboard" 
          element={
            <ProtectedRoute requiredRole="volunteer">
              <DashboardLayout>
                <VolunteerDashboard />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />
        <Route 
          path="/impact-map" 
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <ImpactMap />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />
        <Route 
          path="/ai-assistant" 
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <AIAssistant />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />
        <Route 
          path="/communications" 
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <Communications />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />
        <Route 
          path="/profile" 
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <Profile />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />
        <Route 
          path="/settings" 
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <Settings />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />
        <Route 
          path="/help-center" 
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <HelpCenter />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />
        
        {/* Redirect authenticated users to their dashboard */}
        <Route 
          path="/dashboard" 
          element={
            userData ? (
              userData.role === 'ngo' ? (
                <Navigate to="/ngo/dashboard" replace />
              ) : userData.role === 'volunteer' ? (
                <Navigate to="/volunteer/dashboard" replace />
              ) : (
                /* Handle users with no role - perhaps a profile setup page */
                <Navigate to="/" replace />
              )
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        
        {/* Catch all - redirect to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  </div>
);
}

// Main App Component
function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
