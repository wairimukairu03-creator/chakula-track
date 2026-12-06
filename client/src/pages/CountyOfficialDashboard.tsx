import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function CountyOfficialDashboard() {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    api.get('/relief/analytics').then((res) => setStats(res.data));
  }, []);

  if (!stats) return <div className="p-6">Loading Turkana County Analytics...</div>;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-800">County Government Oversight & Budget Forecast</h2>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <p className="text-sm text-slate-500">Registered Population</p>
          <p className="text-2xl font-bold text-slate-800">{stats.totalPopulation.toLocaleString()}</p>
          <p className="text-xs text-slate-400">{stats.totalHouseholds} Households</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <p className="text-sm text-slate-500">Total 50kg Bags Needed</p>
          <p className="text-2xl font-bold text-emerald-700">{stats.totalBagsRequired.toLocaleString()}</p>
          <p className="text-xs text-slate-400">1 bag per 3 members</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <p className="text-sm text-slate-500">Distribution Coverage</p>
          <p className="text-2xl font-bold text-blue-600">{stats.coveragePercent}%</p>
          <p className="text-xs text-slate-400">{stats.bagsDistributed} bags delivered</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <p className="text-sm text-slate-500">Est. Procurement Budget</p>
          <p className="text-2xl font-bold text-amber-600">KES {stats.estimatedBudgetKes.toLocaleString()}</p>
          <p className="text-xs text-slate-400">@ KES 4,800 / 50kg bag</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border">
        <h3 className="font-bold text-red-700 mb-3">Transit Theft & Discrepancy Alerts ({stats.theftAlerts.length})</h3>
        {stats.theftAlerts.length === 0 ? (
          <p className="text-sm text-slate-500">No transit discrepancies flagged. All dispatches accounted for.</p>
        ) : (
          <div className="space-y-2">
            {stats.theftAlerts.map((a: any) => (
              <div key={a.id} className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800">
                <strong>{a.destinationWard} ({a.itemName}):</strong> Dispatched {a.dispatchedBags} bags, received {a.receivedBags} bags — {a.discrepancyNotes}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
