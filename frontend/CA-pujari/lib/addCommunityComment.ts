import { collection, addDoc, Timestamp } from "firebase/firestore"
import { db } from "@/lib/firebase"

export async function addCommunityComment({ title, excerpt, category, author, date }: any) {
  return addDoc(collection(db, "community_comments"), {
    title,
    excerpt,
    category,
    author,
    date,
    createdAt: Timestamp.now(),
  })
}
