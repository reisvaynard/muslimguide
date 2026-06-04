import { db } from "./firebase";
import { collection, doc, setDoc, getDocs, query, where, orderBy } from "firebase/firestore";
import { TadarusLog } from "../types";

export const addTadarusLogToFirestore = async (log: TadarusLog) => {
  if (!log.userId) return; // Ensure userId exists
  
  const docRef = doc(collection(db, "tadarus_logs"));
  const logWithId = { ...log, id: docRef.id };
  await setDoc(docRef, logWithId);
  return logWithId;
};

export const getUserTadarusLogs = async (userId: string) => {
  const q = query(
    collection(db, "tadarus_logs"),
    where("userId", "==", userId),
    orderBy("timestamp", "desc")
  );
  
  const querySnapshot = await getDocs(q);
  const logs: TadarusLog[] = [];
  querySnapshot.forEach((doc) => {
    logs.push(doc.data() as TadarusLog);
  });
  
  return logs;
};
