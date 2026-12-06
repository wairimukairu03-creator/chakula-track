
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Login from './pages/Login';
import CountyOfficialDashboard from './pages/CountyOfficialDashboard';
import WarehouseDashboard from './pages/WarehouseDashboard';
import EnumeratorDashboard from './pages/EnumeratorDashboard';
import ClerkDashboard from './pages/ClerkDashboard';

function DashboardRouter() {
  const navigate = useNavigate();
  const userStr = localStorage.getItem('user');
  if (!userStr) return <Navigate to="/" />;
  const user = JSON.parse(userStr);

  const logout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-emerald-800 text-white px-6 py-4 flex justify-between items-center">
        <div>
          <span className="font-bold text-lg">ChakulaTrack</span>
          <span className="ml-3 text-xs bg-emerald-700 px-2 py-1 rounded">{user.role}</span>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span>{user.name}</span>
          <button onClick={logout} className="bg-emerald-900 px-3 py-1 rounded hover:bg-emerald-950">Logout</button>
        </div>
      </header>
      <main className="max-w-6xl mx-auto p-6">
        {user.role === 'COUNTY_OFFICIAL' && <CountyOfficialDashboard />}
        {user.role === 'WAREHOUSE_MANAGER' && <WarehouseDashboard />}
        {user.role === 'ENUMERATOR' && <EnumeratorDashboard />}
        {user.role === 'DISTRIBUTION_CLERK' && <ClerkDashboard />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<DashboardRouter />} />
      </Routes>
    </BrowserRouter>
  );
}
