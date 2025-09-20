"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Bus } from "lucide-react"
import { Link } from "wouter"

export default function AuditorLogin() {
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
        credentials: "include", // include session cookie
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json()
      setLoading(false)

      if (!res.ok) {
        alert(data.message || "Login failed")
        return
      }

      // Redirect based on role
      if (data.user.role === "auditor") {
        window.location.href = "/auditor-dashboard"
      } else if (data.user.role === "ngo") {
        window.location.href = "/ngo-dashboard"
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
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-blue-100 via-blue-200 to-indigo-200 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Background decorations remain unchanged */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-300/60 to-cyan-400/50 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-indigo-300/55 to-blue-400/45 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }}></div>
        <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-gradient-to-r from-sky-300/50 to-blue-300/45 rounded-full blur-2xl animate-pulse" style={{ animationDelay: "2s" }}></div>
        <div className="absolute bottom-1/4 left-1/4 w-48 h-48 bg-gradient-to-l from-cyan-300/45 to-blue-300/40 rounded-lg blur-2xl animate-pulse" style={{ animationDelay: "3s" }}></div>
      </div>

      <div className="max-w-md w-full relative z-10">
        <Card className="bg-white/90 backdrop-blur-xl border-2 border-blue-300/70 shadow-2xl shadow-blue-600/30 ring-2 ring-blue-200/60">
          <CardContent className="p-10">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500/20 to-cyan-500/30 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-blue-600/30 border-2 border-blue-300/60">
                <Bus className="text-blue-700 text-3xl drop-shadow-sm" />
              </div>
              <h2 className="text-3xl font-bold text-slate-800 mb-2 drop-shadow-sm">Auditor Access</h2>
              <p className="text-slate-600 text-lg">Secure login for certified auditors</p>
            </div>

            <form className="space-y-6" onSubmit={handleLogin}>
              <div>
                <Label htmlFor="auditor-email" className="block text-sm font-semibold text-slate-700 mb-3">Email Address</Label>
                <Input
                  type="email"
                  id="auditor-email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="auditor@example.com"
                  className="w-full h-12 px-4 bg-white/80 backdrop-blur-sm border border-blue-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 transition-all duration-200 text-slate-800 placeholder-slate-500"
                />
              </div>

              <div>
                <Label htmlFor="auditor-password" className="block text-sm font-semibold text-slate-700 mb-3">Password</Label>
                <Input
                  type="password"
                  id="auditor-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-12 px-4 bg-white/80 backdrop-blur-sm border border-blue-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 transition-all duration-200 text-slate-800 placeholder-slate-500"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center space-x-3">
                  <Checkbox id="remember-auditor" />
                  <Label htmlFor="remember-auditor" className="text-sm text-slate-600 font-medium">Remember me</Label>
                </div>
                <Link href="#" className="text-sm text-blue-600 hover:text-blue-700 font-semibold">Forgot password?</Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg focus:ring-4 focus:ring-blue-400/50 transition-all duration-200 shadow-lg shadow-blue-500/30 ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-sm text-slate-600">
                Need auditor credentials? <Link href="#" className="text-blue-600 hover:text-blue-700 font-semibold">Contact admin</Link>
              </p>
            </div>

            <div className="mt-6 text-center">
              <Link href="/" className="text-sm text-slate-500 hover:text-slate-600 font-medium">← Back to Home</Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
