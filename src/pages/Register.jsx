import React, { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { setDoc, doc } from "firebase/firestore";
import { auth, db } from "../firebase";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("customer"); // customer | shopOwner
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, "users", cred.user.uid), {
        email,
        role,
        name: "",
        shopId: role === "shopOwner" ? "" : null,
      });
      navigate("/");
    } catch (err) {
      console.error(err);
      alert(err.message);
    }
  }

  return (
    <div className="max-w-md mx-auto p-4">
      <h2 className="text-xl mb-4">Register</h2>
      <form onSubmit={handleSubmit} className="space-y-2">
        <input required className="w-full p-2 border rounded" placeholder="Email" value={email} onChange={(e)=>setEmail(e.target.value)} />
        <input required type="password" className="w-full p-2 border rounded" placeholder="Password" value={password} onChange={(e)=>setPassword(e.target.value)} />
        <select value={role} onChange={(e)=>setRole(e.target.value)} className="w-full p-2 border rounded">
          <option value="customer">Customer</option>
          <option value="shopOwner">Shop Owner</option>
        </select>
        <button className="w-full p-2 bg-blue-600 text-white rounded">Register</button>
      </form>
    </div>
  );
}
