import {BrowserRouter , Route, Routes} from 'react-router-dom';
import HomePage from './pages/HomePage';
import Dashboard from './pages/Dashboard';
import Reports from './pages/Reports';
import VendorPage from './pages/VendorPage';
import Sidebar from './components/Layout/Sidebar';
import SigninPage from './pages/SigninPage';
import SignUpPage from './pages/SignUpPage';




function App() {
  // test
  return (
    <BrowserRouter>
    <div className="flex min-h-screen" >
      <Sidebar />
      <div className="flex-1">
        <Routes>
           <Route path="/signin" element={<SigninPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/" element={<HomePage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/vendor" element={<VendorPage />} />
      </Routes>
      </div>
    </div>

    </BrowserRouter>
  )
}

export default App