import React, { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import { Link } from "react-router-dom";

export default function ShopList() {
  const [shops, setShops] = useState([]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "shops"), (snap) => {
      setShops(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, []);

  return (
    <div className="max-w-3xl mx-auto p-4">
      <h1 className="text-2xl mb-4">Shops</h1>
      <div className="grid grid-cols-1 gap-3">
        {shops.map(s => (
          <div key={s.id} className="p-4 border rounded">
            {/* Shop name → clickable */}
            <Link to={`/shop/${s.id}`} className="font-semibold text-blue-600 hover:underline">
              {s.name}
            </Link>

            {/* Location → plain text only */}
            <div className="text-sm text-gray-500">{s.location}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
