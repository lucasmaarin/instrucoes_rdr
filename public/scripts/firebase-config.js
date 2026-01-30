import { initializeApp } from "https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js";
import { getDatabase, ref, get, set, push, remove, update } from "https://www.gstatic.com/firebasejs/11.4.0/firebase-database.js";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js";

// Configuracao do Firebase
const firebaseConfig = {
    apiKey: "AIzaSyAz7EaASw3bGM2KYcN1PFo4QbdzC8_lfdU",
    authDomain: "eventos-rdr.firebaseapp.com",
    databaseURL: "https://eventos-rdr-default-rtdb.firebaseio.com",
    projectId: "eventos-rdr",
    storageBucket: "eventos-rdr.firebasestorage.app",
    messagingSenderId: "820714214725",
    appId: "1:820714214725:web:c48ec5ea89a4281c8c9a2c",
    measurementId: "G-5S05E5C37J"
};

// Inicializa o Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);
const auth = getAuth(app);

export { app, database, auth, ref, get, set, push, remove, update, signInWithEmailAndPassword, signOut, onAuthStateChanged };
