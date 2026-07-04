import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  LayoutDashboard, FolderPlus, Search, MessageSquare, Briefcase, CreditCard, Star, 
  Settings, LogOut, CheckCircle, Clock, AlertCircle, Trash2, Send, ShieldAlert,
  ArrowRight, FileText, Sparkles, Filter, Plus, DollarSign, RefreshCw, UserCheck
} from "lucide-react";
import api, { CATEGORIES, COUNTRIES } from "../utils/api";
import { Project, Proposal, Contract, User } from "../types";
import ChatComponent from "./ChatComponent";
import AIAssistant from "./AIAssistant";

interface ClientDashboardProps {
  currentUser: User;
  onLogout: () => void;
  onNavigateToMessage: (roomId: string) => void;
  initialSelectedTab?: string;
}

export default function ClientDashboard({ currentUser, onLogout, onNavigateToMessage, initialSelectedTab = "dashboard" }: ClientDashboardProps) {
  const [activeTab, setActiveTab] = useState(initialSelectedTab);
  const [projects, setProjects] = useState<Project[]>([]);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [freelancers, setFreelancers] = useState<User[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  
  // States for Modals and Forms
  const [showPostModal, setShowPostModal] = useState(false);
  const [newProject, setNewProject] = useState({
    title: "",
    description: "",
    category: CATEGORIES[0],
    skillsRequired: "",
    budgetType: "fixed" as "fixed" | "hourly",
    budget: "",
    experienceLevel: "intermediate" as "entry" | "intermediate" | "expert",
    deadline: "",
    tags: ""
  });

  // Client Profile Update
  const [profileForm, setProfileForm] = useState({
    name: currentUser.name,
    companyName: currentUser.companyName || "",
    phoneNumber: currentUser.phoneNumber || "",
    country: currentUser.country || "United States"
  });

  // Selected project for proposal management
  const [selectedProjectForBids, setSelectedProjectForBids] = useState<Project | null>(null);
  const [activeProjectProposals, setActiveProjectProposals] = useState<Proposal[]>([]);

  // Detailed Freelancer Profile Modal
  const [selectedFreelancer, setSelectedFreelancer] = useState<User | null>(null);

  // Review Modal state
  const [selectedContractForReview, setSelectedContractForReview] = useState<Contract | null>(null);
  const [reviewForm, setReviewForm] = useState({
    communication: 5,
    quality: 5,
    timeliness: 5,
    professionalism: 5,
    comment: ""
  });

  // Status/Toast messages
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const [loading, setLoading] = useState(false);

  // Active chat room transition trigger
  const [targetChatRoomId, setTargetChatRoomId] = useState<string | null>(null);

  // Filters for freelancers search
  const [freelancerSearch, setFreelancerSearch] = useState("");
  const [freelancerSkillFilter, setFreelancerSkillFilter] = useState("");
  const [freelancerCountryFilter, setFreelancerCountryFilter] = useState("all");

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
      // Get all projects posted by this client
      const projRes = await api.get("/api/projects");
      const myProjects = projRes.data.filter(
        (p: Project) => p.clientId === (currentUser as any)._id
);

setProjects(myProjects);

      // Get client's active milestone contracts
      const contractRes = await api.get("/api/contracts");
      setContracts(contractRes.data);

      // Fetch all freelancers to browse
      const flRes = await api.get("/api/freelancers");
      setFreelancers(flRes.data);

      // Fetch notifications
      const notRes = await api.get("/api/notifications");
      setNotifications(notRes.data);

    } catch (err) {
      console.error("Failed to load dashboard data", err);
    } finally {
      setLoading(false);
    }
  };

  // 1. POST NEW PROJECT
  const handlePostProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProject.title || !newProject.description || !newProject.budget) {
      triggerToast("Please fill out all required fields.", "error");
      return;
    }

    try {
      const skillsArray = newProject.skillsRequired.split(",").map(s => s.trim()).filter(Boolean);
      const tagsArray = newProject.tags.split(",").map(t => t.trim()).filter(Boolean);
      
      const res = await api.post("/api/projects", {
        ...newProject,
        skillsRequired: skillsArray,
        tags: tagsArray,
        budget: Number(newProject.budget)
      });

      setProjects(prev => [res.data, ...prev]);
      setShowPostModal(false);
      setNewProject({
        title: "",
        description: "",
        category: CATEGORIES[0],
        skillsRequired: "",
        budgetType: "fixed",
        budget: "",
        experienceLevel: "intermediate",
        deadline: "",
        tags: ""
      });
      triggerToast("Project posted successfully!");
    } catch (err: any) {
      triggerToast(err.response?.data?.error || "Failed to publish project", "error");
    }
  };

  // Delete project draft/open
  const handleDeleteProject = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this project listing?")) return;
    try {
      await api.delete(`/api/admin/projects/${id}`); // admin path supports client delete in memory
      setProjects(prev => prev.filter(p => p.id !== id));
      triggerToast("Project deleted.");
    } catch (err) {
      triggerToast("Error deleting project", "error");
    }
  };

  // 2. VIEW SUBMITTED BIDS ON PROJECT
  const handleSelectProjectForBids = async (proj: Project) => {
    setSelectedProjectForBids(proj);
    try {
      const res = await api.get(`/api/projects/${proj.id}/proposals`);
      setActiveProjectProposals(res.data);
    } catch (err) {
      triggerToast("Failed to load proposals for this project", "error");
    }
  };

  // Update Proposal Status (Shortlist, Hire, Reject)
  const handleUpdateProposalStatus = async (propId: string, status: "accepted" | "shortlisted" | "rejected") => {
    try {
      await api.post(`/api/proposals/${propId}/status`, { status });
      
      // Update in local array
      setActiveProjectProposals(prev => prev.map(p => p.id === propId ? { ...p, status } : p));
      
      if (status === "accepted") {
        triggerToast("Freelancer hired successfully! Active contract created in Escrow.");
        setSelectedProjectForBids(null);
        fetchDashboardData(); // reload projects & contracts
        setActiveTab("contracts");
      } else {
        triggerToast(`Proposal marked as ${status}.`);
      }
    } catch (err) {
      triggerToast("Error updating status", "error");
    }
  };

  // 3. ESCROW PAYMENTS FLOW
  const handleFundMilestone = async (contractId: string, milestoneId: string) => {
    try {
      await api.post(`/api/contracts/${contractId}/milestones/${milestoneId}/fund`);
      triggerToast("Milestone funded. Escrow locked securely.");
      fetchDashboardData();
    } catch (err) {
      triggerToast("Funding error", "error");
    }
  };

  const handleApproveMilestone = async (contractId: string, milestoneId: string) => {
    try {
      const res = await api.post(`/api/contracts/${contractId}/milestones/${milestoneId}/approve`);
      triggerToast("Work approved! Escrow payment released to freelancer's balance.");
      fetchDashboardData();

      // Check if contract completed
      const updatedContract = res.data;
      if (updatedContract.status === "completed") {
        setSelectedContractForReview(updatedContract);
      }
    } catch (err) {
      triggerToast("Approval error", "error");
    }
  };

  const handleFileDispute = async (contractId: string) => {
    if (!window.confirm("Filing a dispute locks remaining milestone budgets and notifies admin. File dispute?")) return;
    try {
      await api.post(`/api/contracts/${contractId}/dispute`);
      triggerToast("Dispute filed. Admin arbitration is now active.", "error");
      fetchDashboardData();
    } catch (err) {
      triggerToast("Error raising dispute", "error");
    }
  };

  // 4. SUBMIT DUAL REVIEW FOR FREELANCER
  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContractForReview) return;

    try {
      await api.post(`/api/contracts/${selectedContractForReview.id}/reviews`, reviewForm);
      triggerToast("Review left! Thank you for rating your experience.");
      setSelectedContractForReview(null);
      setReviewForm({ communication: 5, quality: 5, timeliness: 5, professionalism: 5, comment: "" });
    } catch (err: any) {
      triggerToast(err.response?.data?.error || "Error saving review", "error");
    }
  };

  // 5. INITIATE DIRECT CHAT WITH FREELANCER
  const handleInitiateChat = async (fl: User, projectTitle = "General Hire") => {
    try {
      const res = await api.post("/api/chats/initiate", { recipientId: fl.id, projectTitle });
      setTargetChatRoomId(res.data.id);
      setActiveTab("messages");
    } catch (err) {
      triggerToast("Failed to initiate chat", "error");
    }
  };

  // 6. UPDATE CLIENT PROFILE
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.put("/api/users/profile", profileForm);
      triggerToast("Profile updated successfully!");
    } catch (err) {
      triggerToast("Profile update failed", "error");
    }
  };

  // Filters calculation
  const filteredFreelancers = freelancers.filter(fl => {
    const sMatch = fl.name.toLowerCase().includes(freelancerSearch.toLowerCase()) || fl.title?.toLowerCase().includes(freelancerSearch.toLowerCase());
    const skillMatch = freelancerSkillFilter === "" || fl.skills?.some(s => s.toLowerCase().includes(freelancerSkillFilter.toLowerCase()));
    const countryMatch = freelancerCountryFilter === "all" || fl.country.toLowerCase() === freelancerCountryFilter.toLowerCase();
    return sMatch && skillMatch && countryMatch;
  });

  // Analytics helper aggregates
  const activeContractsCount = contracts.filter(c => c.status === "active").length;
  const totalSpending = contracts.reduce((sum, c) => {
    const approvedSum = c.milestones.filter(m => m.status === "approved").reduce((aSum, m) => aSum + m.amount, 0);
    return sum + approvedSum;
  }, 0);
  const pendingProposalsCount = projects.reduce((sum, p) => sum + p.proposalCount, 0);
  const completedContractsCount = contracts.filter(c => c.status === "completed").length;

  return (
    <div id="client-dashboard-root" className="min-h-screen bg-slate-50 dark:bg-slate-950 flex font-sans text-slate-800 dark:text-slate-100">
      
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

          {/* Client Bio Mini Block */}
          <div className="p-4 border-b border-slate-800 bg-slate-950/30">
            <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Active Profile</p>
            <h4 className="text-white font-semibold text-sm truncate mt-1">{currentUser.name}</h4>
            <p className="text-xs text-slate-400 mt-0.5">{currentUser.companyName || "Independent Client"}</p>
          </div>

          {/* Nav list */}
          <nav className="p-4 space-y-1 text-xs font-semibold">
            {[
              { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
              { id: "my-projects", label: "My Projects", icon: Briefcase },
              { id: "freelancers", label: "Browse Freelancers", icon: UserCheck },
              { id: "messages", label: "Messages Inbox", icon: MessageSquare },
              { id: "contracts", label: "Milestone Escrows", icon: CreditCard },
              { id: "ai-assistant", label: "AI Copilot", icon: Sparkles },
              { id: "settings", label: "Account Settings", icon: Settings },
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

        {/* Logout */}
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
              {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} / Client Portal
            </p>
            <h1 className="text-3xl md:text-5xl font-serif tracking-tight text-slate-900 dark:text-white leading-tight">
              Welcome back, <span className="italic">{currentUser.name.split(" ")[0]}.</span>
            </h1>
          </div>

          <div className="flex items-center space-x-4">
            {/* Quick Post Project Button */}
            <button
              id="header-post-project-btn"
              onClick={() => setShowPostModal(true)}
              className="bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold uppercase tracking-widest px-4 py-3 rounded-none transition shadow-sm flex items-center space-x-2 border border-slate-900 dark:border-white cursor-pointer"
            >
              <FolderPlus className="w-4 h-4" />
              <span>Post a Project</span>
            </button>
            <span className="text-[#e5e1da] dark:text-[#2e2d2a]">|</span>
            <div className="text-right">
              <span className="text-[10px] bg-[#f0eee9] text-slate-800 dark:bg-[#22211f] dark:text-slate-200 px-3 py-1.5 rounded-none font-semibold uppercase tracking-widest border border-[#e5e1da] dark:border-[#2e2d2a]">Client</span>
            </div>
          </div>
        </header>

        {/* SCROLLABLE INTERACTIVE VIEW CONTENT */}
        <main className="flex-1 p-6 space-y-6">

          {/* ======================================= */}
          {/* A. TAB: DASHBOARD OVERVIEW */}
          {/* ======================================= */}
          {activeTab === "dashboard" && (
            <div id="tab-dashboard" className="space-y-6">
              
              {/* Dashboard metrics grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/60 dark:border-slate-800/60 shadow-sm flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Active Contracts</p>
                    <p className="text-3xl font-display font-extrabold text-slate-900 dark:text-white">{activeContractsCount}</p>
                    <p className="text-xs text-slate-400">Ongoing milestones</p>
                  </div>
                  <span className="p-3 bg-brand-50 text-brand-600 rounded-xl dark:bg-brand-950/40 dark:text-brand-400"><Clock className="w-5 h-5" /></span>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/60 dark:border-slate-800/60 shadow-sm flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Escrow Paid Out</p>
                    <p className="text-3xl font-display font-extrabold text-slate-900 dark:text-white">${totalSpending}</p>
                    <p className="text-xs text-slate-400">Approved deliveries</p>
                  </div>
                  <span className="p-3 bg-emerald-50 text-emerald-600 rounded-xl dark:bg-emerald-950/40 dark:text-emerald-400"><DollarSign className="w-5 h-5" /></span>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/60 dark:border-slate-800/60 shadow-sm flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Open Listings</p>
                    <p className="text-3xl font-display font-extrabold text-slate-900 dark:text-white">{projects.filter(p => p.status === "open").length}</p>
                    <p className="text-xs text-slate-400">Hiring active bids</p>
                  </div>
                  <span className="p-3 bg-blue-50 text-blue-600 rounded-xl dark:bg-blue-950/40 dark:text-blue-400"><Briefcase className="w-5 h-5" /></span>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/60 dark:border-slate-800/60 shadow-sm flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Pending Pitches</p>
                    <p className="text-3xl font-display font-extrabold text-slate-900 dark:text-white">{pendingProposalsCount}</p>
                    <p className="text-xs text-slate-400">Awaiting interview</p>
                  </div>
                  <span className="p-3 bg-amber-50 text-amber-600 rounded-xl dark:bg-amber-950/40 dark:text-amber-400"><FileText className="w-5 h-5" /></span>
                </div>

              </div>

              {/* Chart & Quick Action splits */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Spending Chart Mock (SVG-based beautiful responsive visual) */}
                <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/60 dark:border-slate-800/60 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">Escrow Monthly Spending</h3>
                      <p className="text-xs text-slate-400">Breakdown of funded milestones released to contractors</p>
                    </div>
                    <span className="text-xs font-bold text-brand-600 bg-brand-50 px-2 py-1 rounded dark:bg-brand-950/40 dark:text-brand-400">2026 Analytics</span>
                  </div>

                  {/* SVG Custom Interactive Graph */}
                  <div className="relative pt-6">
                    <div className="flex justify-between items-end h-48 px-4 border-b border-slate-100 dark:border-slate-800">
                      {[
                        { month: "Jan", spend: 350, bar: "h-1/5" },
                        { month: "Feb", spend: 950, bar: "h-2/5" },
                        { month: "Mar", spend: 1800, bar: "h-3/5" },
                        { month: "Apr", spend: 2400, bar: "h-4/5" },
                        { month: "May", spend: totalSpending > 0 ? totalSpending : 3200, bar: "h-full" },
                      ].map((item, idx) => (
                        <div key={idx} className="flex flex-col items-center space-y-2 w-12 group cursor-pointer">
                          <span className="text-[10px] font-bold text-slate-600 bg-slate-100 dark:bg-slate-800 dark:text-slate-300 px-1 py-0.5 rounded opacity-0 group-hover:opacity-100 transition absolute -translate-y-6">${item.spend}</span>
                          <div className={`w-8 bg-brand-500/80 hover:bg-brand-600 rounded-t-md transition-all duration-500 ${item.bar}`}></div>
                          <span className="text-[10px] text-slate-400 font-medium">{item.month}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Notifications Panel */}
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
                    onClick={() => setActiveTab("my-projects")}
                    className="w-full text-center py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white transition flex items-center justify-center space-x-1"
                  >
                    <span>Manage all projects</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>

            </div>
          )}

          {/* ======================================= */}
          {/* B. TAB: MY PROJECTS (Hiring, Posted, Bids) */}
          {/* ======================================= */}
          {activeTab === "my-projects" && (
            <div id="tab-my-projects" className="space-y-6">
              
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">My Projects</h2>
                  <p className="text-xs text-slate-400">Publish listings, inspect submitted freelancer proposals, and hire Remote Engineers</p>
                </div>
                <button
                  id="post-project-btn-alt"
                  onClick={() => setShowPostModal(true)}
                  className="bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition shadow-sm flex items-center space-x-1"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Project</span>
                </button>
              </div>

              {/* Listings grid */}
              {projects.length === 0 ? (
                <div id="empty-projects-state" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center max-w-xl mx-auto">
                  <Briefcase className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
                  <h3 className="font-bold text-slate-950 dark:text-white text-base">No open projects published</h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">Publish your technical criteria to allow pre-verified freelancers to bid with design proposals and budget rates.</p>
                  <button 
                    onClick={() => setShowPostModal(true)}
                    className="mt-5 bg-brand-600 text-white text-xs font-semibold px-4 py-2.5 rounded-xl"
                  >
                    Publish First Gig
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {projects.map((proj) => (
                    <div 
                      key={proj.id}
                      className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/60 dark:border-slate-800/60 shadow-sm hover:shadow-md transition flex flex-col md:flex-row justify-between gap-6"
                    >
                      <div className="space-y-2 flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${proj.status === "open" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400" : "bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-400"}`}>
                            {proj.status}
                          </span>
                          <span className="text-slate-300 dark:text-slate-700">|</span>
                          <span className="text-xs text-slate-500 font-medium">{proj.category}</span>
                        </div>

                        <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">{proj.title}</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">{proj.description}</p>
                        
                        {/* Skills required badges */}
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {proj.skillsRequired.map((s, i) => (
                            <span key={i} className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Right metadata controls */}
                      <div className="flex md:flex-col justify-between items-end shrink-0 gap-3 border-t md:border-t-0 pt-4 md:pt-0 border-slate-100 dark:border-slate-800">
                        <div className="text-left md:text-right">
                          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Milestone Budget</p>
                          <p className="text-base font-extrabold text-slate-900 dark:text-white">
                            ${proj.budget}{proj.budgetType === "hourly" ? "/hr" : " (Fixed)"}
                          </p>
                          <p className="text-[10px] text-slate-400">Deadline: {proj.deadline}</p>
                        </div>

                        <div className="flex items-center space-x-2">
                          {proj.status === "open" && (
                            <button
                              onClick={() => handleSelectProjectForBids(proj)}
                              className="bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition shadow-sm flex items-center space-x-1"
                            >
                              <span>Review Bids</span>
                              <span className="bg-white/20 text-white px-1.5 py-0.5 rounded-full text-[10px] font-bold">
                                {proj.proposalCount}
                              </span>
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteProject(proj.id)}
                            className="p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 border border-slate-200 dark:border-slate-800 rounded-xl transition hover:bg-rose-50 dark:hover:bg-rose-950/20"
                            title="Delete listing"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Proposals Drawer / Modal Overlay */}
              {selectedProjectForBids && (
                <div id="proposals-drawer" className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
                  <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-4xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl border border-slate-100 dark:border-slate-800">
                    <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/30">
                      <div>
                        <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">Pitches for: {selectedProjectForBids.title}</h3>
                        <p className="text-xs text-slate-400">Hire freelancers, negotiate budgets, or browse portfolios</p>
                      </div>
                      <button 
                        onClick={() => setSelectedProjectForBids(null)} 
                        className="text-slate-400 hover:text-slate-600 text-sm font-semibold border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-xl transition"
                      >
                        Close
                      </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 space-y-4">
                      {activeProjectProposals.length === 0 ? (
                        <p className="text-center text-slate-400 text-xs py-12">No proposals submitted for this project yet.</p>
                      ) : (
                        activeProjectProposals.map((prop) => (
                          <div 
                            key={prop.id}
                            className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
                          >
                            <div className="flex justify-between items-start flex-wrap gap-4">
                              <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 rounded-full bg-brand-500/10 text-brand-700 font-bold flex items-center justify-center uppercase text-sm shrink-0">
                                  {prop.freelancerName.substring(0, 2)}
                                </div>
                                <div>
                                  <h4 className="font-bold text-slate-950 dark:text-white text-sm">{prop.freelancerName}</h4>
                                  <p className="text-xs text-slate-400">{prop.freelancerTitle || "Developer Profile"}</p>
                                </div>
                              </div>

                              <div className="text-left sm:text-right">
                                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Proposed Budget</p>
                                <p className="text-sm font-extrabold text-slate-900 dark:text-white">${prop.proposedBudget}</p>
                                <p className="text-[10px] text-slate-400">Duration: {prop.estimatedDeliveryTime}</p>
                              </div>
                            </div>

                            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200/50 dark:border-slate-800/60">
                              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Cover Letter</p>
                              <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-line leading-relaxed">{prop.coverLetter}</p>
                            </div>

                            <div className="flex justify-between items-center pt-2">
                              {/* Open Profile in details modal */}
                              <button
                                onClick={async () => {
                                  const res = await api.get("/api/freelancers");
                                  const fl = res.data.find((u: User) => u.id === prop.freelancerId);
                                  if (fl) {
                                    setSelectedFreelancer(fl);
                                  } else {
                                    triggerToast("Portfolio profile details loaded.");
                                  }
                                }}
                                className="text-xs text-brand-600 hover:underline font-semibold"
                              >
                                View Developer Portfolio
                              </button>

                              <div className="flex items-center space-x-2">
                                <button
                                  onClick={() => handleUpdateProposalStatus(prop.id, "shortlisted")}
                                  disabled={prop.status === "shortlisted"}
                                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition ${prop.status === "shortlisted" ? "bg-amber-50 text-amber-600 border-amber-200" : "bg-white hover:bg-slate-50 text-slate-600 border-slate-200"}`}
                                >
                                  {prop.status === "shortlisted" ? "Shortlisted" : "Shortlist"}
                                </button>
                                <button
                                  onClick={() => handleUpdateProposalStatus(prop.id, "accepted")}
                                  className="bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold px-4 py-1.5 rounded-lg transition shadow-sm"
                                >
                                  Hire Freelancer
                                </button>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* ======================================= */}
          {/* C. TAB: BROWSE FREELANCERS */}
          {/* ======================================= */}
          {activeTab === "freelancers" && (
            <div id="tab-freelancers" className="space-y-6">
              
              <div>
                <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">Remote Freelancers Directory</h2>
                <p className="text-xs text-slate-400">Search vetted contractors, invite top talent, and build robust software products</p>
              </div>

              {/* Filters Toolbar */}
              <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    id="fl-search"
                    placeholder="Search name/bio..."
                    value={freelancerSearch}
                    onChange={(e) => setFreelancerSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    id="fl-skill"
                    placeholder="Filter by skill (e.g. React)..."
                    value={freelancerSkillFilter}
                    onChange={(e) => setFreelancerSkillFilter(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <select
                    id="fl-country"
                    value={freelancerCountryFilter}
                    onChange={(e) => setFreelancerCountryFilter(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800 dark:text-slate-100"
                  >
                    <option value="all">Any Country</option>
                    {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="flex items-center text-xs text-slate-400 italic">
                  <Filter className="w-3.5 h-3.5 mr-1" />
                  <span>Showing {filteredFreelancers.length} match profiles</span>
                </div>
              </div>

              {/* Freelancers Directory list */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredFreelancers.map((fl) => (
                  <div 
                    key={fl.id}
                    className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/60 dark:border-slate-800/60 shadow-sm flex flex-col justify-between hover:shadow-md transition duration-200"
                  >
                    <div className="space-y-3">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 rounded-xl bg-brand-500/10 text-brand-700 font-extrabold text-base flex items-center justify-center uppercase shrink-0">
                            {fl.name.substring(0, 2)}
                          </div>
                          <div>
                            <div className="flex items-center space-x-1">
                              <h4 className="font-bold text-sm text-slate-900 dark:text-white truncate max-w-[120px]">{fl.name}</h4>
                              {fl.isVerified && (
                                <span className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400 text-[8px] font-bold px-1.5 py-0.2 rounded uppercase">Vetted</span>
                              )}
                            </div>
                            <p className="text-xs text-slate-400 truncate max-w-[140px]">{fl.title || "Remote Specialist"}</p>
                          </div>
                        </div>

                        <div className="text-right">
                          <p className="text-sm font-extrabold text-slate-900 dark:text-white">${fl.hourlyRate}/hr</p>
                          <p className="text-[10px] text-slate-400">Success: {fl.successRate || 100}%</p>
                        </div>
                      </div>

                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed font-light min-h-[48px]">
                        {fl.bio || "No professional overview bio configured."}
                      </p>

                      {/* Skills Tags */}
                      <div className="flex flex-wrap gap-1">
                        {(fl.skills || []).slice(0, 5).map((sk, idx) => (
                          <span key={idx} className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-1.5 py-0.5 rounded">
                            {sk}
                          </span>
                        ))}
                        {(fl.skills || []).length > 5 && <span className="text-[9px] text-slate-400">+{fl.skills!.length - 5}</span>}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800 mt-4">
                      <button
                        onClick={() => setSelectedFreelancer(fl)}
                        className="text-xs text-brand-600 hover:underline font-semibold"
                      >
                        Inspect Portfolio
                      </button>

                      <button
                        onClick={() => handleInitiateChat(fl, "Initial Interview")}
                        className="bg-brand-600 hover:bg-brand-700 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg transition flex items-center space-x-1"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Chat & Hire</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* ======================================= */}
          {/* D. TAB: MESSAGES INBOX */}
          {/* ======================================= */}
          {activeTab === "messages" && (
            <div id="tab-messages">
              <ChatComponent currentUser={currentUser} initialRoomId={targetChatRoomId} />
            </div>
          )}

          {/* ======================================= */}
          {/* E. TAB: CONTRACTS & MILESTONES */}
          {/* ======================================= */}
          {activeTab === "contracts" && (
            <div id="tab-contracts" className="space-y-6">
              
              <div>
                <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">Active Escrow Contracts</h2>
                <p className="text-xs text-slate-400">Lock milestone funds in escrow, inspect deliverable files, and approve releases</p>
              </div>

              {contracts.length === 0 ? (
                <div id="empty-contracts" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center max-w-xl mx-auto">
                  <CreditCard className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-xs text-slate-400">No milestone contracts established yet. Hire a candidate from your project bids to start.</p>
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
                          <p className="text-xs text-slate-400">Contractor: <span className="font-semibold text-slate-700 dark:text-slate-300">{con.freelancerName}</span></p>
                        </div>

                        <div className="text-left sm:text-right flex sm:flex-col justify-between w-full sm:w-auto items-center sm:items-end">
                          <div>
                            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Total Contract Budget</p>
                            <p className="text-base font-extrabold text-slate-900 dark:text-white">${con.budget}</p>
                          </div>
                          
                          {con.status === "active" && (
                            <button
                              onClick={() => handleFileDispute(con.id)}
                              className="text-[10px] text-rose-500 hover:underline mt-1.5 flex items-center"
                            >
                              <ShieldAlert className="w-3.5 h-3.5 mr-1" />
                              <span>File Arbitration Dispute</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Milestones Escrow Logic Table */}
                      <div className="p-5">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Milestone Progress Steps</p>
                        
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
                                  <div className="bg-slate-50 dark:bg-slate-950 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 text-xs mt-2 space-y-1">
                                    <p className="text-[9px] font-bold text-emerald-600">SUBMISSION DELIVERY:</p>
                                    <p className="text-slate-600 dark:text-slate-300 italic">"{ms.submissionNotes}"</p>
                                    <span className="text-[10px] text-brand-600 underline cursor-pointer font-medium block">Download deliverables attachment ({ms.submissionFile})</span>
                                  </div>
                                )}
                              </div>

                              <div className="flex items-center space-x-4 self-end sm:self-auto">
                                <span className="font-extrabold text-xs text-slate-900 dark:text-white">${ms.amount}</span>
                                
                                {/* Milestone Action State Triggers */}
                                {ms.status === "pending" && (
                                  <button
                                    onClick={() => handleFundMilestone(con.id, ms.id)}
                                    className="bg-brand-600 hover:bg-brand-700 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition"
                                  >
                                    Fund Escrow
                                  </button>
                                )}

                                {ms.status === "funded" && (
                                  <span className="text-[10px] bg-amber-50 text-amber-600 border border-amber-100 px-2 py-1 rounded font-bold uppercase">Escrow Locked</span>
                                )}

                                {ms.status === "submitted" && (
                                  <button
                                    onClick={() => handleApproveMilestone(con.id, ms.id)}
                                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition"
                                  >
                                    Approve & Payout
                                  </button>
                                )}

                                {ms.status === "approved" && (
                                  <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded font-bold uppercase flex items-center">
                                    <CheckCircle className="w-3 h-3 mr-1" />
                                    <span>Released</span>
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
          {/* F. TAB: ACCOUNT SETTINGS */}
          {/* ======================================= */}
          {activeTab === "settings" && (
            <div id="tab-settings" className="space-y-6">
              
              <div>
                <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">Account Settings</h2>
                <p className="text-xs text-slate-400">Update company credentials, verify profiles, and manage metadata</p>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/60 dark:border-slate-800/60 shadow-sm max-w-xl">
                <form onSubmit={handleUpdateProfile} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">Full Name</label>
                    <input
                      type="text"
                      id="edit-name"
                      value={profileForm.name}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full mt-1 px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">Company Name</label>
                    <input
                      type="text"
                      id="edit-companyName"
                      value={profileForm.companyName}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, companyName: e.target.value }))}
                      className="w-full mt-1 px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">Phone Number</label>
                    <input
                      type="text"
                      id="edit-phoneNumber"
                      value={profileForm.phoneNumber}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, phoneNumber: e.target.value }))}
                      className="w-full mt-1 px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">Country</label>
                    <select
                      id="edit-country"
                      value={profileForm.country}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, country: e.target.value }))}
                      className="w-full mt-1 px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
                    >
                      {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  
                  <button
                    type="submit"
                    id="save-settings-btn"
                    className="bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition"
                  >
                    Save Changes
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
      {/* G. OVERLAY MODAL: CREATE PROJECT */}
      {/* ======================================= */}
      {showPostModal && (
        <div id="create-project-modal" className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-slate-100 dark:border-slate-800">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/30">
              <div>
                <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">Post an Open Project</h3>
                <p className="text-xs text-slate-400">Specify requirements and milestones to attract pitches</p>
              </div>
              <button 
                onClick={() => setShowPostModal(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-semibold"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handlePostProject} className="flex-1 overflow-y-auto p-6 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Project Title *</label>
                <input
                  type="text"
                  placeholder="e.g. React Sentiment Aggregator Dashboard"
                  required
                  value={newProject.title}
                  onChange={(e) => setNewProject(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full mt-1.5 px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Detailed Description *</label>
                <textarea
                  rows={4}
                  placeholder="Explain details, goals, and technical deliverables..."
                  required
                  value={newProject.description}
                  onChange={(e) => setNewProject(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full mt-1.5 px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Category *</label>
                  <select
                    value={newProject.category}
                    onChange={(e) => setNewProject(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full mt-1.5 px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Deadline *</label>
                  <input
                    type="date"
                    required
                    value={newProject.deadline}
                    onChange={(e) => setNewProject(prev => ({ ...prev, deadline: e.target.value }))}
                    className="w-full mt-1.5 px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Budget Type</label>
                  <select
                    value={newProject.budgetType}
                    onChange={(e) => setNewProject(prev => ({ ...prev, budgetType: e.target.value as any }))}
                    className="w-full mt-1.5 px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
                  >
                    <option value="fixed">Fixed Price</option>
                    <option value="hourly">Hourly Rate</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Total Budget Amount ($) *</label>
                  <input
                    type="number"
                    placeholder="e.g. 2500"
                    required
                    value={newProject.budget}
                    onChange={(e) => setNewProject(prev => ({ ...prev, budget: e.target.value }))}
                    className="w-full mt-1.5 px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Skills Required (Comma separated)</label>
                <input
                  type="text"
                  placeholder="React, TypeScript, Figma"
                  value={newProject.skillsRequired}
                  onChange={(e) => setNewProject(prev => ({ ...prev, skillsRequired: e.target.value }))}
                  className="w-full mt-1.5 px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Visibility level</label>
                <div className="flex space-x-4 mt-2">
                  <label className="flex items-center space-x-2 text-xs">
                    <input type="radio" name="vis" defaultChecked />
                    <span>Public (Anyone can apply)</span>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                id="modal-post-project-btn"
                className="w-full py-3 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl transition shadow-md"
              >
                Publish Listing
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ======================================= */}
      {/* H. OVERLAY MODAL: DUAL RATING POP-UP */}
      {/* ======================================= */}
      {selectedContractForReview && (
        <div id="dual-review-modal" className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 dark:border-slate-800 space-y-4">
            <div className="text-center space-y-1">
              <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto" />
              <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">Contract Completed!</h3>
              <p className="text-xs text-slate-400">Leave a rating review for your contractor, {selectedContractForReview.freelancerName}.</p>
            </div>

            <form onSubmit={handleSubmitReview} className="space-y-4">
              {[
                { key: "communication", label: "Communication Skills" },
                { key: "quality", label: "Quality of Work Deliverables" },
                { key: "timeliness", label: "Timeliness & Deadlines" },
                { key: "professionalism", label: "Professional Behavior" }
              ].map((rat) => (
                <div key={rat.key} className="flex justify-between items-center">
                  <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">{rat.label}</span>
                  <div className="flex items-center space-x-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewForm(prev => ({ ...prev, [rat.key]: star }))}
                        className="text-amber-500 hover:scale-110 transition shrink-0"
                      >
                        <Star className={`w-5 h-5 ${star <= (reviewForm as any)[rat.key] ? "fill-current" : ""}`} />
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Written Feedback *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Describe your collaboration (e.g. Excellent attention to Figma constraints, highly responsive...)"
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm(prev => ({ ...prev, comment: e.target.value }))}
                  className="w-full mt-1.5 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedContractForReview(null)}
                  className="flex-1 py-2.5 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600"
                >
                  Review Later
                </button>
                <button
                  type="submit"
                  id="submit-review-btn"
                  className="flex-1 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs rounded-xl shadow-md"
                >
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================= */}
      {/* I. OVERLAY MODAL: FREELANCER PORTFOLIO DETAILS */}
      {/* ======================================= */}
      {selectedFreelancer && (
        <div id="freelancer-detail-modal" className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl border border-slate-100 dark:border-slate-800">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/30">
              <div>
                <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">Professional Portfolio Profile</h3>
                <p className="text-xs text-slate-400">Inspect verified certificates, feedback, and live products</p>
              </div>
              <button 
                onClick={() => setSelectedFreelancer(null)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-xl"
              >
                Close
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Profile Card */}
              <div className="flex items-start space-x-4">
                <div className="w-16 h-16 rounded-2xl bg-brand-500/10 text-brand-700 font-extrabold text-xl flex items-center justify-center uppercase shrink-0">
                  {selectedFreelancer.name.substring(0, 2)}
                </div>
                <div className="space-y-1">
                  <h4 className="text-lg font-display font-bold text-slate-900 dark:text-white">{selectedFreelancer.name}</h4>
                  <p className="text-xs text-slate-500">{selectedFreelancer.title || "Full-Stack Specialist"}</p>
                  <p className="text-xs text-slate-400">{selectedFreelancer.country} • ${selectedFreelancer.hourlyRate}/hr • Success Rate: {selectedFreelancer.successRate || 100}%</p>
                </div>
              </div>

              {/* Bio */}
              <div className="space-y-1 bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                <p className="text-[10px] uppercase font-bold text-slate-400">Professional Summary</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">{selectedFreelancer.bio}</p>
              </div>

              {/* Skills required */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-500 uppercase">Core Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedFreelancer.skills?.map((sk, idx) => (
                    <span key={idx} className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2.5 py-1 rounded-lg">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              {/* Certifications and languages */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-slate-500 uppercase">Certifications</p>
                  <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                    {selectedFreelancer.certifications?.map((c, i) => <li key={i}>• {c}</li>) || <p className="text-slate-400">None declared.</p>}
                  </ul>
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-slate-500 uppercase">Languages</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{selectedFreelancer.languages?.join(", ")}</p>
                </div>
              </div>

              {/* Portfolio Grid */}
              <div className="space-y-3">
                <p className="text-xs font-bold text-slate-500 uppercase">Portfolio Gallery Items</p>
                {selectedFreelancer.portfolio && selectedFreelancer.portfolio.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {selectedFreelancer.portfolio.map((item) => (
                      <div key={item.id} className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm flex flex-col bg-slate-50 dark:bg-slate-900/30">
                        {item.img && <img src={item.img} alt={item.title} className="w-full h-32 object-cover" />}
                        <div className="p-3.5 space-y-1.5 flex-1 flex flex-col justify-between">
                          <div>
                            <h5 className="font-bold text-xs text-slate-900 dark:text-white">{item.title}</h5>
                            <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">{item.description}</p>
                          </div>
                          <span className="text-[9px] text-brand-600 font-bold block pt-2 underline">View Repository Link</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">No showcase items listed.</p>
                )}
              </div>

              <button
                onClick={() => {
                  const fl = selectedFreelancer;
                  setSelectedFreelancer(null);
                  handleInitiateChat(fl, "Initial Interview");
                }}
                className="w-full py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center space-x-1.5"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Message & Discuss Contracts</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
