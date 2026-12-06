import { useEffect, useState } from 'react';
import { PackagePlus, Send, CheckCircle2, AlertTriangle } from 'lucide-react';
import api from '../api/axios';

export default function WarehouseDashboard() {
  const [itemName, setItemName] = useState('Maize (50kg Bags)');
  const [quantityBags, setQuantityBags] = useState(500);
  const [unitCostKes, setUnitCostKes] = useState(4800);
  const [warehouse, setWarehouse] = useState('Lodwar Central Depot');
  const [dispatchBags, setDispatchBags] = useState(200);
  const [destinationWard, setDestinationWard] = useState('Kakuma');
  const [dispatches, setDispatches] = useState<any[]>([]);
  const [toast, setToast] = useState('');

  const loadDispatches = () => api.get('/relief/dispatches').then((r) => setDispatches(r.data));
  useEffect(() => { loadDispatches(); }, []);

  const handleAddStock = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/relief/inventory', {
      itemName,
      quantityBags: Number(quantityBags),
      unitCostKes: Number(unitCostKes),
      warehouse,
    });
    setToast(`Logged ${quantityBags} bags of ${itemName} into ${warehouse}.`);
    setTimeout(() => setToast(''), 4000);
  };

  const handleDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/relief/dispatch', {
      itemName,
      dispatchedBags: Number(dispatchBags),
      destinationWard,
    });
    setToast(`Dispatched ${dispatchBags} bags to ${destinationWard} Ward.`);
    setTimeout(() => setToast(''), 4000);
    loadDispatches();
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-sm font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" /> {toast}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Form 1: Log Stock */}
        <form onSubmit={handleAddStock} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
          <div className="flex items-center gap-2 border-b pb-3">
            <PackagePlus className="w-5 h-5 text-emerald-600" />
            <h2 className="font-bold text-lg text-slate-800">1. Log Incoming Warehouse Stock</h2>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Food Commodity / Item</label>
            <input value={itemName} onChange={(e) => setItemName(e.target.value)} className="w-full border border-slate-300 p-2.5 rounded-lg text-sm" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Quantity (50kg Bags)</label>
              <input type="number" value={quantityBags} onChange={(e) => setQuantityBags(Number(e.target.value))} className="w-full border border-slate-300 p-2.5 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Unit Cost per Bag (KES)</label>
              <input type="number" value={unitCostKes} onChange={(e) => setUnitCostKes(Number(e.target.value))} className="w-full border border-slate-300 p-2.5 rounded-lg text-sm" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Receiving Warehouse Depot</label>
            <input value={warehouse} onChange={(e) => setWarehouse(e.target.value)} className="w-full border border-slate-300 p-2.5 rounded-lg text-sm" />
          </div>

          <button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl font-semibold text-sm transition cursor-pointer">
            Record Consignment
          </button>
        </form>

        {/* Form 2: Dispatch */}
        <form onSubmit={handleDispatch} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
          <div className="flex items-center gap-2 border-b pb-3">
            <Send className="w-5 h-5 text-blue-600" />
            <h2 className="font-bold text-lg text-slate-800">2. Dispatch Food to Distribution Ward</h2>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Commodity to Dispatch</label>
            <input value={itemName} onChange={(e) => setItemName(e.target.value)} className="w-full border border-slate-300 p-2.5 rounded-lg text-sm" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Number of Bags Dispatched</label>
            <input type="number" value={dispatchBags} onChange={(e) => setDispatchBags(Number(e.target.value))} className="w-full border border-slate-300 p-2.5 rounded-lg text-sm" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Destination Turkana Ward</label>
            <select value={destinationWard} onChange={(e) => setDestinationWard(e.target.value)} className="w-full border border-slate-300 p-2.5 rounded-lg text-sm bg-white">
              <option value="Kakuma">Kakuma</option>
              <option value="Kalobeyei">Kalobeyei</option>
              <option value="Lokichoggio">Lokichoggio</option>
              <option value="Lodwar Township">Lodwar Township</option>
            </select>
          </div>

          <button className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl font-semibold text-sm transition cursor-pointer">
            Create Ward Dispatch
          </button>
        </form>
      </div>

      {/* Dispatch Table */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <h3 className="font-bold text-slate-800 mb-4">Active & Verified Truck Dispatches</h3>
        {dispatches.length === 0 ? (
          <p className="text-sm text-slate-400">No dispatches recorded yet. Use the form above to dispatch stock to a ward.</p>
        ) : (
          <div className="space-y-2.5 text-sm">
            {dispatches.map((d) => (
              <div key={d.id} className="p-3.5 border border-slate-200 rounded-xl flex flex-wrap justify-between items-center gap-2">
                <div>
                  <span className="font-bold text-slate-800">{d.destinationWard} Ward</span>
                  <span className="text-slate-500"> &bull; {d.dispatchedBags} bags of {d.itemName}</span>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${
                  d.status === 'DISCREPANCY_FLAGGED'
                    ? 'bg-red-100 text-red-700'
                    : d.status === 'RECEIVED'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-amber-100 text-amber-800'
                }`}>
                  {d.status === 'DISCREPANCY_FLAGGED' && <AlertTriangle className="w-3.5 h-3.5" />}
                  {d.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
