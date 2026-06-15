import { initializeApp } from "firebase/app";
import {
  browserLocalPersistence,
  getAuth,
  GoogleAuthProvider,
  setPersistence,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { Platform } from "react-native";

const firebaseConfig = {
  apiKey: "AIzaSyC7cGfGrgil5TN4VbzqdYP51AiM8Emmfjk",
  authDomain: "ecoheroes-571d9.firebaseapp.com",
  projectId: "ecoheroes-571d9",
  storageBucket: "ecoheroes-571d9.firebasestorage.app",
  messagingSenderId: "161908137055",
  appId: "1:161908137055:web:9db8bf27932bcbea2a4fea",
};

const app = initializeApp(firebaseConfig);

let auth: ReturnType<typeof getAuth>;
if (Platform.OS === "web") {
  auth = getAuth(app);
  setPersistence(auth, browserLocalPersistence);
} else {
  auth = getAuth(app);
}

export const googleProvider = new GoogleAuthProvider();
export { auth };
export const db = getFirestore(app);
export default app;