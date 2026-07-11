import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import LiveInterview from './pages/LiveInterview';
import Internships from './pages/Internships';
import Feedback from './pages/Feedback';
import Login from './pages/Login';
import ResumeAnalyzer from './pages/Resume';
import SetupInterview from './pages/SetupInterview';
import Analytics from './pages/Analytics';
import Coach from './pages/Coach';
import Settings from './pages/Settings';
import Profile from './pages/Profile';
import Navbar from './components/layout/Navbar';
import DashboardLayout from './components/layout/DashboardLayout';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-background text-white font-sans overflow-x-hidden">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="setup" element={<SetupInterview />} />
              <Route path="history" element={<Feedback />} />
              <Route path="resume" element={<ResumeAnalyzer />} />
              <Route path="internships" element={<Internships />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="coach" element={<Coach />} />
              <Route path="settings" element={<Settings />} />
              <Route path="profile" element={<Profile />} />
            </Route>
            <Route path="/dashboard/interview" element={<LiveInterview />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;

