"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { HandHeart } from "lucide-react"
import { Link } from "wouter"

export default function NgoLogin() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include", // important for session cookies
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json()
      setLoading(false)

      if (!res.ok) {
        alert(data.message || "Login failed")
        return
      }

      // Redirect based on role
      if (data.user.role === "ngo") {
        window.location.href = "/ngo-dashboard"
      } else if (data.user.role === "auditor") {
        window.location.href = "/auditor-dashboard"
      } else {
        window.location.href = "/"
      }
    } catch (err) {
      console.error("Login error:", err)
      setLoading(false)
      alert("An error occurred during login.")
    }
  }

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Background gradients and orbs */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-blue-100"></div>
      <div className="absolute inset-0 bg-gradient-to-tr from-indigo-50/80 via-transparent to-blue-200/60"></div>
      <div className="absolute inset-0 bg-gradient-to-bl from-transparent via-blue-50/40 to-indigo-100/50"></div>

      <div className="absolute top-20 left-20 w-72 h-72 bg-blue-200/40 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-20 right-20 w-96 h-96 bg-indigo-200/50 rounded-full blur-3xl animate-pulse delay-1000"></div>

      <div className="max-w-md w-full relative z-10">
        <Card className="border-2 border-blue-200/60 shadow-2xl shadow-blue-500/20 bg-white/95 backdrop-blur-sm">
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-200 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-blue-500/25 border-2 border-blue-200/50">
                <HandHeart className="text-blue-600 text-3xl" />
              </div>
              <h2 className="text-3xl font-bold text-slate-800 mb-2">NGO Portal</h2>
              <p className="text-slate-600 text-lg">Access your project dashboard</p>
            </div>

            <form className="space-y-6" onSubmit={handleLogin}>
              <div>
                <Label htmlFor="ngo-email" className="block text-sm font-semibold text-slate-700 mb-3">
                  Organization Email
                </Label>
                <Input
                  type="email"
                  id="ngo-email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-12 bg-white border-2 border-blue-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-200 rounded-lg text-slate-800 placeholder-slate-400"
                  placeholder="contact@ngo-org.com"
                />
              </div>

              <div>
                <Label htmlFor="ngo-password" className="block text-sm font-semibold text-slate-700 mb-3">
                  Password
                </Label>
                <Input
                  type="password"
                  id="ngo-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-12 bg-white border-2 border-blue-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-200 rounded-lg text-slate-800 placeholder-slate-400"
                  placeholder="••••••••"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Checkbox id="remember-ngo" />
                  <Label htmlFor="remember-ngo" className="text-sm text-slate-600">
                    Keep me signed in
                  </Label>
                </div>
                <Link href="#" className="text-sm text-blue-600 hover:text-blue-800 font-medium">
                  Reset password
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full h-12 text-white font-semibold rounded-lg transition-all duration-200 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 ${
                  loading ? "opacity-50 cursor-not-allowed" : ""
                }`}
                style={{ background: "linear-gradient(135deg, #2563eb 0%, #0891b2 100%)" }}
              >
                {loading ? "Logging in..." : "Access Dashboard"}
              </button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-sm text-slate-600">
                New organization?{" "}
                <Link href="#" className="text-blue-600 hover:text-blue-800 font-medium">
                  Register here
                </Link>
              </p>
            </div>

            <div className="mt-6 text-center">
              <Link href="/" className="text-sm text-slate-500 hover:text-slate-700 font-medium">
                ← Back to Home
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
