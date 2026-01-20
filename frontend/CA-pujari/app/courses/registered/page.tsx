"use client"

import { useEffect, useState } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { useAuth } from "@/context/AuthContext"
import { apiRequest } from "@/lib/api"
import { db } from "@/lib/firebase"
import { doc, updateDoc, arrayUnion, serverTimestamp } from "firebase/firestore"

export default function RegisteredPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const courseId = searchParams?.get("course")
  const { firebaseUser, loading } = useAuth()
  const [course, setCourse] = useState<{ title: string; duration: string } | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Minimal local course map (should match courses list)
  const courseMap: Record<string, { title: string; duration: string }> = {
    "1": { title: "Trading Fundamentals", duration: "4 weeks" },
    "2": { title: "Technical Analysis Mastery", duration: "6 weeks" },
    "3": { title: "Risk Management & Position Sizing", duration: "3 weeks" },
    "4": { title: "Market Psychology", duration: "4 weeks" },
    "5": { title: "Day Trading Strategies", duration: "5 weeks" },
    "6": { title: "Option Trading Basics", duration: "6 weeks" },
  }

  useEffect(() => {
    if (!courseId) return
    const c = courseMap[courseId]
    if (c) setCourse(c)
    else setCourse({ title: "Unknown Course", duration: "" })
  }, [courseId])

  useEffect(() => {
    // If we have a course and a logged-in user, create purchase and append to user doc
    const doEnroll = async () => {
      if (!course || loading) return
      // wait for firebaseUser
      if (!firebaseUser) return

      setSaving(true)
      setError(null)

      try {
        // 1) Call backend purchases endpoint (will write purchases collection)
        const resp: any = await apiRequest('/purchases/create', {
          method: 'POST',
          body: JSON.stringify({ course_name: course.title, duration: course.duration })
        })
        console.debug('registered: purchases response', resp)

        // 2) Append to user's Firestore profile (client-side best-effort) only if backend didn't
        try {
          if (!resp.user_appended) {
            const uid = firebaseUser.uid
            const userRef = doc(db, 'users', uid)
            await updateDoc(userRef, {
              enrolled_courses: arrayUnion({
                course_name: course.title,
                duration: course.duration,
                enrolled_at: serverTimestamp(),
                purchase_id: resp.purchase_id,
              })
            })
            console.debug('registered: appended enrollment to user doc', { uid })
          }
        } catch (err: any) {
          console.warn('registered: failed to append to user doc', err)
        }
      } catch (err: any) {
        console.error('Failed to record enrollment', err)
        setError(err?.message || 'Failed to record enrollment. Please try again later.')
      } finally {
        setSaving(false)
      }
    }

    doEnroll()
  }, [course, firebaseUser, loading])

  if (!courseId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>No course specified.</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-xl w-full bg-card rounded-2xl p-8 text-center">
        <h2 className="text-2xl font-bold mb-4">Registration complete</h2>
        <p className="mb-4">You have been successfully registered for:</p>
        <p className="text-lg font-semibold">{course?.title}</p>
        <p className="text-sm text-muted-foreground mb-4">Duration: {course?.duration}</p>

        {saving ? (
          <p className="text-sm">Recording your enrollment...</p>
        ) : error ? (
          <p className="text-sm text-red-500">{error}</p>
        ) : (
          <p className="text-sm text-muted-foreground">A confirmation has been saved to your account.</p>
        )}

        <div className="mt-6 flex justify-center">
          <button
            onClick={() => router.push('/courses')}
            className="px-6 py-2 bg-primary text-primary-foreground rounded-lg"
          >
            Back to courses
          </button>
        </div>
      </div>
    </div>
  )
}
