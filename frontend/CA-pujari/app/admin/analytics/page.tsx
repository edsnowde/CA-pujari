"use client"

import { useEffect, useState } from "react"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { db } from "@/lib/firebase"
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  limit,
  startAfter,
  QuerySnapshot,
  DocumentData,
  QueryDocumentSnapshot,
} from "firebase/firestore"
import { format } from "date-fns"
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from "recharts"
import {
  PieChart,
  Pie,
  Legend,
} from "recharts"



export default function AdminAnalyticsPage() {
  const [loading, setLoading] = useState(true)

  const [courses, setCourses] = useState<any[]>([])
  const [webinars, setWebinars] = useState<any[]>([])

  const [usersList, setUsersList] = useState<any[]>([])
  const [allUsersMap, setAllUsersMap] = useState<Map<string, any>>(new Map())

  const [pageIndex, setPageIndex] = useState(0)
  const [pageCursors, setPageCursors] = useState<any[]>([])

  /* -------------------- LOAD CORE DATA -------------------- */

  useEffect(() => {
    setLoading(true)

    const unsubCourses = onSnapshot(
      query(collection(db, "courses"), orderBy("createdAt", "desc")),
        (snap: QuerySnapshot<DocumentData>) => {
        setCourses(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
      }
    )

    const unsubWebinars = onSnapshot(
      query(collection(db, "webinars"), orderBy("createdAt", "desc")),
        (snap: QuerySnapshot<DocumentData>) => {
        setWebinars(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
      }
    )

    const unsubUsers = onSnapshot(collection(db, "users"), (snap) => {
        const map = new Map<string, any>()
        snap.docs.forEach((d: QueryDocumentSnapshot<DocumentData>) =>
          map.set(String(d.id), { id: d.id, ...d.data() })
        )
      setAllUsersMap(map)
      setLoading(false)
    })

    return () => {
      unsubCourses()
      unsubWebinars()
      unsubUsers()
    }
  }, [])

  /* -------------------- PAGED USERS LIST -------------------- */

  useEffect(() => {
    let q: any = query(
      collection(db, "users"),
      orderBy("created_at", "desc"),
      limit(10)
    )

    if (pageIndex > 0 && pageCursors[pageIndex - 1]) {
      q = query(
        collection(db, "users"),
        orderBy("created_at", "desc"),
        startAfter(pageCursors[pageIndex - 1]),
        limit(10)
      )
    }

    const unsub = onSnapshot(q, (snap: QuerySnapshot<DocumentData>) => {
      setUsersList(snap.docs.map((d: QueryDocumentSnapshot<DocumentData>) => ({ id: d.id, ...d.data() })))
      const last = snap.docs[snap.docs.length - 1]

      setPageCursors((prev) => {
        const next = prev.slice(0, pageIndex)
        next[pageIndex] = last
        return next
      })
    })

    return () => unsub()
  }, [pageIndex])

  /* -------------------- ANALYTICS (FROM USERS) -------------------- */

  function buildCourseAnalytics(users: any[]) {
    const map = new Map<string, { count: number; last: number | null }>()

    users.forEach((u) => {
      if (!Array.isArray(u.enrolled_courses)) return

      u.enrolled_courses.forEach((c: any) => {
        if (!c.course_name) return

        const existing = map.get(c.course_name) || {
          count: 0,
          last: null,
        }

        existing.count += 1

        const ts =
          c.enrolled_at?.seconds
            ? c.enrolled_at.seconds * 1000
            : c.enrolled_at
            ? new Date(c.enrolled_at).getTime()
            : null

        if (ts && (!existing.last || ts > existing.last)) {
          existing.last = ts
        }

        map.set(c.course_name, existing)
      })
    })

    return map
  }

  const courseAnalytics = buildCourseAnalytics(
    Array.from(allUsersMap.values())
  )

  const courseData = Array.from(courseAnalytics.entries()).map(
    ([name, stat]) => ({
      name,
      count: stat.count,
    })
  )

  const maxCourse = Math.max(
    1,
    ...Array.from(courseAnalytics.values()).map((v) => v.count)
  )

  function formatTs(ts: any) {
    if (!ts) return "—"
    return format(new Date(ts), "PP p")
  }

  if (loading) {
    return (
      <>
        <Navigation />
        <div className="max-w-4xl mx-auto px-6 py-24">
          Loading analytics…
        </div>
        <Footer />
      </>
    )
  }

  /* -------------------- PIE ANALYTICS -------------------- */

  const totalUsers = allUsersMap.size

  const enrolledUsers = Array.from(allUsersMap.values()).filter(
    (u) => Array.isArray(u.enrolled_courses) && u.enrolled_courses.length > 0
  ).length

  const nonEnrolledUsers = totalUsers - enrolledUsers

  const userPieData = [
    { name: "Enrolled Users", value: enrolledUsers },
    { name: "Not Enrolled", value: nonEnrolledUsers },
  ]


  return (
    <>
      <Navigation />

      <div className="max-w-7xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-6">Admin Analytics</h1>

        {/* -------------------- CHART -------------------- */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">
            Course Enrollments
          </h2>

          <div className="p-4 bg-card rounded-lg border h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={courseData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="name"
                  angle={-30}
                  textAnchor="end"
                  height={70}
                />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count">
                  {courseData.map((_, i) => (
                    <Cell
                      key={i}
                      fill={i % 2 === 0 ? "#2563EB" : "#1E40AF"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* -------------------- PIE CHART -------------------- */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">
            User Enrollment Distribution
          </h2>

          <div className="p-4 bg-card rounded-lg border h-72 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={userPieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label
                >
                  <Cell fill="#22C55E" />
                  <Cell fill="#EF4444" />
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>


        {/* -------------------- USERS LIST -------------------- */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">Users</h2>

          <div className="space-y-2">
            {usersList.map((u) => (
              <div
                key={u.id}
                className="p-4 bg-card border rounded-lg flex justify-between"
              >
                <div>
                  <div className="font-semibold">
                    {u.name || u.displayName || "—"}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {u.email || "—"}
                  </div>
                </div>

                <div className="text-right text-sm text-muted-foreground">
                  <div>{u.role || "user"}</div>
                  <div className="text-xs">
                    {formatTs(
                      u.created_at?.seconds
                        ? u.created_at.seconds * 1000
                        : u.created_at
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex gap-3">
            <button
              onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
              disabled={pageIndex === 0}
              className="px-3 py-1 border rounded"
            >
              Previous
            </button>

            <div className="text-sm">Page {pageIndex + 1}</div>

            <button
              onClick={() => setPageIndex((p) => p + 1)}
              disabled={usersList.length < 10}
              className="px-3 py-1 border rounded"
            >
              Next
            </button>
          </div>
        </section>

        {/* -------------------- COURSE STATS -------------------- */}
        <section>
          <h2 className="text-xl font-semibold mb-4">
            Courses — registrations
          </h2>

          <div className="space-y-4">
            {courses.map((c) => {
              const stat =
                courseAnalytics.get(c.title) || { count: 0, last: null }

              const pct = Math.round((stat.count / maxCourse) * 100)

              return (
                <div
                  key={c.id}
                  className="p-4 bg-card border rounded-lg"
                >
                  <div className="font-semibold">{c.title}</div>

                  <div className="flex justify-between text-sm text-muted-foreground mt-2">
                    <span>
                      Registrations:{" "}
                      <b className="text-foreground">{stat.count}</b>
                    </span>
                    <span>Last: {formatTs(stat.last)}</span>
                  </div>

                  <div className="mt-2 h-3 bg-background rounded overflow-hidden">
                    <div
                      className="h-3 bg-primary"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      </div>

      <Footer />
    </>
  )
}