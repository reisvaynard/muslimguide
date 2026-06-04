import { auth, db } from "./firebase";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { UserProgress } from "../types";

export const registerUser = async (email: string, password: string, fullName: string) => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;
  
  const newUser: UserProgress = {
    userId: user.uid,
    email: user.email || email,
    fullName: fullName,
    provinsi: "",
    kabkota: "",
    lastReadSurah: 1,
    lastReadSurahName: "Al-Fatihah",
    lastReadVerse: 1,
    weeklyGoalVerses: 50,
    streakCount: 0,
    lastSyncTime: new Date().toISOString()
  };

  // Save the new user to Firestore
  await setDoc(doc(db, "users", user.uid), newUser);
  
  return newUser;
};

export const loginUser = async (email: string, password: string) => {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;
  
  // Fetch user data from Firestore
  const docRef = doc(db, "users", user.uid);
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    return docSnap.data() as UserProgress;
  } else {
    throw new Error("User data not found in database.");
  }
};

export const logoutUser = async () => {
  await signOut(auth);
};
