import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
    apiKey: "AIzaSyC1s9a71_6otrHDh-wnxTou35C2m5g5kBQ",
    authDomain: "routesapp-e9e18.firebaseapp.com",
    projectId: "routesapp-e9e18",
    storageBucket: "routesapp-e9e18.firebasestorage.app",
    messagingSenderId: "101823756131",
    appId: "1:101823756131:web:5d6762d6316f5ed1e7c556",
    measurementId: "G-P6JPPF19YJ"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { auth, db, storage, analytics };
