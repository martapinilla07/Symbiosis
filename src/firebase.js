import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAJ77OoEMhLzjfrZ-MGelg9xQl2bkfsupc",
  authDomain: "symbiosis-6d9dc.firebaseapp.com",
  projectId: "symbiosis-6d9dc",
  storageBucket: "symbiosis-6d9dc.firebasestorage.app",
  messagingSenderId: "702703297629",
  appId: "1:702703297629:web:860d0fcab997a9b6cd99b4"
};

const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)