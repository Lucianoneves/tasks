// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAFuuun3a2S4G4mmupMnyh5x4_wYLxO3KE",
  authDomain: "tarefas-cc553.firebaseapp.com",
  projectId: "tarefas-cc553",
  storageBucket: "tarefas-cc553.firebasestorage.app",
  messagingSenderId: "599512068076",
  appId: "1:599512068076:web:4a596356a1ebb138375ac9",
  measurementId: "G-2KGR0XQH51"
};

// Initialize Firebase
const firebaseApp = initializeApp(firebaseConfig);

const db = getFirestore(firebaseApp);

export  { db };