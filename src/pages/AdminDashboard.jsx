// src/pages/AdminDashboard.jsx
import React, { useEffect, useState } from "react";
import { collection, onSnapshot, updateDoc, doc } from "firebase/firestore";
import { db } from "../firebase";

export default function AdminDashboard() {
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "shops"), (snap) => {
      setShops(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    }, (err) => {
      console.error("listen shops err:", err);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  async function toggleApprove(shopId, current) {
    try {
      await updateDoc(doc(db, "shops", shopId), { approved: !current });
    } catch (err) {
      console.error("approve error:", err);
      alert("Failed to update shop: " + err.message);
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Admin Dashboard</h1>

      {loading ? (
        <div>Loading shops…</div>
      ) : (
        <div className="space-y-3">
          {shops.length === 0 && <div className="text-gray-600">No shops found.</div>}

          {shops.map(shop => (
            <div key={shop.id} className="p-3 border rounded flex items-center justify-between">
              <div>
                <div className="font-semibold">{shop.name || "Unnamed shop"}</div>
                <div className="text-sm text-gray-500">{shop.location || "No location"}</div>
                <div className="text-sm text-gray-600">Owner: {shop.ownerId || "unknown"}</div>
              </div>

              <div className="flex items-center space-x-2">
                <div className={`px-2 py-1 rounded text-sm ${shop.approved ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}>
                  {shop.approved ? "Approved" : "Pending"}
                </div>
                <button
                  onClick={() => toggleApprove(shop.id, !!shop.approved)}
                  className="px-3 py-1 border rounded hover:bg-gray-50"
                >
                  {shop.approved ? "Revoke" : "Approve"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
