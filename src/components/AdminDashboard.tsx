import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  Shield, Users, Briefcase, Gavel, BarChart3, Star, LogOut, CheckCircle2, AlertTriangle, 
  Trash2, ShieldCheck, UserMinus, UserCheck, RefreshCw, Layers, CreditCard, DollarSign 
} from "lucide-react";
import api from "../utils/api";
import { AdminStats, User, Project, Contract } from "../types";

interface AdminDashboardProps {
  onLogout: () => void;
}

export default function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState("analytics");
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [disputes, setDisputes] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const triggerToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const statsRes = await api.get("/api/admin/stats");
      setStats(statsRes.data);

      const usersRes = await api.get("/api/admin/users");
      setUsers(usersRes.data);

      const projRes = await api.get("/api/projects");
      setProjects(projRes.data);

      const dispRes = await api.get("/api/admin/disputes");
      setDisputes(dispRes.data);

    } catch (err) {
      console.error("Failed to fetch admin dashboard context", err);
    } finally {
      setLoading(false);
    }
  };

  // Toggle Freelancer Vetted/Verified Status
  const handleToggleVerify = async (userId: string) => {
    try {
      const res = await api.post(`/api/admin/users/${userId}/verify`);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, isVerified: res.data.isVerified } : u));
      triggerToast(`Verification status updated for ${res.data.fullName}.`);
    } catch (err) {
      triggerToast("Failed to update verification.");
    }
  };

  // Toggle User Suspended status
  const handleToggleSuspend = async (userId: string) => {
    try {
      const res = await api.post(`/api/admin/users/${userId}/suspend`);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, isSuspended: res.data.isSuspended } : u));
      triggerToast(`Account status updated: ${res.data.fullName} is now ${res.data.isSuspended ? "suspended" : "active"}.`);
    } catch (err) {
      triggerToast("Failed to modify user active status.");
    }
  };

  // Delete project listing
  const handleDeleteListing = async (projId: string) => {
    if (!window.confirm("Delete this listing from the platform? This action cannot be undone.")) return;
    try {
      await api.delete(`/api/admin/projects/${projId}`);
      setProjects(prev => prev.filter(p => p.id !== projId));
      triggerToast("Listing deleted.");
    } catch (err) {
      triggerToast("Error deleting listing.");
    }
  };

  // Dispute Arbitration Decision Release
  const handleArbitrationDecision = async (contractId: string, decision: "refund_client" | "pay_freelancer") => {
    try {
      await api.post(`/api/admin/disputes/${contractId}/resolve`, { decision });
      triggerToast(`Dispute resolved: Released funds according to instruction.`);
      fetchAdminData();
    } catch (err) {
      triggerToast("Failed to register arbitration resolution.");
    }
  };

  return (
    <div id="admin-dashboard-root" className="min-h-screen bg-slate-900 text-slate-100 flex font-sans">
      
      {/* Toast Alert */}
      {toast && (
        <div id="admin-toast" className="fixed top-6 right-6 z-50 bg-amber-500 text-slate-950 p-4 rounded-xl shadow-lg border border-amber-600 text-xs font-bold flex items-center space-x-2">
          <Shield className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* ADMIN SIDEBAR */}
      <div className="w-64 bg-[#1a1a1a] dark:bg-[#0f0f0f] text-slate-300 flex flex-col justify-between shrink-0 border-r border-[#2e2d2a]">
        <div>
          {/* Logo */}
          <div className="p-8 border-b border-[#2e2d2a] flex items-baseline space-x-0.5 text-white font-serif italic text-2xl font-black">
            <span>WorkHub</span>
            <span className="text-indigo-400">.</span>
          </div>

          <div className="p-4 border-b border-[#2e2d2a] bg-indigo-500/5 text-indigo-400 flex items-center space-x-2">
            <Shield className="w-4 h-4" />
            <span className="text-xs font-bold tracking-wider uppercase font-sans">Root Administrator</span>
          </div>

          <nav className="p-4 space-y-1 text-xs font-semibold">
            {[
              { id: "analytics", label: "Platform Metrics", icon: BarChart3 },
              { id: "users", label: "Moderator Users", icon: Users },
              { id: "projects", label: "Open Listings", icon: Briefcase },
              { id: "disputes", label: "Disputes Arbitrate", icon: Gavel },
            ].map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`admin-nav-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition ${active ? "bg-amber-500 text-slate-950 shadow-md font-bold" : "hover:bg-slate-800 hover:text-white"}`}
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
            onClick={onLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 text-xs font-semibold rounded-xl text-rose-400 hover:bg-rose-950/20 hover:text-rose-300 transition"
          >
            <LogOut className="w-4.5 h-4.5" />
            <span>Sign Out Admin</span>
          </button>
        </div>
      </div>

      {/* MAIN ADMIN WORKSPACE */}
      <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-slate-950">
        <header className="p-8 bg-slate-950 border-b border-slate-800 flex items-end justify-between shrink-0">
          <div className="space-y-1">
            <p className="text-[10px] uppercase tracking-[0.25em] font-semibold text-indigo-400">Security & Compliance Dashboard</p>
            <h1 className="text-3xl font-serif tracking-tight text-white leading-none">
              Platform Control <span className="italic">Terminal.</span>
            </h1>
          </div>
          <button 
            onClick={fetchAdminData}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition shadow-sm"
            title="Reload Server Collections"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </header>

        <main className="flex-1 p-6 space-y-6">

          {/* ======================================= */}
          {/* A. TAB: SYSTEM ANALYTICS */}
          {/* ======================================= */}
          {activeTab === "analytics" && stats && (
            <div id="admin-analytics" className="space-y-6">
              
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Total Registered Users</p>
                    <p className="text-3xl font-display font-extrabold text-white">{stats.totalUsersCount}</p>
                    <p className="text-xs text-slate-400">{stats.freelancersCount} freelancers • {stats.clientsCount} clients</p>
                  </div>
                  <span className="p-3 bg-amber-500/10 text-amber-500 rounded-xl"><Users className="w-5 h-5" /></span>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Listed Projects</p>
                    <p className="text-3xl font-display font-extrabold text-white">{stats.totalProjectsCount}</p>
                    <p className="text-xs text-slate-400">{stats.activeProjectsCount} active • {stats.completedProjectsCount} completed</p>
                  </div>
                  <span className="p-3 bg-blue-500/10 text-blue-400 rounded-xl"><Briefcase className="w-5 h-5" /></span>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Dual Escrow Comm. (5%)</p>
                    <p className="text-3xl font-display font-extrabold text-white">${stats.platformRevenue}</p>
                    <p className="text-xs text-slate-400">Total clearing commission</p>
                  </div>
                  <span className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl"><DollarSign className="w-5 h-5" /></span>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Active Disputes</p>
                    <p className="text-3xl font-display font-extrabold text-amber-500">{disputes.length}</p>
                    <p className="text-xs text-slate-400">Escrow funds locked</p>
                  </div>
                  <span className="p-3 bg-amber-500/10 text-amber-500 rounded-xl"><AlertTriangle className="w-5 h-5" /></span>
                </div>

              </div>

              {/* Graphical growth charts */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-4">
                <h3 className="font-display font-bold text-base text-white">Platform Growth Stats (Past 6 Months)</h3>
                
                <div className="flex justify-between items-end h-48 px-4 border-b border-slate-800 pt-6">
                  {stats.monthlyStats.map((item, idx) => (
                    <div key={idx} className="flex flex-col items-center space-y-2 w-12 group cursor-pointer">
                      <div className="text-[9px] bg-slate-800 text-slate-300 px-1 py-0.5 rounded opacity-0 group-hover:opacity-100 transition absolute -translate-y-8 text-center">
                        <p>Users: {item.users}</p>
                        <p>Comm: ${item.revenue}</p>
                      </div>
                      <div className="w-8 bg-amber-500/80 rounded-t-md hover:bg-amber-400 transition-all h-2/3" style={{ height: `${(item.users / stats.totalUsersCount) * 100}%` }}></div>
                      <span className="text-[10px] text-slate-400 font-medium">{item.name}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* ======================================= */}
          {/* B. TAB: USER MODERATION */}
          {/* ======================================= */}
          {activeTab === "users" && (
            <div id="admin-users" className="space-y-6">
              
              <div>
                <h3 className="font-display font-bold text-lg text-white">Registered Users Directory</h3>
                <p className="text-xs text-slate-400">Review client companies, verify vetted freelancers, or suspend accounts violating terms</p>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 uppercase tracking-wider font-bold">
                      <tr>
                        <th className="p-4">Name / Email</th>
                        <th className="p-4">Role</th>
                        <th className="p-4">Country</th>
                        <th className="p-4">Verified</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Moderations</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {users.map((u) => (
                        <tr key={u.id} className="hover:bg-slate-900/50 transition">
                          <td className="p-4">
                            <div className="font-bold text-white">{u.fullName}</div>
                            <div className="text-slate-500 text-[10px]">{u.email}</div>
                          </td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${u.role === "client" ? "bg-blue-950 text-blue-400" : u.role === "freelancer" ? "bg-emerald-950 text-emerald-400" : "bg-purple-950 text-purple-400"}`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="p-4 text-slate-400">{u.country}</td>
                          <td className="p-4">
                            {u.role === "freelancer" ? (
                              <button 
                                onClick={() => handleToggleVerify(u.id)}
                                className={`text-[10px] font-bold ${u.isVerified ? "text-emerald-400" : "text-slate-500 hover:text-emerald-400"}`}
                              >
                                {u.isVerified ? "✓ Vetted" : "Set Vetted"}
                              </button>
                            ) : "—"}
                          </td>
                          <td className="p-4">
                            <span className={`text-[10px] font-bold ${u.isSuspended ? "text-rose-500" : "text-emerald-400"}`}>
                              {u.isSuspended ? "Suspended" : "Active"}
                            </span>
                          </td>
                          <td className="p-4 text-right space-x-2">
                            <button
                              onClick={() => handleToggleSuspend(u.id)}
                              className={`px-2.5 py-1 text-[10px] font-bold rounded transition ${u.isSuspended ? "bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30" : "bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"}`}
                            >
                              {u.isSuspended ? "Unsuspend" : "Suspend"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* ======================================= */}
          {/* C. TAB: LISTINGS MODERATION */}
          {/* ======================================= */}
          {activeTab === "projects" && (
            <div id="admin-projects" className="space-y-6">
              
              <div>
                <h3 className="font-display font-bold text-lg text-white">System Open Listings</h3>
                <p className="text-xs text-slate-400">Audit current gig briefs, monitor budgets, and delete listing violations</p>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {projects.map((proj) => (
                  <div 
                    key={proj.id}
                    className="bg-slate-950 border border-slate-800 rounded-2xl p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 shadow-md"
                  >
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center space-x-2 text-[10px]">
                        <span className="text-amber-500 font-bold uppercase tracking-wider">{proj.category}</span>
                        <span className="text-slate-700">•</span>
                        <span className="text-slate-400">Client: {proj.clientName}</span>
                      </div>
                      <h4 className="font-bold text-sm text-white">{proj.title}</h4>
                      <p className="text-xs text-slate-400 leading-relaxed max-w-xl">{proj.description}</p>
                    </div>

                    <div className="flex items-center space-x-6 shrink-0 self-end sm:self-auto pt-4 sm:pt-0 border-t sm:border-t-0 border-slate-800 w-full sm:w-auto justify-between">
                      <div className="text-left sm:text-right">
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Project Value</p>
                        <p className="text-sm font-extrabold text-white">${proj.budget}</p>
                      </div>

                      <button
                        onClick={() => handleDeleteListing(proj.id)}
                        className="p-2 bg-rose-500/15 hover:bg-rose-500/35 text-rose-400 rounded-xl transition"
                        title="Delete spambot listing"
                      >
                        <Trash2 className="w-4.5 h-4.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* ======================================= */}
          {/* D. TAB: ESCROW ARBITRATION DISPUTES */}
          {/* ======================================= */}
          {activeTab === "disputes" && (
            <div id="admin-disputes" className="space-y-6">
              
              <div>
                <h3 className="font-display font-bold text-lg text-white">Compliance Disputes Suite</h3>
                <p className="text-xs text-slate-400">Review milestone deliveries under file dispute and execute compliance payouts or client refunds</p>
              </div>

              {disputes.length === 0 ? (
                <div className="bg-slate-950 border border-slate-800 p-12 rounded-2xl text-center max-w-md mx-auto">
                  <ShieldCheck className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
                  <p className="text-xs text-slate-400">Zero open arbitration disputes registered. The system is compliant.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {disputes.map((con) => (
                    <div 
                      key={con.id}
                      className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-xl"
                    >
                      <div className="p-5 bg-slate-900 border-b border-slate-800 flex justify-between items-start flex-wrap gap-4">
                        <div>
                          <span className="bg-rose-950 text-rose-400 text-[8px] font-bold px-2 py-0.5 rounded uppercase tracking-widest">Dispute Raised</span>
                          <h4 className="font-display font-bold text-base text-white mt-1.5">{con.projectTitle}</h4>
                          <p className="text-xs text-slate-400">Contractor: <span className="text-slate-200 font-semibold">{con.freelancerName}</span> • Client: <span className="text-slate-200 font-semibold">{con.clientName}</span></p>
                        </div>

                        <div className="text-left sm:text-right">
                          <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Locked Escrow Budget</p>
                          <p className="text-base font-extrabold text-white">${con.budget}</p>
                        </div>
                      </div>

                      {/* Milestones in question */}
                      <div className="p-5 space-y-4">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Milestone deliverable checklist audit</p>
                        <div className="divide-y divide-slate-800">
                          {con.milestones.map((ms) => (
                            <div key={ms.id} className="py-3 flex justify-between text-xs">
                              <div>
                                <p className="font-semibold text-white">{ms.title}</p>
                                <p className="text-[10px] text-slate-500">Status: <span className="font-bold uppercase text-amber-500">{ms.status}</span></p>
                                {ms.submissionNotes && (
                                  <div className="bg-slate-900 p-2.5 rounded border border-slate-800 text-[11px] mt-1 text-slate-400">
                                    Delivery pitch: "{ms.submissionNotes}"
                                  </div>
                                )}
                              </div>
                              <span className="font-bold text-white">${ms.amount}</span>
                            </div>
                          ))}
                        </div>

                        {/* Actions */}
                        <div className="pt-4 border-t border-slate-800 flex space-x-3">
                          <button
                            onClick={() => handleArbitrationDecision(con.id, "refund_client")}
                            className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-slate-950 font-extrabold text-xs rounded-xl shadow-md transition"
                          >
                            Execute Refund to Client
                          </button>
                          <button
                            onClick={() => handleArbitrationDecision(con.id, "pay_freelancer")}
                            className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-slate-950 font-extrabold text-xs rounded-xl shadow-md transition"
                          >
                            Release Payout to Contractor
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>
          )}

        </main>
      </div>

    </div>
  );
}
