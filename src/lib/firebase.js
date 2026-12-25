import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const app = initializeApp({
  apiKey: "AIzaSyDzPFTm55KO8ohVOuKRJVTqVleUgjWbmQg",
  authDomain: "doafacil-ab7e4.firebaseapp.com",
  projectId: "doafacil-ab7e4",
  storageBucket: "doafacil-ab7e4.firebasestorage.app",
  messagingSenderId: "313908830482",
  appId: "1:313908830482:web:f849abf4443f10d8a313cb",
});

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
