// Firebase Configuration
import { initializeApp } from "firebase/app";
import { getAuth, initializeAuth, getReactNativePersistence } from "firebase/auth";
import { getDatabase } from "firebase/database";
import AsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
  apiKey: "AIzaSyC8TC8LTTGTAxKVyMf-QXETcHjxSht7kV8",
  authDomain: "whatsapp-dc4eb.firebaseapp.com",
  databaseURL: "https://whatsapp-dc4eb-default-rtdb.firebaseio.com",
  projectId: "whatsapp-dc4eb",
  storageBucket: "whatsapp-dc4eb.firebasestorage.app",
  messagingSenderId: "374880719744",
  appId: "1:374880719744:web:4ad4c0e336056b732d2765",
  measurementId: "G-TPH90SJPQ6"
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export const db = getDatabase(app);


// Supabase Configuration
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://lpmwwssxcpltrgbefkrk.supabase.co";

const supabaseAnonKey = "sb_publishable_pVlhcLHbkSSsOps331Thrw_vTyhSdFS";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

