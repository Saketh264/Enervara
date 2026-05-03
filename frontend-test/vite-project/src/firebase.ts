import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDUQZMRNsZz6kJq8SiN9nz1NXeQNrxwCh0",
  authDomain: "health-81575.firebaseapp.com",
  projectId: "health-81575",
  storageBucket: "health-81575.firebasestorage.app",
  messagingSenderId: "585113598278",
  appId: "1:585113598278:web:346f863d387e56aa964d47",
  measurementId: "G-WZYC1QHNVG"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);