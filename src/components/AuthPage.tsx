import React, { useState } from "react";
import { motion } from "motion/react";
import { User, Shield, Briefcase, Mail, Lock, UserCheck, Globe, Phone, CheckCircle, Info } from "lucide-react";
import api, { COUNTRIES } from "../utils/api";

interface AuthPageProps {
  onAuthSuccess: (user: any) => void;
}

export default function AuthPage({ onAuthSuccess }: AuthPageProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<"client" | "freelancer">("client");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [country, setCountry] = useState("United States");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [skills, setSkills] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/api/auth/login", { email, password });
      localStorage.setItem("workhub_token", res.data.token);
      onAuthSuccess(res.data.user);
    } catch (err: any) {
      setError(err.response?.data?.error || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!fullName || !email || !password || !confirmPassword) {
      setError("Please fill out all required fields.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const skillsArray = role === "freelancer" ? skills.split(",").map((s) => s.trim()).filter(Boolean) : [];
      const res = await api.post("/api/auth/register", {
        email,
        password,
        role,
        fullName,
        country,
        phoneNumber,
        companyName: role === "client" ? companyName : undefined,
        skills: skillsArray,
      });

      setSuccessMsg("Account created successfully!");
      setTimeout(() => {
        localStorage.setItem("workhub_token", res.data.token);
        onAuthSuccess(res.data.user);
      }, 1000);
    } catch (err: any) {
      setError(err.response?.data?.error || "Registration failed. Try a different email.");
    } finally {
      setLoading(false);
    }
  };

  const autofill = (type: "client" | "freelancer" | "admin") => {
    if (type === "client") {
      setEmail("sarah@techvanguard.com");
      setPassword("password123");
      setIsLogin(true);
    } else if (type === "freelancer") {
      setEmail("alex@rivera.dev");
      setPassword("password123");
      setIsLogin(true);
    } else {
      setEmail("admin@workhub.com");
      setPassword("admin123");
      setIsLogin(true);
    }
  };

  return (
    <div id="auth-page" className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-slate-50 dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-100">
      {/* Visual Left Sidebar */}
      <div className="hidden lg:flex lg:col-span-5 bg-[#1a1a1a] dark:bg-[#0f0f0f] p-12 text-white flex-col justify-between relative overflow-hidden border-r border-[#2e2d2a]">
        <div>
          <div className="flex items-baseline space-x-0.5 text-2xl font-serif italic tracking-tighter font-black">
            <span>WorkHub</span>
            <span className="text-indigo-400">.</span>
          </div>

          <div className="mt-16 space-y-6">
            <p className="text-[10px] uppercase tracking-[0.25em] text-indigo-400 font-semibold">Premium Talent Guild</p>
            <h2 className="text-4xl font-serif font-light leading-tight">
              Access the World's Best <span className="italic font-bold">On-Demand Talent.</span>
            </h2>
            <p className="text-slate-300 text-base font-serif italic leading-relaxed">
              Join thousands of corporations and freelance builders completing high-performance projects in web, design, analytics, and AI.
            </p>
          </div>
        </div>

        {/* Demo Accounts Panel */}
        <div className="bg-white/5 backdrop-blur-md rounded-none p-6 border border-[#2e2d2a] shadow-sm relative z-10">
          <div className="flex items-center space-x-2 text-xs font-semibold mb-3 tracking-[0.2em] text-indigo-300 uppercase">
            <Info className="w-3.5 h-3.5" />
            <span>Interactive Demo Nodes</span>
          </div>
          <p className="text-xs text-slate-400 mb-4 font-serif italic">
            Select a role profile to test our end-to-end milestone funding, delivery approval, payment release, reviews, and messaging.
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              id="autofill-client-btn"
              onClick={() => autofill("client")}
              className="text-[11px] uppercase tracking-wider bg-white text-slate-900 hover:bg-slate-100 px-2 py-2.5 rounded-none font-semibold transition flex items-center justify-center space-x-1 shadow-sm"
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>Client</span>
            </button>
            <button
              id="autofill-freelancer-btn"
              onClick={() => autofill("freelancer")}
              className="text-[11px] uppercase tracking-wider bg-white text-slate-900 hover:bg-slate-100 px-2 py-2.5 rounded-none font-semibold transition flex items-center justify-center space-x-1 shadow-sm"
            >
              <User className="w-3.5 h-3.5" />
              <span>Free</span>
            </button>
            <button
              id="autofill-admin-btn"
              onClick={() => autofill("admin")}
              className="text-[11px] uppercase tracking-wider bg-indigo-600 text-white hover:bg-indigo-500 px-2 py-2.5 rounded-none font-semibold transition flex items-center justify-center space-x-1 shadow-sm border border-indigo-600"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin</span>
            </button>
          </div>
        </div>

        <div>
          <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">© 2026 WorkHub Node. All rights reserved.</p>
        </div>
      </div>

      {/* Main Authentication Card */}
      <div className="lg:col-span-7 flex items-center justify-center p-6 md:p-12 bg-[#f8f7f4] dark:bg-[#121211]">
        <div className="w-full max-w-xl">
          {/* Logo on small screens */}
          <div className="lg:hidden flex items-baseline justify-center space-x-0.5 mb-8">
            <span className="text-2xl font-serif italic tracking-tighter font-black text-slate-900 dark:text-white">WorkHub</span>
            <span className="text-indigo-600 dark:text-indigo-400">.</span>
          </div>

          <div className="mb-8">
            <h1 id="auth-title" className="text-4xl font-serif tracking-tight text-slate-900 dark:text-white">
              {isLogin ? (
                <>Welcome back, <span className="italic">Sarah.</span></>
              ) : (
                <>Create your <span className="italic">profile.</span></>
              )}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
              {isLogin ? "Sign in to manage projects, proposals, and release payments." : "Get started with custom talent pipelines."}
            </p>
          </div>

          {/* Tab Selection */}
          <div className="flex bg-slate-200/60 dark:bg-slate-800/60 p-1 rounded-xl mb-6">
            <button
              id="login-tab-btn"
              onClick={() => { setIsLogin(true); setError(""); }}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${isLogin ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm" : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"}`}
            >
              Sign In
            </button>
            <button
              id="signup-tab-btn"
              onClick={() => { setIsLogin(false); setError(""); }}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${!isLogin ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm" : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"}`}
            >
              Register
            </button>
          </div>

          {error && (
            <div id="auth-error-alert" className="bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 p-4 rounded-xl text-sm mb-6 flex items-start space-x-2 border border-red-200/50 dark:border-red-950">
              <span className="font-bold">Error:</span>
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 p-4 rounded-xl text-sm mb-6 flex items-start space-x-2 border border-emerald-200/50 dark:border-emerald-950">
              <CheckCircle className="w-5 h-5 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Quick autofill for mobile screens */}
          <div className="lg:hidden bg-amber-50 dark:bg-slate-800 p-4 rounded-xl mb-6 border border-amber-100 dark:border-slate-700">
            <p className="text-xs font-semibold text-amber-800 dark:text-amber-300 mb-2">Autofill credentials:</p>
            <div className="flex gap-2 flex-wrap">
              <button onClick={() => autofill("client")} className="text-xs bg-amber-100 hover:bg-amber-200 text-amber-900 font-medium px-2.5 py-1 rounded">Client Account</button>
              <button onClick={() => autofill("freelancer")} className="text-xs bg-amber-100 hover:bg-amber-200 text-amber-900 font-medium px-2.5 py-1 rounded">Freelancer</button>
              <button onClick={() => autofill("admin")} className="text-xs bg-slate-200 hover:bg-slate-300 text-slate-900 font-medium px-2.5 py-1 rounded">Admin</button>
            </div>
          </div>

          <form onSubmit={isLogin ? handleLogin : handleRegister} className="space-y-4">
            {!isLogin && (
              <div className="space-y-4">
                {/* Role Toggle */}
                <div>
                  <label className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase">I am joining as a:</label>
                  <div className="grid grid-cols-2 gap-3 mt-1.5">
                    <button
                      type="button"
                      id="role-client-btn"
                      onClick={() => setRole("client")}
                      className={`flex items-center justify-center space-x-2 p-3 rounded-xl border text-sm font-semibold transition ${role === "client" ? "border-brand-600 bg-brand-50/50 dark:bg-brand-950/20 text-brand-600 dark:text-brand-400" : "border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400"}`}
                    >
                      <Briefcase className="w-4 h-4" />
                      <span>Client (Hire Talent)</span>
                    </button>
                    <button
                      type="button"
                      id="role-freelancer-btn"
                      onClick={() => setRole("freelancer")}
                      className={`flex items-center justify-center space-x-2 p-3 rounded-xl border text-sm font-semibold transition ${role === "freelancer" ? "border-brand-600 bg-brand-50/50 dark:bg-brand-950/20 text-brand-600 dark:text-brand-400" : "border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400"}`}
                    >
                      <User className="w-4 h-4" />
                      <span>Freelancer (Work & Earn)</span>
                    </button>
                  </div>
                </div>

                {/* Full Name */}
                <div>
                  <label className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase">Full Name *</label>
                  <div className="relative mt-1.5">
                    <User className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      id="fullName-input"
                      placeholder="Jane Doe"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>
                </div>

                {/* Client Company Name */}
                {role === "client" ? (
                  <div>
                    <label className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase">Company Name</label>
                    <div className="relative mt-1.5">
                      <Briefcase className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        id="companyName-input"
                        placeholder="e.g. Acme Corporation"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                      />
                    </div>
                  </div>
                ) : (
                  /* Freelancer Skills */
                  <div>
                    <label className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase">Skills (Comma separated) *</label>
                    <div className="relative mt-1.5">
                      <UserCheck className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        id="skills-input"
                        placeholder="React, TypeScript, UI/UX, Node.js"
                        required={role === "freelancer"}
                        value={skills}
                        onChange={(e) => setSkills(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                      />
                    </div>
                  </div>
                )}

                {/* Country & Phone */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase">Country</label>
                    <div className="relative mt-1.5">
                      <Globe className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                      <select
                        id="country-select"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                      >
                        {COUNTRIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase">Phone Number</label>
                    <div className="relative mt-1.5">
                      <Phone className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        id="phoneNumber-input"
                        placeholder="+1 555-0122"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Email */}
            <div>
              <label className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase">Email Address *</label>
              <div className="relative mt-1.5">
                <Mail className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  id="email-input"
                  placeholder="name@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase">Password *</label>
              <div className="relative mt-1.5">
                <Lock className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  id="password-input"
                  placeholder="••••••••"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>

            {/* Confirm Password (only for signup) */}
            {!isLogin && (
              <div>
                <label className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase">Confirm Password *</label>
                <div className="relative mt-1.5">
                  <Lock className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                  <input
                    type="password"
                    id="confirmPassword-input"
                    placeholder="••••••••"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              id="auth-submit-btn"
              disabled={loading}
              className="w-full py-3.5 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl transition shadow-md hover:shadow-lg disabled:opacity-50 mt-6 flex items-center justify-center space-x-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <span>{isLogin ? "Sign In" : "Create Professional Account"}</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
