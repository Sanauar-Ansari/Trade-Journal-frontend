import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import HomePage from './pages/HomePage';
import Dashboard from './pages/Dashboard';
import Reports from './pages/Reports';
import VendorPage from './pages/VendorPage';
import Sidebar from './components/Layout/Sidebar';
import SigninPage from './pages/SigninPage';
import SignUpPage from './pages/SignUpPage';


const checkAuthValidity = () => {
  // Check both localStorage and sessionStorage
  const isAuthenticatedLocal = localStorage.getItem('isAuthenticated');
  const isAuthenticatedSession = sessionStorage.getItem('isAuthenticated');
  
  if (!isAuthenticatedLocal && !isAuthenticatedSession) return false;

  const authExpiry = localStorage.getItem('authExpiry');
  
  // If no expiry is set, it's a session-based login (valid until browser closes)
  if (!authExpiry) return true;

  // Check if the expiry date has passedd
  const expiryDate = new Date(authExpiry);
  const now = new Date();

  if (now > expiryDate) {
    // Auth has expired, clear storage
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('authExpiry');
    localStorage.removeItem('userData');
    return false;
  }

  return true;
};


const ProtectedRoute = ({ children }) => {
  const isValid = checkAuthValidity();
  return isValid ? <>{children}</> : <Navigate to="/signin" replace />;
};

const PublicRoute = ({ children }) => {
  const isValid = checkAuthValidity();
  return !isValid ? <>{children}</> : <Navigate to="/" replace />;
};

const AppLayout = () => {
  const location = useLocation();
  const isAuthenticated = checkAuthValidity();

  return (
    <div className="flex min-h-screen">
      {isAuthenticated && <Sidebar />}
      <div className="flex-1">
        <Routes location={location}>
          <Route
            path="/signin"
            element={<PublicRoute><SigninPage /></PublicRoute>}
          />
          <Route
            path="/signup"
            element={<PublicRoute><SignUpPage /></PublicRoute>}
          />
          <Route
            path="/"
            element={<ProtectedRoute><Dashboard /></ProtectedRoute>}
          />
          {/* <Route
            path="/dashboard"
            element={<ProtectedRoute><Dashboard /></ProtectedRoute>}
          /> */}
          <Route
            path="/reports"
            element={<ProtectedRoute><Reports /></ProtectedRoute>}
          />
          <Route
            path="/vendor"
            element={<ProtectedRoute><VendorPage /></ProtectedRoute>}
          />
        </Routes>
      </div>
    </div>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App