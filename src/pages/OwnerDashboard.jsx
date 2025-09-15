import React, { useEffect, useState } from "react";
import { collection, addDoc, updateDoc, doc, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../contexts/AuthContext";

export default function OwnerDashboard() {
  const { currentUser, profile } = useAuth();
  const [shop, setShop] = useState(null);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (profile?.shopId) {
      // listen orders for this shop
      const q = query(collection(db, "orders"), where("shopId", "==", profile.shopId));
      const unsub = onSnapshot(q, snap => {
        setOrders(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      });
      return unsub;
    }
  }, [profile?.shopId]);

  async function createShop(e) {
    e.preventDefault();
    if (!currentUser) return;
    const shopsCol = collection(db, "shops");
    const docRef = await addDoc(shopsCol, {
      ownerId: currentUser.uid,
      name,
      location,
      createdAt: new Date()
    });
    // set user's shopId in users/{uid}
    await updateDoc(doc(db, "users", currentUser.uid), { shopId: docRef.id });
    alert("Shop created");
  }

  async function updateStatus(orderId, newStatus) {
    await updateDoc(doc(db, "orders", orderId), { status: newStatus });
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      {!profile?.shopId ? (
        <div>
          <h2 className="text-xl mb-2">Create Shop</h2>
          <form onSubmit={createShop} className="space-y-2">
            <input value={name} onChange={(e)=>setName(e.target.value)} placeholder="Shop name" className="w-full p-2 border rounded" />
            <input value={location} onChange={(e)=>setLocation(e.target.value)} placeholder="Location" className="w-full p-2 border rounded" />
            <button className="p-2 bg-blue-600 text-white rounded">Create Shop</button>
          </form>
        </div>
      ) : (
        <div>
          <h2 className="text-xl mb-2">Orders for shop #{profile.shopId}</h2>
          {orders.map(o => (
            <div key={o.id} className="p-3 border rounded mb-2">
              <div>Token: #{o.orderNumber} — {o.status}</div>
              <div className="text-sm text-gray-700">
                {o.items.map(it => <div key={it.itemId}>{it.name} x{it.qty}</div>)}
              </div>
              <div className="space-x-2 mt-2">
                <button onClick={()=>updateStatus(o.id, "preparing")} className="px-2 py-1 border rounded">Preparing</button>
                <button onClick={()=>updateStatus(o.id, "ready")} className="px-2 py-1 border rounded">Ready</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
