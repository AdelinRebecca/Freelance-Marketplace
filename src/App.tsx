import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  Briefcase, ShieldCheck, Sun, Moon, LogIn, ChevronRight, Sparkles, User, Settings, LogOut,
  Globe, MessageSquare, ArrowRight, Star, Cpu, Code, HelpCircle, CheckCircle2 
} from "lucide-react";
import api from "./utils/api";
import { User as UserType } from "./types";
import LandingPage from "./components/LandingPage";
import AuthPage from "./components/AuthPage";
import ClientDashboard from "./components/ClientDashboard";
import FreelancerDashboard from "./components/FreelancerDashboard";
import AdminDashboard from "./components/AdminDashboard";

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [currentView, setCurrentView] = useState<"landing" | "auth" | "dashboard">("landing");
  const [preferredRole, setPreferredRole] = useState<"client" | "freelancer">("client");
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  // Check user session
  useEffect(() => {
    const token = localStorage.getItem("workhub_token");
    if (token) {
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      api.get("/api/auth/me")
        .then((res) => {
          setCurrentUser(res.data);
          setCurrentView("dashboard");
        })
        .catch(() => {
          localStorage.removeItem("workhub_token");
          delete api.defaults.headers.common["Authorization"];
          setCurrentView("landing");
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setCurrentView("landing");
      setLoading(false);
    }

    // Set theme
    const savedTheme = localStorage.getItem("workhub_theme") as "light" | "dark" || "light";
    setTheme(savedTheme);
    applyTheme(savedTheme);
  }, []);

  const applyTheme = (t: "light" | "dark") => {
    const root = window.document.documentElement;
    if (t === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  };

  const handleToggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    localStorage.setItem("workhub_theme", nextTheme);
    applyTheme(nextTheme);
  };

  const handleAuthSuccess = (user: UserType) => {
    setCurrentUser(user);
    setCurrentView("dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("workhub_token");
    delete api.defaults.headers.common["Authorization"];
    setCurrentUser(null);
    setCurrentView("landing");
  };

  const handleGetStarted = (role?: "client" | "freelancer") => {
    if (role) {
      setPreferredRole(role);
    }
    setCurrentView("auth");
  };

  if (loading) {
    return (
      <div id="app-loading-screen" className="h-screen w-screen flex flex-col justify-center items-center bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-serif italic tracking-tighter font-extrabold text-slate-900 dark:text-white">WorkHub.</h1>
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-slate-400 dark:text-slate-500">Establishing Secure Editorial Node</p>
        </div>
        <div className="relative w-24 h-[1px] bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div className="absolute top-0 left-0 h-full w-1/2 bg-slate-900 dark:bg-white animate-[pulse_1.5s_infinite]"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition duration-150">
      
      {/* 1. SAAS SHARED NAVIGATION BAR (ONLY shown when NOT in dashboard) */}
      {currentView !== "dashboard" && (
        <nav id="saas-header-nav" className="sticky top-0 z-40 bg-white/50 dark:bg-slate-950/50 backdrop-blur-md border-b border-slate-200 dark:border-slate-900 px-8 py-5 flex items-center justify-between">
          
          {/* Logo */}
          <div 
            onClick={() => setCurrentView("landing")}
            className="flex items-baseline space-x-0.5 text-2xl font-serif italic tracking-tighter font-black cursor-pointer select-none text-slate-900 dark:text-white"
          >
            <span>WorkHub</span>
            <span className="text-indigo-600 dark:text-indigo-400">.</span>
          </div>

          {/* Links list */}
          <div className="hidden md:flex items-center space-x-8 text-[11px] uppercase tracking-widest font-semibold text-slate-600 dark:text-slate-400">
            <button onClick={() => setCurrentView("landing")} className="hover:text-slate-900 dark:hover:text-white hover:border-b hover:border-slate-900 dark:hover:border-white pb-0.5 transition-all">Solutions</button>
            <a href="#browse-categories-anchor" className="hover:text-slate-900 dark:hover:text-white hover:border-b hover:border-slate-900 dark:hover:border-white pb-0.5 transition-all">Categories</a>
            <a href="#how-it-works-anchor" className="hover:text-slate-900 dark:hover:text-white hover:border-b hover:border-slate-900 dark:hover:border-white pb-0.5 transition-all">Escrow</a>
            <a href="#pricing-anchor" className="hover:text-slate-900 dark:hover:text-white hover:border-b hover:border-slate-900 dark:hover:border-white pb-0.5 transition-all">Pricing</a>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-6">
            {/* Theme Toggle */}
            <button 
              id="theme-toggler"
              onClick={handleToggleTheme}
              className="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition rounded-full hover:bg-slate-100 dark:hover:bg-slate-900"
              title="Toggle Light/Dark Theme"
            >
              {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            {currentView === "landing" ? (
              <>
                <button
                  id="nav-login-btn"
                  onClick={() => setCurrentView("auth")}
                  className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition px-3 py-1.5"
                >
                  Sign In
                </button>
                <button
                  id="nav-register-btn"
                  onClick={() => handleGetStarted("client")}
                  className="bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold uppercase tracking-widest px-5 py-2.5 rounded-none transition shadow-sm hidden sm:block border border-slate-900 dark:border-white"
                >
                  Join WorkHub
                </button>
              </>
            ) : (
              <button
                onClick={() => setCurrentView("landing")}
                className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 hover:text-slate-900 transition px-3 py-1.5"
              >
                Back to Home
              </button>
            )}
          </div>
        </nav>
      )}

      {/* 2. RENDERED VIEWPORT ROUTER */}
      <div className="w-full">
        {currentView === "landing" && (
          <LandingPage onGetStarted={handleGetStarted} />
        )}

        {currentView === "auth" && (
          <div className="py-10">
            <AuthPage onAuthSuccess={handleAuthSuccess} />
          </div>
        )}

        {currentView === "dashboard" && currentUser && (
          <div className="animate-fade-in">
            {currentUser.role === "client" && (
              <ClientDashboard 
                currentUser={currentUser} 
                onLogout={handleLogout}
                onNavigateToMessage={(roomId) => {}}
              />
            )}
            
            {currentUser.role === "freelancer" && (
              <FreelancerDashboard 
                currentUser={currentUser} 
                onLogout={handleLogout}
                onNavigateToMessage={(roomId) => {}}
              />
            )}

            {currentUser.role === "admin" && (
              <AdminDashboard 
                onLogout={handleLogout}
              />
            )}
          </div>
        )}
      </div>

    </div>
  );
}
