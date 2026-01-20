import { collection, getDocs, query, where } from "firebase/firestore"
import { db } from "@/lib/firebase"

export async function fetchCommunityComments() {
  const commentsRef = collection(db, "community_comments")
  const snapshot = await getDocs(commentsRef)
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
}

export async function fetchShobhaComments() {
  const commentsRef = collection(db, "community_comments")
  const q = query(commentsRef, where("author", "==", "Shobha Pujari"))
  const snapshot = await getDocs(q)
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
}
