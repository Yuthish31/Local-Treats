import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc, collection, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../contexts/AuthContext";
import { placeOrder } from "../lib/placeOrder";

export default function ShopPage() {
  const { shopId } = useParams();
  const [shop, setShop] = useState(null);
  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState([]);
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!shopId) return;
    const shopRef = doc(db, "shops", shopId);
    getDoc(shopRef).then(snap => { if (snap.exists()) setShop({ id: snap.id, ...snap.data() }) });

    const unsub = onSnapshot(collection(db, "shops", shopId, "menu"), (snap) => {
      setMenu(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, [shopId]);

  function addToCart(item) {
    setCart(prev => {
      const found = prev.find(p => p.id === item.id);
      if (found) return prev.map(p => p.id === item.id ? { ...p, qty: p.qty + 1 } : p);
      return [...prev, { ...item, qty: 1 }];
    });
  }
  function updateQty(id, qty) {
    setCart(prev => prev.map(i => i.id === id ? { ...i, qty } : i).filter(i => i.qty > 0));
  }
  const subtotal = cart.reduce((s, i) => s + (i.price || 0) * i.qty, 0);

  async function handlePlaceOrder() {
    if (!currentUser) return navigate("/login");
    if (cart.length === 0) return alert("Cart is empty");
    try {
      const orderData = {
        customerId: currentUser.uid,
        items: cart.map(i => ({ itemId: i.id, name: i.name, qty: i.qty, price: i.price })),
        totalAmount: subtotal,
      };
      const res = await placeOrder(shopId, orderData);
      alert(`Order placed. Token #${res.orderNumber}`);
      setCart([]);
      navigate(`/`); // or show order page
    } catch (err) {
      console.error(err);
      alert("Order failed: " + err.message);
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h1 className="text-2xl mb-4">{shop?.name || "Shop"}</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h2 className="text-lg mb-2">Menu</h2>
          <div className="space-y-2">
            {menu.map(item => (
              <div key={item.id} className="p-3 border rounded flex justify-between items-center">
                <div>
                  <div className="font-semibold">{item.name}</div>
                  <div className="text-sm text-gray-600">₹{item.price}</div>
                </div>
                <button className="px-3 py-1 bg-blue-600 text-white rounded" onClick={() => addToCart(item)}>Add</button>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-lg mb-2">Cart</h2>
          <div className="space-y-2">
            {cart.length === 0 && <div className="text-gray-500">Cart empty</div>}
            {cart.map(i => (
              <div key={i.id} className="p-2 border rounded flex items-center justify-between">
                <div>
                  <div>{i.name}</div>
                  <div className="text-sm text-gray-600">₹{i.price}</div>
                </div>
                <div className="flex items-center space-x-2">
                  <input type="number" min="1" value={i.qty} onChange={(e)=>updateQty(i.id, Number(e.target.value))} className="w-16 p-1 border rounded" />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <div className="font-semibold">Total: ₹{subtotal}</div>
            <button onClick={handlePlaceOrder} className="mt-2 w-full p-2 bg-green-600 text-white rounded">Place Order (Pickup)</button>
          </div>
        </div>
      </div>
    </div>
  );
}
