import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function ClerkDashboard() {
  const [qrToken, setQrToken] = useState('');
  const [ward, setWard] = useState('Kakuma');
  const [claimResult, setClaimResult] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [dispatches, setDispatches] = useState<any[]>([]);
  const [receivedCounts, setReceivedCounts] = useState<Record<string, number>>({});

  const loadDispatches = () => api.get('/relief/dispatches').then((r) => setDispatches(r.data));
  useEffect(() => { loadDispatches(); }, []);

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setClaimResult(null);
    try {
      const { data } = await api.post('/relief/claim', { qrToken: qrToken.trim(), cycleName: '2026-DEC-CYCLE-1', ward });
      setClaimResult({ type: 'ok', msg: `APPROVED: Issue ${data.allocatedBags} bag(s) to ${data.household.headName}.` });
      setQrToken('');
    } catch (err: any) {
      setClaimResult({ type: 'err', msg: err.response?.data?.message || 'Claim rejected' });
    }
  };

  const handleVerifyTruck = async (id: string) => {
    const receivedBags = receivedCounts[id];
    if (receivedBags === undefined) return;
    await api.post(`/relief/dispatch/${id}/verify`, { receivedBags: Number(receivedBags) });
    loadDispatches();
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border space-y-4">
        <h2 className="font-bold text-lg">1. Verify Beneficiary QR Token (Anti-Duplicate)</h2>
        {claimResult && (
          <div className={`p-3 rounded text-sm font-medium ${claimResult.type === 'ok' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
            {claimResult.msg}
          </div>
        )}
        <form onSubmit={handleClaim} className="space-y-3">
          <input value={qrToken} onChange={(e) => setQrToken(e.target.value)} required placeholder="Scan or paste Household QR Token" className="w-full border p-2.5 rounded" />
          <select value={ward} onChange={(e) => setWard(e.target.value)} className="w-full border p-2.5 rounded">
            <option value="Kakuma">Kakuma</option>
            <option value="Kalobeyei">Kalobeyei</option>
            <option value="Lokichoggio">Lokichoggio</option>
          </select>
          <button className="w-full bg-emerald-600 text-white py-2.5 rounded-lg font-semibold">Verify & Issue Ration</button>
        </form>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border space-y-4">
        <h2 className="font-bold text-lg">2. Confirm Truck Arrival (Transit Anti-Theft)</h2>
        {dispatches.filter((d) => d.status === 'IN_TRANSIT').map((d) => (
          <div key={d.id} className="p-3 border rounded space-y-2 text-sm">
            <p><strong>{d.itemName}</strong> &rarr {d.destinationWard} (Expected: {d.dispatchedBags} bags)</p>
            <div className="flex gap-2">
              <input type="number" placeholder="Actual bags counted" onChange={(e) => setReceivedCounts({ ...receivedCounts, [d.id]: Number(e.target.value) })} className="border p-1.5 rounded flex-1" />
              <button onClick={() => handleVerifyTruck(d.id)} className="bg-blue-600 text-white px-3 py-1.5 rounded">Confirm</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
