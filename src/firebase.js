// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDt2iM-jTEq2rb06BrELLiN29ORDXcda1E",
  authDomain: "local-treats.firebaseapp.com",
  projectId: "local-treats",
  storageBucket: "local-treats.appspot.com",
  messagingSenderId: "1094186643673",
  appId: "1:1094186643673:web:e6656d2c13ad13745b0ec8",
  measurementId: "G-R8QXJNDJ14",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
