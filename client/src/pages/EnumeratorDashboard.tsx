import { useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { QRCodeCanvas } from 'qrcode.react';
import { Wifi, WifiOff, UserPlus } from 'lucide-react';
import { db } from '../db/offlineDb';
import { useOfflineSync } from '../hooks/useOfflineSync';
import api from '../api/axios';

export default function EnumeratorDashboard() {
  const { isOnline, syncing, syncPendingRecords } = useOfflineSync();
  const [headName, setHeadName] = useState('');
  const [nationalId, setNationalId] = useState('');
  const [phone, setPhone] = useState('');
  const [ward, setWard] = useState('Kakuma');
  const [headcount, setHeadcount] = useState(5);
  const [households, setHouseholds] = useState<any[]>([]);
  const [pendingCount, setPendingCount] = useState(0);

  const refreshData = async () => {
    const unsynced = await db.households.where('synced').equals(0).count();
    setPendingCount(unsynced);
    if (navigator.onLine) {
      const res = await api.get('/relief/households');
      setHouseholds(res.data);
    }
  };

  useEffect(() => { refreshData(); }, [isOnline, syncing]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    await db.households.add({
      clientOfflineId: uuidv4(),
      headName,
      nationalId,
      phone,
      subCounty: 'Turkana West',
      ward,
      headcount: Number(headcount),
      vulnerability: 'STANDARD',
      synced: 0,
    });
    setHeadName('');
    setNationalId('');
    setPhone('');
    await syncPendingRecords();
    await refreshData();
  };

  const estimatedBags = Math.ceil((headcount || 1) / 3);

  return (
    <div className="space-y-6">
      <div className={`p-3.5 rounded-xl text-sm font-medium flex flex-wrap justify-between items-center border ${
        isOnline ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-amber-50 border-amber-200 text-amber-800'
      }`}>
        <span className="flex items-center gap-2">
          {isOnline ? <Wifi className="w-4 h-4 text-emerald-600" /> : <WifiOff className="w-4 h-4 text-amber-600" />}
          {isOnline ? 'ONLINE — Auto-Sync to Cloud Active' : 'OFFLINE MODE — Saving Records Locally to IndexedDB'}
        </span>
        <span className="font-semibold">Pending Offline Queue: {pendingCount} {syncing && '(Syncing...)'}</span>
      </div>

      <form onSubmit={handleRegister} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-emerald-600" />
            <h2 className="font-bold text-lg text-slate-800">Register Household Census (Works Offline)</h2>
          </div>
          <span className="text-xs bg-emerald-100 text-emerald-800 font-semibold px-3 py-1 rounded-full">
            Auto-Allocation: {estimatedBags} Bag(s) / Cycle
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Household Head Full Name</label>
            <input value={headName} onChange={(e) => setHeadName(e.target.value)} required placeholder="e.g. Amina Ekal" className="w-full border border-slate-300 p-2.5 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">National ID (Optional)</label>
            <input value={nationalId} onChange={(e) => setNationalId(e.target.value)} placeholder="e.g. 29481023" className="w-full border border-slate-300 p-2.5 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Phone Number (SMS Alerts)</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="e.g. 0712345678" className="w-full border border-slate-300 p-2.5 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Turkana Ward</label>
            <select value={ward} onChange={(e) => setWard(e.target.value)} className="w-full border border-slate-300 p-2.5 rounded-lg text-sm bg-white">
              <option value="Kakuma">Kakuma</option>
              <option value="Kalobeyei">Kalobeyei</option>
              <option value="Lokichoggio">Lokichoggio</option>
              <option value="Lodwar Township">Lodwar Township</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Household Size (Number of Heads)</label>
            <input type="number" min={1} value={headcount} onChange={(e) => setHeadcount(Number(e.target.value))} required className="w-full border border-slate-300 p-2.5 rounded-lg text-sm" />
          </div>
          <div className="flex items-end">
            <button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl py-2.5 text-sm transition cursor-pointer">
              Save Household & Generate QR
            </button>
          </div>
        </div>
      </form>

      <div>
        <h3 className="font-bold text-slate-800 mb-3">Registered Household QR Relief Cards ({households.length})</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {households.map((h) => (
            <div key={h.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-bold text-slate-800 truncate">{h.headName}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Ward: <span className="font-medium text-slate-700">{h.ward}</span> &bull; Heads: <span className="font-medium text-slate-700">{h.headcount}</span> ({Math.ceil(h.headcount / 3)} bags)
                </p>
                <p className="text-[11px] font-mono text-emerald-700 bg-emerald-50 px-2 py-1 rounded mt-2 break-all">
                  {h.qrToken}
                </p>
              </div>
              <div className="shrink-0 p-1.5 bg-white border rounded-lg">
                <QRCodeCanvas value={h.qrToken} size={68} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

