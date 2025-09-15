// src/lib/placeOrder.js
import { doc, collection, runTransaction, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";

/**
 * placeOrder(shopId, orderData)
 * orderData: { customerId, items: [...], totalAmount }
 * returns { orderId, orderNumber }
 */
export async function placeOrder(shopId, orderData) {
  const counterRef = doc(db, "shops", shopId, "counters", "orders");
  const ordersCol = collection(db, "orders");
  const newOrderRef = doc(ordersCol);

  const result = await runTransaction(db, async (transaction) => {
    const counterSnap = await transaction.get(counterRef);
    let next = 1;
    if (!counterSnap.exists()) {
      transaction.set(counterRef, { last: 1 });
      next = 1;
    } else {
      const last = counterSnap.data().last || 0;
      next = last + 1;
      transaction.update(counterRef, { last: next });
    }

    transaction.set(newOrderRef, {
      ...orderData,
      shopId,
      orderNumber: next,
      status: "pending",
      createdAt: serverTimestamp(),
    });

    return { orderId: newOrderRef.id, orderNumber: next };
  });

  return result;
}
