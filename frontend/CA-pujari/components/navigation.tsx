"use client"

import { useState, useRef, useEffect } from "react"
import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"
import { Menu, X } from "lucide-react"
import { motion } from "framer-motion"
import { ThemeToggle } from "@/components/theme-toggle"
import { useAuth } from "@/context/AuthContext"

export function Navigation() {
  const [isOpen, setIsOpen] = useState(false)
  const router = useRouter()
  const pathname = usePathname()
  const [profileOpen, setProfileOpen] = useState(false)
  const profileRef = useRef<HTMLDivElement | null>(null)
  const { signOut } = useAuth()

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!profileRef.current) return
      if (profileRef.current.contains(e.target as Node)) return
      setProfileOpen(false)
    }

    if (profileOpen) document.addEventListener("click", onClick)
    return () => document.removeEventListener("click", onClick)
  }, [profileOpen])

  async function handleLogout() {
    try {
      await signOut()
    } catch (e) {}
    router.push("/")
  }

  // derive user from AuthContext profile (reactive)
  const { profile } = useAuth()

  const navItems = [
    { label: "Home", href: "/" },
    { label: "Courses", href: "/courses" },
    { label: "Webinars", href: "/webinars" },
    { label: "Community", href: "/community" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ]

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="sticky top-0 z-50 bg-background border-b border-border"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">

          {/* Logo */}
          <button
            onClick={() => router.push("/")}
            className="flex items-center gap-3"
            aria-label="Home"
          >
            <img src="/faviconSP.png" alt="Shobha Pujari" className="h-10 w-auto" />
          </button>

          {/* Desktop Nav */}
          <div className="hidden md:flex gap-8">
            {navItems.map((item) => (
              <button
                key={item.href}
                onClick={() => router.push(item.href)}
                className="text-foreground hover:text-primary text-sm font-medium"
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Right (desktop) */}
          <div className="hidden md:flex items-center gap-4 relative">
            <ThemeToggle />
            {profile?.name && (
              <div className="px-4 py-2 bg-muted rounded-md font-semibold text-primary">Welcome {profile.name}!</div>
            )}
            {/* Profile visibility button */}
            <div ref={profileRef} className="relative">
              <button
                onClick={() => setProfileOpen((s) => !s)}
                className="flex items-center gap-2 p-1 rounded-md hover:bg-muted"
                aria-label="Profile"
              >
                <span className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-sm font-medium">{profile?.name ? profile.name.charAt(0).toUpperCase() : "U"}</span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-popover border border-border rounded-md shadow-lg z-50 p-3">
                  {profile ? (
                    <>
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">{profile.name ? profile.name.charAt(0).toUpperCase() : "U"}</div>
                          <div>
                            <div className="text-sm font-medium">{profile.name}</div>
                            <div className="text-xs text-muted-foreground">{profile.email}</div>
                          </div>
                        </div>

                      <div className="mt-3">
                        <button
                          onClick={handleLogout}
                          className="w-full text-sm text-foreground hover:text-primary text-left px-2 py-2 rounded-md"
                        >
                          Log out
                        </button>
                      </div>
                    </>
                    ) : (
                    <>
                      <div className="mt-1">
                        <Link
                          href={`/login?redirect=${encodeURIComponent(pathname || "/")}`}
                          className="w-full block px-4 py-2 bg-primary text-primary-foreground rounded-md font-semibold text-center"
                        >
                          Sign in
                        </Link>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Mobile controls: show theme toggle and menu button */}
          <div className="flex md:hidden items-center gap-2">
            <ThemeToggle />

            {/* Mobile profile button */}
            <div ref={profileRef} className="relative">
              <button
                onClick={() => setProfileOpen((s) => !s)}
                className="p-2"
                aria-label="Profile"
              >
                <span className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-sm font-medium">{profile?.name ? profile.name.charAt(0).toUpperCase() : "U"}</span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-12 w-56 bg-popover border border-border rounded-md shadow-lg z-50 p-3">
                  {profile ? (
                    <>
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">{profile.name ? profile.name.charAt(0).toUpperCase() : "U"}</div>
                        <div>
                          <div className="text-sm font-medium">{profile.name}</div>
                          <div className="text-xs text-muted-foreground">{profile.email}</div>
                        </div>
                      </div>
                      <div className="mt-3">
                        <button
                          onClick={handleLogout}
                          className="w-full text-sm text-foreground hover:text-primary text-left px-2 py-2 rounded-md"
                        >
                          Log out
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="mt-1">
                        <Link
                          href={`/login?redirect=${encodeURIComponent(pathname || "/")}`}
                          className="w-full block px-4 py-2 bg-primary text-primary-foreground rounded-md font-semibold text-center"
                        >
                          Sign in
                        </Link>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2"
              aria-label="Toggle menu"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {isOpen && (
          <div className="md:hidden pb-4 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.href}
                onClick={() => {
                  router.push(item.href)
                  setIsOpen(false)
                }}
                className="block w-full text-left px-4 py-2 hover:bg-muted rounded-lg"
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </motion.nav>
  )
}