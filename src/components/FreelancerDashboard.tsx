import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  LayoutDashboard, Search, FileText, Briefcase, User, CreditCard, MessageSquare, 
  Settings, LogOut, CheckCircle, Clock, AlertCircle, DollarSign, Filter, Star, 
  ArrowRight, FolderPlus, Upload, ExternalLink, Send, ShieldAlert, Plus, Trash2, Sparkles 
} from "lucide-react";
import api, { CATEGORIES, COUNTRIES } from "../utils/api";
import { Project, Proposal, Contract, User as UserType } from "../types";
import ChatComponent from "./ChatComponent";
import AIAssistant from "./AIAssistant";

interface FreelancerDashboardProps {
  currentUser: UserType;
  onLogout: () => void;
  onNavigateToMessage: (roomId: string) => void;
}

export default function FreelancerDashboard({ currentUser, onLogout, onNavigateToMessage }: FreelancerDashboardProps) {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [projects, setProjects] = useState<Project[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);

  // Search & Filter state for Browse Gigs
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [budgetFilter, setBudgetFilter] = useState("");
  const [experienceFilter, setExperienceFilter] = useState("all");

  // Selected job for detailed apply
  const [selectedJob, setSelectedJob] = useState<Project | null>(null);
  const [proposalForm, setProposalForm] = useState({
    coverLetter: "",
    proposedBudget: "",
    estimatedDeliveryTime: "10 days"
  });

  // Settings profile form
  const [profileForm, setProfileForm] = useState({
    title: currentUser.title || "",
    bio: currentUser.bio || "",
    hourlyRate: currentUser.hourlyRate || 45,
    skills: currentUser.skills?.join(", ") || "",
    availabilityStatus: currentUser.availabilityStatus || "available"
  });

  // Portfolio items states
  const [portfolioItems, setPortfolioItems] = useState<any[]>(currentUser.portfolio || []);
  const [showAddPortfolio, setShowAddPortfolio] = useState(false);
  const [newPortfolio, setNewPortfolio] = useState({
    title: "",
    description: "",
    tech: "",
    img: ""
  });

  // Active contract deliverable submission state
  const [selectedContractForSubmit, setSelectedContractForSubmit] = useState<{ cId: string; mId: string } | null>(null);
  const [submissionNotes, setSubmissionNotes] = useState("");

  // Toast / Status notify
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const triggerToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Get all projects listed on platform
      const projRes = await api.get("/api/projects");
      setProjects(projRes.data);

      // Get freelancer's own proposals
      const propRes = await api.get("/api/proposals/my");
      setProposals(propRes.data);

      // Get freelancer's ongoing milestone contracts
      const contractRes = await api.get("/api/contracts");
      setContracts(contractRes.data);

      // Fetch alerts
      const notRes = await api.get("/api/notifications");
      setNotifications(notRes.data);

    } catch (err) {
      console.error("Error loading dashboard data", err);
    } finally {
      setLoading(false);
    }
  };

  // 1. SUBMIT PROJECT PROPOSAL (APPLY)
  const handleSubmitProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;

    if (!proposalForm.coverLetter || !proposalForm.proposedBudget) {
      triggerToast("Please enter a cover letter and proposed budget.", "error");
      return;
    }

    try {
      const res = await api.post(`/api/projects/${selectedJob.id}/proposal`, {
        coverLetter: proposalForm.coverLetter,
        proposedBudget: Number(proposalForm.proposedBudget),
        estimatedDeliveryTime: proposalForm.estimatedDeliveryTime
      });

      setProposals(prev => [res.data, ...prev]);
      triggerToast("Your professional proposal has been submitted! Chat thread established with client.");
      setSelectedJob(null);
      setProposalForm({ coverLetter: "", proposedBudget: "", estimatedDeliveryTime: "10 days" });
      fetchDashboardData();
      setActiveTab("my-applications");
    } catch (err: any) {
      triggerToast(err.response?.data?.error || "Failed to submit proposal", "error");
    }
  };

  // 2. SUBMIT DELIVERABLE FOR FUNDED MILESTONE
  const handleDeliverMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContractForSubmit || !submissionNotes.trim()) return;

    const { cId, mId } = selectedContractForSubmit;
    try {
      await api.post(`/api/contracts/${cId}/milestones/${mId}/submit`, {
        submissionNotes,
        submissionFile: "completed_source_code.zip"
      });

      triggerToast("Deliverable submitted! Client has been notified to inspect and release escrow.");
      setSelectedContractForSubmit(null);
      setSubmissionNotes("");
      fetchDashboardData();
    } catch (err) {
      triggerToast("Submission delivery failed", "error");
    }
  };

  // 3. MANAGE PORTFOLIO ITEMS
  const handleAddPortfolioItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPortfolio.title || !newPortfolio.description) return;

    const newItem = {
      id: "p_" + Math.random().toString(36).substring(2, 9),
      title: newPortfolio.title,
      description: newPortfolio.description,
      tech: newPortfolio.tech.split(",").map(s => s.trim()).filter(Boolean),
      img: newPortfolio.img || "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=600&q=80"
    };

    const updatedPortfolio = [...portfolioItems, newItem];
    setPortfolioItems(updatedPortfolio);

    try {
      // Save to user profile on server
      await api.put("/api/users/profile", { portfolio: updatedPortfolio });
      triggerToast("Portfolio item published successfully!");
      setShowAddPortfolio(false);
      setNewPortfolio({ title: "", description: "", tech: "", img: "" });
    } catch (err) {
      triggerToast("Error saving portfolio", "error");
    }
  };

  const handleDeletePortfolioItem = async (id: string) => {
    const updated = portfolioItems.filter(p => p.id !== id);
    setPortfolioItems(updated);
    try {
      await api.put("/api/users/profile", { portfolio: updated });
      triggerToast("Portfolio item deleted.");
    } catch (err) {
      triggerToast("Error updating portfolio", "error");
    }
  };

  // 4. UPDATE USER SETTINGS PROFILE
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const skillsArray = profileForm.skills.split(",").map(s => s.trim()).filter(Boolean);
      await api.put("/api/users/profile", {
        title: profileForm.title,
        bio: profileForm.bio,
        hourlyRate: Number(profileForm.hourlyRate),
        skills: skillsArray,
        availabilityStatus: profileForm.availabilityStatus
      });
      triggerToast("Profile settings synced!");
    } catch (err) {
      triggerToast("Update failed", "error");
    }
  };

  // Advanced Job filters
  const filteredJobs = projects.filter(proj => {
    if (proj.status !== "open") return false;
    const titleMatch = proj.title.toLowerCase().includes(searchQuery.toLowerCase()) || proj.description.toLowerCase().includes(searchQuery.toLowerCase());
    const categoryMatch = categoryFilter === "all" || proj.category === categoryFilter;
    const experienceMatch = experienceFilter === "all" || proj.experienceLevel === experienceFilter;
    const budgetMatch = !budgetFilter || proj.budget >= Number(budgetFilter);
    return titleMatch && categoryMatch && experienceMatch && budgetMatch;
  });

  return (
    <div id="freelancer-dashboard-root" className="min-h-screen bg-slate-50 dark:bg-slate-950 flex font-sans text-slate-800 dark:text-slate-100">
      
      {/* Toast Notifier */}
      {toast && (
        <div id="toast-notify" className={`fixed top-6 right-6 z-50 p-4 rounded-xl shadow-lg border text-xs font-semibold flex items-center space-x-2 transition ${toast.type === "success" ? "bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/90 dark:border-emerald-800 dark:text-emerald-300" : "bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/90 dark:border-rose-800 dark:text-rose-300"}`}>
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{toast.msg}</span>
        </div>
      )}

      {/* SIDEBAR NAVIGATION */}
      <div className="w-64 bg-slate-900 text-slate-300 flex flex-col justify-between shrink-0">
        <div>
          {/* Logo */}
          <div className="p-6 border-b border-slate-800 flex items-center space-x-2 text-white font-display font-extrabold text-lg">
            <span className="bg-brand-600 px-2 py-1 rounded text-white text-lg font-black">W</span>
            <span>WorkHub</span>
          </div>

          {/* Profile Mini Block */}
          <div className="p-4 border-b border-slate-800 bg-slate-950/30">
            <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Contractor Active</p>
            <h4 className="text-white font-semibold text-sm truncate mt-1">{currentUser.name}</h4>
            <p className="text-xs text-slate-400 mt-0.5">{profileForm.title || "Remote Freelancer"}</p>
          </div>

          {/* Navigation links */}
          <nav className="p-4 space-y-1 text-xs font-semibold">
            {[
              { id: "dashboard", label: "Dashboard Hub", icon: LayoutDashboard },
              { id: "browse-jobs", label: "Browse Projects", icon: Briefcase },
              { id: "my-applications", label: "My Proposals", icon: FileText },
              { id: "contracts", label: "Active Contracts", icon: CreditCard },
              { id: "portfolio", label: "Portfolio Items", icon: FolderPlus },
              { id: "messages", label: "Chat Inbox", icon: MessageSquare },
              { id: "ai-assistant", label: "AI Copilot", icon: Sparkles },
              { id: "settings", label: "Profile Settings", icon: User },
            ].map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition ${active ? "bg-brand-600 text-white shadow-md" : "hover:bg-slate-800 hover:text-white"}`}
                >
                  <item.icon className="w-4.5 h-4.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sign out */}
        <div className="p-4 border-t border-slate-800">
          <button
            id="nav-logout"
            onClick={onLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 text-xs font-semibold rounded-xl text-rose-400 hover:bg-rose-950/30 hover:text-rose-300 transition"
          >
            <LogOut className="w-4.5 h-4.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* MAIN CONTAINER */}
      <div className="flex-1 flex flex-col h-screen overflow-y-auto">
        
        {/* Header toolbar */}
        <header className="p-8 bg-white/50 dark:bg-slate-950/50 backdrop-blur-sm border-b border-slate-200 dark:border-slate-900 flex flex-col md:flex-row md:items-end justify-between gap-4 shrink-0">
          <div className="space-y-1">
            <p className="text-[10px] uppercase tracking-[0.25em] font-semibold text-slate-400 dark:text-slate-500">
              {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} / Contractor Suite
            </p>
            <h1 className="text-3xl md:text-5xl font-serif tracking-tight text-slate-900 dark:text-white leading-tight">
              Welcome back, <span className="italic">{currentUser.name.split(" ")[0]}.</span>
            </h1>
          </div>

          <div className="flex items-center space-x-4">
            <span className="text-xs bg-[#f0eee9] dark:bg-[#22211f] text-slate-800 dark:text-slate-200 px-3 py-1.5 rounded-none font-semibold uppercase tracking-widest border border-[#e5e1da] dark:border-[#2e2d2a]">
              Availability: <span className="text-emerald-600 dark:text-emerald-400 font-bold capitalize">{profileForm.availabilityStatus}</span>
            </span>
            <span className="text-[#e5e1da] dark:text-[#2e2d2a]">|</span>
            <span className="text-[10px] bg-[#f0eee9] text-slate-800 dark:bg-[#22211f] dark:text-slate-200 px-3 py-1.5 rounded-none font-semibold uppercase tracking-widest border border-[#e5e1da] dark:border-[#2e2d2a]">Freelancer</span>
          </div>
        </header>

        {/* SCROLLABLE INTERACTIVE MAIN VIEW */}
        <main className="flex-1 p-6 space-y-6">

          {/* ======================================= */}
          {/* A. TAB: DASHBOARD HUB */}
          {/* ======================================= */}
          {activeTab === "dashboard" && (
            <div id="tab-dashboard" className="space-y-6">
              
              {/* Metrics Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/60 dark:border-slate-800/60 shadow-sm flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Total Balance Earned</p>
                    <p className="text-3xl font-display font-extrabold text-slate-900 dark:text-white">${currentUser.earnings || 0}</p>
                    <p className="text-xs text-slate-400">Cleared through escrow</p>
                  </div>
                  <span className="p-3 bg-emerald-50 text-emerald-600 rounded-xl dark:bg-emerald-950/40 dark:text-emerald-400"><DollarSign className="w-5 h-5" /></span>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/60 dark:border-slate-800/60 shadow-sm flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Active Contracts</p>
                    <p className="text-3xl font-display font-extrabold text-slate-900 dark:text-white">{contracts.filter(c => c.status === "active").length}</p>
                    <p className="text-xs text-slate-400">Development ongoing</p>
                  </div>
                  <span className="p-3 bg-brand-50 text-brand-600 rounded-xl dark:bg-brand-950/40 dark:text-brand-400"><Briefcase className="w-5 h-5" /></span>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/60 dark:border-slate-800/60 shadow-sm flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Success Rate</p>
                    <p className="text-3xl font-display font-extrabold text-slate-900 dark:text-white">{currentUser.successRate || 100}%</p>
                    <p className="text-xs text-slate-400">Rating: {currentUser.rating || 5.0} ★</p>
                  </div>
                  <span className="p-3 bg-amber-50 text-amber-600 rounded-xl dark:bg-amber-950/40 dark:text-amber-400"><Star className="w-5 h-5 fill-current" /></span>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/60 dark:border-slate-800/60 shadow-sm flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Pitches Submitted</p>
                    <p className="text-3xl font-display font-extrabold text-slate-900 dark:text-white">{proposals.length}</p>
                    <p className="text-xs text-slate-400">Open applications</p>
                  </div>
                  <span className="p-3 bg-blue-50 text-blue-600 rounded-xl dark:bg-blue-950/40 dark:text-blue-400"><FileText className="w-5 h-5" /></span>
                </div>

              </div>

              {/* Chart splits */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Visual Earnings Chart */}
                <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/60 dark:border-slate-800/60 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">Earnings History</h3>
                      <p className="text-xs text-slate-400">Consolidated balance withdrawn by month</p>
                    </div>
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded dark:bg-emerald-950/40 dark:text-emerald-400">Active Balance</span>
                  </div>

                  <div className="relative pt-6">
                    <div className="flex justify-between items-end h-48 px-4 border-b border-slate-100 dark:border-slate-800">
                      {[
                        { month: "Jan", amt: 1200, bar: "h-1/5" },
                        { month: "Feb", amt: 2200, bar: "h-2/5" },
                        { month: "Mar", amt: 4800, bar: "h-3/5" },
                        { month: "Apr", amt: 6500, bar: "h-4/5" },
                        { month: "May", amt: (currentUser.earnings || 1200), bar: "h-full" },
                      ].map((item, idx) => (
                        <div key={idx} className="flex flex-col items-center space-y-2 w-12 group cursor-pointer">
                          <span className="text-[10px] font-bold text-slate-600 bg-slate-100 dark:bg-slate-800 dark:text-slate-300 px-1 py-0.5 rounded opacity-0 group-hover:opacity-100 transition absolute -translate-y-6">${item.amt}</span>
                          <div className={`w-8 bg-emerald-500/80 hover:bg-emerald-600 rounded-t-md transition-all duration-500 ${item.bar}`}></div>
                          <span className="text-[10px] text-slate-400 font-medium">{item.month}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Notifications Alert List */}
                <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/60 dark:border-slate-800/60 shadow-sm space-y-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                      <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">Workspace Alerts</h3>
                      <button 
                        onClick={async () => {
                          await api.post("/api/notifications/read");
                          fetchDashboardData();
                        }}
                        className="text-[10px] text-brand-600 hover:underline"
                      >
                        Mark read
                      </button>
                    </div>

                    <div className="space-y-4 mt-4 max-h-64 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="text-xs text-slate-400 text-center py-10">No new workspace updates.</p>
                      ) : (
                        notifications.map((not) => (
                          <div key={not.id} className={`p-3 rounded-xl border text-xs leading-relaxed ${not.isRead ? "border-slate-100 dark:border-slate-800/40 opacity-75" : "border-brand-100 bg-brand-50/20 dark:border-brand-950/20 dark:bg-brand-950/10"}`}>
                            <p className="font-bold text-slate-900 dark:text-white">{not.title}</p>
                            <p className="text-slate-500 dark:text-slate-400 mt-0.5">{not.message}</p>
                            <span className="text-[9px] text-slate-400 block mt-1">{new Date(not.createdAt).toLocaleDateString()}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <button 
                    onClick={() => setActiveTab("browse-jobs")}
                    className="w-full text-center py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white transition flex items-center justify-center space-x-1"
                  >
                    <span>Browse Open Gigs</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>

            </div>
          )}

          {/* ======================================= */}
          {/* B. TAB: BROWSE PROJECTS / JOBS */}
          {/* ======================================= */}
          {activeTab === "browse-jobs" && (
            <div id="tab-browse-jobs" className="space-y-6">
              
              <div>
                <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">Active Open Gigs</h2>
                <p className="text-xs text-slate-400">Browse live briefs, filter budgets, and submit covers to match with businesses</p>
              </div>

              {/* Filters Toolbar */}
              <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    id="job-search"
                    placeholder="Search titles, tags..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <select
                    id="job-category"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800 dark:text-slate-100"
                  >
                    <option value="all">Any Category</option>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <input
                    type="number"
                    id="job-budget"
                    placeholder="Minimum Budget ($)..."
                    value={budgetFilter}
                    onChange={(e) => setBudgetFilter(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <select
                    id="job-experience"
                    value={experienceFilter}
                    onChange={(e) => setExperienceFilter(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800 dark:text-slate-100"
                  >
                    <option value="all">Any Experience Level</option>
                    <option value="entry">Entry Level</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="expert">Expert / Senior</option>
                  </select>
                </div>
              </div>

              {/* Jobs list */}
              {filteredJobs.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 p-12 text-center rounded-2xl border border-slate-200 dark:border-slate-800 text-xs text-slate-400">
                  No open projects match current filter constraints.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredJobs.map((job) => {
                    const hasApplied = proposals.some(p => p.projectId === job.id);
                    return (
                      <div 
                        key={job.id}
                        className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/60 dark:border-slate-800/60 shadow-sm hover:shadow-md transition flex flex-col md:flex-row justify-between gap-6"
                      >
                        <div className="space-y-2 flex-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            <span className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-500 px-2 py-0.5 rounded font-bold uppercase tracking-wider">{job.category}</span>
                            <span className="text-slate-300 dark:text-slate-700">•</span>
                            <span className="text-xs text-slate-400">Client: <span className="font-medium text-slate-700 dark:text-slate-300">{job.clientName}</span></span>
                          </div>

                          <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">{job.title}</h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-3">{job.description}</p>
                          
                          {/* Tags */}
                          <div className="flex flex-wrap gap-1.5 pt-2">
                            {job.skillsRequired.map((s, i) => (
                              <span key={i} className="text-[10px] bg-brand-50 dark:bg-brand-950/20 text-brand-700 dark:text-brand-400 px-2.5 py-0.5 rounded-md font-medium">
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Right side budget metrics */}
                        <div className="flex md:flex-col justify-between items-end shrink-0 gap-4 border-t md:border-t-0 pt-4 md:pt-0 border-slate-100 dark:border-slate-800">
                          <div className="text-left md:text-right">
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Estimated Budget</p>
                            <p className="text-lg font-extrabold text-slate-900 dark:text-white">${job.budget}</p>
                            <p className="text-[10px] text-slate-400 capitalize">Experience: {job.experienceLevel}</p>
                          </div>

                          <button
                            onClick={() => setSelectedJob(job)}
                            disabled={hasApplied}
                            className={`w-full md:w-auto text-xs font-bold px-5 py-2.5 rounded-xl shadow-sm transition ${hasApplied ? "bg-slate-100 text-slate-400 cursor-not-allowed dark:bg-slate-800" : "bg-brand-600 hover:bg-brand-700 text-white"}`}
                          >
                            {hasApplied ? "Pitch Submitted" : "Apply to Job"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

            </div>
          )}

          {/* ======================================= */}
          {/* C. TAB: MY APPLICATIONS */}
          {/* ======================================= */}
          {activeTab === "my-applications" && (
            <div id="tab-my-applications" className="space-y-6">
              
              <div>
                <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">Submitted Gigs Proposals</h2>
                <p className="text-xs text-slate-400">Track responses, shortlisted status updates, and invitations</p>
              </div>

              {proposals.length === 0 ? (
                <div id="empty-proposals" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center max-w-xl mx-auto">
                  <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-xs text-slate-400">You haven't submitted any job applications yet. Open "Browse Projects" to bid on active listings.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {proposals.map((prop) => (
                    <div 
                      key={prop.id}
                      className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/60 dark:border-slate-800/60 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                    >
                      <div className="space-y-1">
                        <h4 className="font-bold text-slate-950 dark:text-white text-sm">{prop.projectTitle}</h4>
                        <p className="text-xs text-slate-400">Proposed Budget: <span className="font-bold text-slate-700 dark:text-slate-300">${prop.proposedBudget}</span> • Duration: {prop.estimatedDeliveryTime}</p>
                        <p className="text-xs text-slate-500 line-clamp-1 italic mt-1.5">"{prop.coverLetter}"</p>
                      </div>

                      <div className="shrink-0">
                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${prop.status === "pending" ? "bg-amber-100 text-amber-800 dark:bg-amber-950/30" : prop.status === "shortlisted" ? "bg-blue-100 text-blue-800 dark:bg-blue-950/30" : prop.status === "accepted" ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-500"}`}>
                          {prop.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>
          )}

          {/* ======================================= */}
          {/* D. TAB: ACTIVE CONTRACTS */}
          {/* ======================================= */}
          {activeTab === "contracts" && (
            <div id="tab-contracts" className="space-y-6">
              
              <div>
                <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">Ongoing Contracts Workspace</h2>
                <p className="text-xs text-slate-400">Review funded escrows, document completed progress, and submit files for payout clearance</p>
              </div>

              {contracts.length === 0 ? (
                <div id="empty-contracts" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center max-w-xl mx-auto">
                  <CreditCard className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-xs text-slate-400">No active milestone contracts established. Clients will initiate a contract when they accept your proposal pitch.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {contracts.map((con) => (
                    <div 
                      key={con.id}
                      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm overflow-hidden"
                    >
                      {/* Contract Header */}
                      <div className="p-5 bg-slate-50 dark:bg-slate-900/30 border-b border-slate-100 dark:border-slate-800 flex justify-between items-start flex-wrap gap-4">
                        <div>
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${con.status === "active" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400" : con.status === "completed" ? "bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-emerald-400" : "bg-rose-100 text-rose-800"}`}>
                            Contract {con.status}
                          </span>
                          <h3 className="font-display font-bold text-base text-slate-900 dark:text-white mt-1.5">{con.projectTitle}</h3>
                          <p className="text-xs text-slate-400">Client: <span className="font-semibold text-slate-700 dark:text-slate-300">{con.clientName}</span></p>
                        </div>

                        <div className="text-left sm:text-right">
                          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Agreed Contract Value</p>
                          <p className="text-base font-extrabold text-slate-900 dark:text-white">${con.budget}</p>
                        </div>
                      </div>

                      {/* Milestones Escrow Logic Table */}
                      <div className="p-5">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Milestones Deliverables Checklist</p>
                        
                        <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
                          {con.milestones.map((ms) => (
                            <div key={ms.id} className="py-4 flex flex-col sm:flex-row justify-between gap-4 items-start sm:items-center">
                              <div className="space-y-1">
                                <div className="flex items-center space-x-2">
                                  <h4 className="font-semibold text-xs text-slate-900 dark:text-white">{ms.title}</h4>
                                  <span className="text-slate-300">•</span>
                                  <span className="text-[10px] text-slate-400 font-bold">Due: {ms.dueDate}</span>
                                </div>
                                {ms.submissionNotes && (
                                  <p className="text-xs text-slate-400 italic">Delivered: "{ms.submissionNotes}"</p>
                                )}
                              </div>

                              <div className="flex items-center space-x-4 self-end sm:self-auto">
                                <span className="font-extrabold text-xs text-slate-900 dark:text-white">${ms.amount}</span>
                                
                                {/* Milestone Action State Triggers */}
                                {ms.status === "pending" && (
                                  <span className="text-[10px] text-slate-400 font-semibold italic">Awaiting Client funding</span>
                                )}

                                {ms.status === "funded" && (
                                  <button
                                    onClick={() => setSelectedContractForSubmit({ cId: con.id, mId: ms.id })}
                                    className="bg-brand-600 hover:bg-brand-700 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition"
                                  >
                                    Submit Work
                                  </button>
                                )}

                                {ms.status === "submitted" && (
                                  <span className="text-[10px] bg-amber-50 text-amber-600 border border-amber-100 px-2 py-1 rounded font-bold uppercase">Pending Approval</span>
                                )}

                                {ms.status === "approved" && (
                                  <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded font-bold uppercase flex items-center">
                                    <CheckCircle className="w-3.5 h-3.5 mr-1" />
                                    <span>Cleared & Paid</span>
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>
          )}

          {/* ======================================= */}
          {/* E. TAB: PORTFOLIO GALLERY ITEMS */}
          {/* ======================================= */}
          {activeTab === "portfolio" && (
            <div id="tab-portfolio" className="space-y-6">
              
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">Portfolio Showcases</h2>
                  <p className="text-xs text-slate-400">Add past projects, Figma prototypes, or Github repos to prove your execution skills</p>
                </div>
                <button
                  id="add-portfolio-btn"
                  onClick={() => setShowAddPortfolio(true)}
                  className="bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition shadow-sm flex items-center space-x-1"
                >
                  <Plus className="w-4 h-4" />
                  <span>Publish Item</span>
                </button>
              </div>

              {portfolioItems.length === 0 ? (
                <p className="text-center text-slate-400 text-xs py-10">No showcases published yet.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {portfolioItems.map((item) => (
                    <div key={item.id} className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between">
                      {item.img && <img src={item.img} alt={item.title} className="w-full h-36 object-cover" />}
                      <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                        <div>
                          <h4 className="font-bold text-sm text-slate-900 dark:text-white">{item.title}</h4>
                          <p className="text-xs text-slate-500 mt-1 line-clamp-3 leading-relaxed">{item.description}</p>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {(item.tech || []).map((t: string, i: number) => (
                              <span key={i} className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-1.5 py-0.5 rounded">{t}</span>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800 mt-4">
                          <span className="text-[10px] text-brand-600 underline cursor-pointer">Live URL link</span>
                          <button 
                            onClick={() => handleDeletePortfolioItem(item.id)}
                            className="text-slate-400 hover:text-rose-500 p-1"
                          >
                            <Trash2 className="w-4.5 h-4.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>
          )}

          {/* ======================================= */}
          {/* F. TAB: MESSAGES INBOX */}
          {/* ======================================= */}
          {activeTab === "messages" && (
            <div id="tab-messages">
              <ChatComponent currentUser={currentUser} />
            </div>
          )}

          {/* ======================================= */}
          {/* G. TAB: PROFILE SETTINGS */}
          {/* ======================================= */}
          {activeTab === "settings" && (
            <div id="tab-settings" className="space-y-6">
              
              <div>
                <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">Profile settings</h2>
                <p className="text-xs text-slate-400">Configure your gig title, professional biography bio, hourly rates, and skills</p>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/60 dark:border-slate-800/60 shadow-sm max-w-xl">
                <form onSubmit={handleUpdateProfile} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">Professional Gig Title *</label>
                    <input
                      type="text"
                      id="fl-edit-title"
                      value={profileForm.title}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, title: e.target.value }))}
                      className="w-full mt-1 px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">Biography (Bio Summary) *</label>
                    <textarea
                      rows={4}
                      id="fl-edit-bio"
                      value={profileForm.bio}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, bio: e.target.value }))}
                      className="w-full mt-1 px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">Hourly Rate ($/hr) *</label>
                    <input
                      type="number"
                      id="fl-edit-hourlyRate"
                      value={profileForm.hourlyRate}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, hourlyRate: Number(e.target.value) }))}
                      className="w-full mt-1 px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">Skills (Comma separated) *</label>
                    <input
                      type="text"
                      id="fl-edit-skills"
                      value={profileForm.skills}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, skills: e.target.value }))}
                      className="w-full mt-1 px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">Availability Status</label>
                    <select
                      id="fl-edit-status"
                      value={profileForm.availabilityStatus}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, availabilityStatus: e.target.value }))}
                      className="w-full mt-1 px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
                    >
                      <option value="available">Available to Hire</option>
                      <option value="busy">Busy / Working</option>
                      <option value="unavailable">Unavailable</option>
                    </select>
                  </div>
                  
                  <button
                    type="submit"
                    id="save-settings-btn"
                    className="bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition"
                  >
                    Save settings
                  </button>
                </form>
              </div>

            </div>
          )}

          {/* ======================================= */}
          {/* AI ASSISTANT CO-PILOT TAB */}
          {/* ======================================= */}
          {activeTab === "ai-assistant" && (
            <AIAssistant currentUser={currentUser} />
          )}

        </main>
      </div>

      {/* ======================================= */}
      {/* H. OVERLAY MODAL: SUBMIT DELIVERABLE */}
      {/* ======================================= */}
      {selectedContractForSubmit && (
        <div id="submit-work-modal" className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 dark:border-slate-800 space-y-4">
            <div>
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">Submit Milestone Handoff</h3>
              <p className="text-xs text-slate-400">Review files and provide documentation notes for Client release authorization</p>
            </div>

            <form onSubmit={handleDeliverMilestone} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase font-mono">Submission notes & delivery remarks *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Paste GitHub links, documentation markdown, or design Figma files..."
                  value={submissionNotes}
                  onChange={(e) => setSubmissionNotes(e.target.value)}
                  className="w-full mt-1.5 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
              </div>

              <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-xl text-[11px] text-slate-500 flex items-center space-x-2 border border-slate-200 dark:border-slate-700">
                <Upload className="w-4 h-4 shrink-0 text-brand-600" />
                <span>Simulated zip package attachment will be automatically uploaded (completed_source_code.zip).</span>
              </div>

              <div className="flex space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedContractForSubmit(null)}
                  className="flex-1 py-2.5 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="deliverable-submit-btn"
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-md"
                >
                  Submit Deliverable
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================= */}
      {/* I. OVERLAY MODAL: PROJECT DETAILS APPLIER */}
      {/* ======================================= */}
      {selectedJob && (
        <div id="job-apply-modal" className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl border border-slate-100 dark:border-slate-800">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/30">
              <div>
                <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">Submit Proposal</h3>
                <p className="text-xs text-slate-400">Write an introductory pitch and set your bidding parameters</p>
              </div>
              <button 
                onClick={() => setSelectedJob(null)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                Cancel
              </button>
            </div>

            <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/40">
              <h4 className="font-bold text-xs text-slate-400 uppercase tracking-wider mb-1">Target Job Description</h4>
              <h5 className="font-bold text-sm text-slate-950 dark:text-white">{selectedJob.title}</h5>
              <p className="text-xs text-slate-500 mt-1 max-h-32 overflow-y-auto leading-relaxed">{selectedJob.description}</p>
            </div>

            <form onSubmit={handleSubmitProposal} className="flex-1 overflow-y-auto p-6 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Cover Letter *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Explain why you are the perfect engineer for this scope. Highlight relevant React, Node, or AI deliverables..."
                  value={proposalForm.coverLetter}
                  onChange={(e) => setProposalForm(prev => ({ ...prev, coverLetter: e.target.value }))}
                  className="w-full mt-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Your Bidding Budget ($) *</label>
                  <input
                    type="number"
                    required
                    placeholder={`e.g. ${selectedJob.budget}`}
                    value={proposalForm.proposedBudget}
                    onChange={(e) => setProposalForm(prev => ({ ...prev, proposedBudget: e.target.value }))}
                    className="w-full mt-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-brand-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Estimated delivery duration</label>
                  <select
                    value={proposalForm.estimatedDeliveryTime}
                    onChange={(e) => setProposalForm(prev => ({ ...prev, estimatedDeliveryTime: e.target.value }))}
                    className="w-full mt-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="3 days">3 Days</option>
                    <option value="7 days">7 Days</option>
                    <option value="10 days">10 Days</option>
                    <option value="15 days">15 Days</option>
                    <option value="25 days">25 Days</option>
                    <option value="45 days">45 Days</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                id="submit-proposal-btn"
                className="w-full py-3.5 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl shadow-md transition"
              >
                Submit Pitch Proposal
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ======================================= */}
      {/* J. OVERLAY MODAL: CREATE PORTFOLIO */}
      {/* ======================================= */}
      {showAddPortfolio && (
        <div id="add-portfolio-modal" className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 dark:border-slate-800 space-y-4">
            <div>
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">Publish Portfolio Showcase</h3>
              <p className="text-xs text-slate-400">Highlight a previously completed live app or library</p>
            </div>

            <form onSubmit={handleAddPortfolioItem} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Showcase Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Decentralized DeFi Widget"
                  value={newPortfolio.title}
                  onChange={(e) => setNewPortfolio(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full mt-1.5 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Summary Description *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Explain the technical layout, technologies, and client results..."
                  value={newPortfolio.description}
                  onChange={(e) => setNewPortfolio(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full mt-1.5 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Technologies Used (Comma separated)</label>
                <input
                  type="text"
                  placeholder="React, Tailwind, D3.js"
                  value={newPortfolio.tech}
                  onChange={(e) => setNewPortfolio(prev => ({ ...prev, tech: e.target.value }))}
                  className="w-full mt-1.5 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Cover Image link URL</label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/..."
                  value={newPortfolio.img}
                  onChange={(e) => setNewPortfolio(prev => ({ ...prev, img: e.target.value }))}
                  className="w-full mt-1.5 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddPortfolio(false)}
                  className="flex-1 py-2.5 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="submit-portfolio-btn"
                  className="flex-1 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs rounded-xl shadow-md"
                >
                  Publish Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
