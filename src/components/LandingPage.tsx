import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  Code, Laptop, Palette, Cpu, Database, Video, Film, Edit, Megaphone, Search, 
  ShieldCheck, CreditCard, MessageSquare, Target, UserCheck, BarChart, Star, Globe, ArrowRight,
  Sparkles, Check, CheckCircle2, User, Mail, DollarSign
} from "lucide-react";
import { CATEGORIES } from "../utils/api";

interface LandingPageProps {
  onGetStarted: (preferredRole?: "client" | "freelancer") => void;
}

export default function LandingPage({ onGetStarted }: LandingPageProps) {
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "yearly">("monthly");

  const features = [
    { icon: ShieldCheck, title: "Verified Freelancers", desc: "Every professional goes through a structured portfolio audit and verify check.", color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20" },
    { icon: CreditCard, title: "Secure Escrow", desc: "Funds are locked safely in milestone escrow. Release only when satisfied.", color: "text-blue-500 bg-blue-50 dark:bg-blue-950/20" },
    { icon: MessageSquare, title: "Real-Time Chat", desc: "Collaborate instantly with full history, receipts, typing indicator, and attachments.", color: "text-purple-500 bg-purple-50 dark:bg-purple-950/20" },
    { icon: Target, title: "Smart Job Matching", desc: "AI ranking suggests matches tailored to your specific budget and skillset.", color: "text-amber-500 bg-amber-50 dark:bg-amber-950/20" },
    { icon: UserCheck, title: "Portfolio Showcases", desc: "Inspect live links, Figma layouts, video samples, and verified client feedback.", color: "text-pink-500 bg-pink-50 dark:bg-pink-950/20" },
    { icon: BarChart, title: "Project Tracking", desc: "Set granular milestone deliverables, funding terms, due dates, and statuses.", color: "text-indigo-500 bg-indigo-50 dark:bg-indigo-950/20" },
    { icon: Star, title: "Double Reviews", desc: "Clients and freelancers rate communication, timeliness, and code quality.", color: "text-rose-500 bg-rose-50 dark:bg-rose-950/20" },
    { icon: Globe, title: "Global Opportunities", desc: "Accept contracts, hire developers, and run payouts from 120+ supported countries.", color: "text-cyan-500 bg-cyan-50 dark:bg-cyan-950/20" },
  ];

  // Map category icons
  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case "Web Development": return Code;
      case "Mobile Apps": return Laptop;
      case "UI/UX Design": return Palette;
      case "Graphic Design": return Palette;
      case "AI & Machine Learning": return Cpu;
      case "Data Science": return Database;
      case "Video Editing": return Video;
      case "Animation": return Film;
      case "Content Writing": return Edit;
      case "Digital Marketing": return Megaphone;
      default: return Sparkles;
    }
  };

  const categoriesData = CATEGORIES.map((cat, idx) => ({
    name: cat,
    icon: getCategoryIcon(cat),
    freelancers: 420 + (idx * 28),
    projects: 15 + (idx * 4)
  }));

  const testimonials = [
    { name: "Sarah Jenkins", role: "CEO, TechVanguard Corp", text: "Finding Alex Rivera on WorkHub was a game changer. We built our customer sentiment pipeline in 3 weeks, funded via secure milestones. 10/10 platform experience!", rating: 5, avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80" },
    { name: "Alex Rivera", role: "Full Stack Engineer", text: "WorkHub has the cleanest UI of any marketplace. Escrow protection gives me confidence, and clients actually respect my budget. I've earned $45k this year here.", rating: 5, avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80" },
    { name: "Chloe Chen", role: "Product Designer", text: "The real-time workspace chat and granular milestones make tracking client revisions effortless. Highly recommended for premium designers.", rating: 5, avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80" }
  ];

  const pricingTiers = [
    {
      name: "Starter Lite",
      price: 0,
      desc: "Perfect for exploring talent or testing side ideas.",
      features: [
        "Create 2 open projects / month",
        "Basic proposal applications",
        "Escrow payment system protection",
        "Standard client support desk",
      ],
      button: "Start Free",
      popular: false,
    },
    {
      name: "Enterprise Pro Client",
      price: billingPeriod === "monthly" ? 49 : 39,
      desc: "For fast-scaling teams hiring multiple contractors.",
      features: [
        "Unlimited project creations",
        "Priority premium matching tags",
        "Verified profile screening badges",
        "Featured listings on Browse page",
        "Dedicated corporate manager account",
      ],
      button: "Upgrade to Pro Client",
      popular: true,
    },
    {
      name: "Pro Freelancer Boost",
      price: billingPeriod === "monthly" ? 19 : 15,
      desc: "Boost your search rank and pitch on any active gig.",
      features: [
        "Unlimited proposal pitches",
        "Featured Profile in search lists",
        "2% lower platform processing commission",
        "Advanced job success analytics tools",
        "Early access to newly posted budget gigs",
      ],
      button: "Unlock Freelancer Boost",
      popular: false,
    },
  ];

  return (
    <div id="landing-container" className="bg-slate-50 dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-100 overflow-x-hidden">
      
      {/* 1. HERO SECTION */}
      <section className="relative pt-24 pb-20 md:pt-32 md:pb-28 overflow-hidden bg-[#fcfbf9] dark:bg-[#121211] border-b border-[#e5e1da] dark:border-[#2e2d2a]">
        <div className="absolute inset-0">
          {/* Subtle light paper background overlays */}
          <div className="absolute top-1/4 left-1/12 w-96 h-96 rounded-full bg-slate-200/20 dark:bg-slate-800/10 blur-3xl animate-pulse-slow"></div>
          <div className="absolute bottom-1/4 right-1/12 w-96 h-96 rounded-full bg-indigo-500/5 blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-6 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center space-x-2 bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-none text-xs font-semibold uppercase tracking-widest border border-slate-200 dark:border-slate-800">
              <Sparkles className="w-4 h-4 text-slate-900 dark:text-white" />
              <span>Milestone Escrow Active</span>
            </div>

            <h1 id="landing-hero-title" className="text-5xl md:text-7xl font-serif font-medium tracking-tight text-slate-900 dark:text-white leading-[1.05]">
              Hire Top <span className="italic">Talent.</span> <br />
              Find <span className="italic font-bold text-indigo-600 dark:text-indigo-400">Meaningful Work.</span>
            </h1>

            <p className="text-slate-600 dark:text-slate-400 text-base md:text-lg font-serif leading-relaxed max-w-2xl italic">
              Connect businesses with skilled freelancers across web development, design, AI, writing, marketing, video editing, and more. All protected by granular milestone contracts.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button
                id="hero-find-talent-btn"
                onClick={() => onGetStarted("client")}
                className="bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 px-8 py-4 rounded-none font-semibold uppercase tracking-widest text-xs transition-all shadow-sm flex items-center justify-center space-x-2 group border border-slate-900 dark:border-white"
              >
                <span>Find Talent</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>
              <button
                id="hero-find-work-btn"
                onClick={() => onGetStarted("freelancer")}
                className="bg-transparent hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-900 dark:text-white px-8 py-4 rounded-none font-semibold uppercase tracking-widest text-xs border border-slate-300 dark:border-slate-700 transition shadow-sm flex items-center justify-center space-x-2"
              >
                <span>Find Work</span>
              </button>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-6 pt-8 border-t border-slate-200 dark:border-slate-800 max-w-lg">
              <div>
                <p className="text-2xl md:text-3xl font-display font-bold text-slate-900 dark:text-white">12k+</p>
                <p className="text-xs text-slate-500 uppercase tracking-wider mt-1">Active Gigs</p>
              </div>
              <div>
                <p className="text-2xl md:text-3xl font-display font-bold text-slate-900 dark:text-white">99.4%</p>
                <p className="text-xs text-slate-500 uppercase tracking-wider mt-1">Success Rate</p>
              </div>
              <div>
                <p className="text-2xl md:text-3xl font-display font-bold text-slate-900 dark:text-white">$4.2M</p>
                <p className="text-xs text-slate-500 uppercase tracking-wider mt-1">Paid to Date</p>
              </div>
            </div>
          </div>

          {/* Right Visual Mesh Canvas Mockup */}
          <div className="lg:col-span-5 relative">
            <div className="relative z-10 space-y-4">
              
              {/* Floating Freelancer Profile Card */}
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="glass-panel rounded-2xl p-5 shadow-xl border border-white/20 dark:border-white/5 flex items-start space-x-4 max-w-sm ml-auto mr-12"
              >
                <img 
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80" 
                  alt="Developer Avatar" 
                  className="w-12 h-12 rounded-xl object-cover"
                />
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-sm">Alex Rivera</h4>
                    <span className="text-xs bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded font-bold uppercase tracking-wider">Verified</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Senior Full-Stack Engineer</p>
                  <div className="flex items-center space-x-2 pt-1">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">$85/hr</span>
                    <span className="text-slate-300 dark:text-slate-700">•</span>
                    <div className="flex items-center text-amber-500">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span className="text-xs font-semibold ml-0.5">4.9 (18 reviews)</span>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Floating Escrow Status Card */}
              <motion.div 
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="glass-panel rounded-2xl p-5 shadow-xl border border-white/20 dark:border-white/5 max-w-xs relative"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Milestone Escrow</span>
                  <CheckCircle2 className="w-5 h-5 text-brand-600" />
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs font-light">Project: <span className="font-semibold">AI Sentiment Dashboard</span></p>
                  <p className="text-xl font-display font-extrabold text-slate-950 dark:text-white">$4,500.00</p>
                  <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden mt-2">
                    <div className="bg-brand-600 h-full w-2/3"></div>
                  </div>
                  <p className="text-[10px] text-slate-500 text-right pt-1">Milestone 2/3 - Funded</p>
                </div>
              </motion.div>

              {/* Connecting abstract graphics */}
              <div className="absolute top-1/2 left-1/4 -z-10 w-4/5 h-[2px] bg-gradient-to-r from-brand-500 to-indigo-500 opacity-20"></div>

            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURES SECTION */}
      <section id="features" className="py-20 max-w-7xl mx-auto px-6">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl md:text-4xl font-display font-extrabold text-slate-900 dark:text-white">
            Designed for Enterprise Reliability and Freelance Freedom.
          </h2>
          <p className="text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            From the initial project brief to continuous releases and direct payouts, we automate security at every junction.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feat, idx) => (
            <div 
              key={idx}
              className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/60 dark:border-slate-800/60 shadow-sm hover:shadow-md transition duration-300 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${feat.color}`}>
                  <feat.icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-lg text-slate-900 dark:text-white">{feat.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-light leading-relaxed">{feat.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. CATEGORIES SECTION */}
      <section id="categories" className="py-20 bg-slate-100 dark:bg-slate-900/40 border-y border-slate-200/50 dark:border-slate-800/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div className="space-y-2">
              <h2 className="text-3xl font-display font-extrabold text-slate-900 dark:text-white">
                Find Professionals Across Key Fields
              </h2>
              <p className="text-slate-600 dark:text-slate-300">
                Instantly source experts with pre-audited portfolios and client scores.
              </p>
            </div>
            <button
              onClick={() => onGetStarted("client")}
              className="text-brand-600 dark:text-brand-400 font-semibold text-sm hover:underline flex items-center space-x-1"
            >
              <span>Explore all {CATEGORIES.length} sub-categories</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {categoriesData.map((cat, idx) => (
              <div 
                key={idx}
                onClick={() => onGetStarted("client")}
                className="bg-white dark:bg-slate-900/60 hover:bg-slate-50 dark:hover:bg-slate-900 p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 cursor-pointer shadow-sm transition hover:-translate-y-1 duration-200 flex items-center space-x-4"
              >
                <div className="w-10 h-10 rounded-lg bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center shrink-0">
                  <cat.icon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-slate-900 dark:text-white truncate max-w-[140px]">{cat.name}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">{cat.projects} active gigs</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. HOW IT WORKS split section */}
      <section id="how-it-works" className="py-20 max-w-7xl mx-auto px-6">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl md:text-4xl font-display font-extrabold text-slate-900 dark:text-white">
            Simple, Transparent Collaboration
          </h2>
          <p className="text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
            Whether posting a budget or bidding to earn, we keep instructions visual and payouts fully protected.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          
          {/* CLIENT FLOW */}
          <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-6 shadow-sm">
            <div className="flex items-center space-x-3 pb-4 border-b border-slate-100 dark:border-slate-800">
              <span className="p-2.5 bg-blue-500/10 text-blue-600 rounded-xl font-bold text-sm">FOR CLIENTS</span>
              <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white">Build Your Core Product</h3>
            </div>

            <div className="space-y-6">
              {[
                { step: "1", title: "Post a Project", desc: "Define your technical scope, categories, and estimated milestone budgets." },
                { step: "2", title: "Receive & Compare Proposals", desc: "Compare pitch letters, ratings, delivery times, and bid prices." },
                { step: "3", title: "Fund Milestone Escrow", desc: "Hire the perfect freelancer and fund Milestone 1 to lock escrow safety." },
                { step: "4", title: "Approve Work & Review", desc: "Inspect work deliveries, release milestone funds, and leave dual reviews." },
              ].map((item, idx) => (
                <div key={idx} className="flex space-x-4 items-start">
                  <span className="w-8 h-8 rounded-full bg-blue-500/10 text-blue-600 font-extrabold text-sm flex items-center justify-center shrink-0 mt-0.5">
                    {item.step}
                  </span>
                  <div>
                    <h4 className="font-semibold text-slate-900 dark:text-white text-base">{item.title}</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-light mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* FREELANCER FLOW */}
          <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-6 shadow-sm">
            <div className="flex items-center space-x-3 pb-4 border-b border-slate-100 dark:border-slate-800">
              <span className="p-2.5 bg-emerald-500/10 text-emerald-600 rounded-xl font-bold text-sm">FOR FREELANCERS</span>
              <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white">Earn with Creative Freedom</h3>
            </div>

            <div className="space-y-6">
              {[
                { step: "1", title: "Create Your Portfolio", desc: "Upload past works, select skills, set hourly rates, and pass verify step." },
                { step: "2", title: "Bid on Open Gigs", desc: "Browse categories, draft custom cover letters, and pitch your budget." },
                { step: "3", title: "Review Milestone Deliverables", desc: "Deliver materials inside the contract workspace for client sign-off." },
                { step: "4", title: "Receive Guaranteed Payouts", desc: "Get paid instantly into your balance once milestones are approved." },
              ].map((item, idx) => (
                <div key={idx} className="flex space-x-4 items-start">
                  <span className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-600 font-extrabold text-sm flex items-center justify-center shrink-0 mt-0.5">
                    {item.step}
                  </span>
                  <div>
                    <h4 className="font-semibold text-slate-900 dark:text-white text-base">{item.title}</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-light mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* 5. TESTIMONIALS SECTION */}
      <section id="testimonials" className="py-20 bg-slate-100 dark:bg-slate-900/40 border-t border-slate-200/50 dark:border-slate-800/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl font-display font-extrabold text-slate-900 dark:text-white">
              Loved by Builders Worldwide
            </h2>
            <p className="text-slate-600 dark:text-slate-300 max-w-lg mx-auto">
              Read how clients and remote developers grow their revenue using our escrow workspace.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((test, idx) => (
              <div 
                key={idx}
                className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/60 dark:border-slate-800/60 shadow-sm space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex text-amber-500 space-x-0.5">
                    {[...Array(test.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 font-light italic leading-relaxed text-sm">
                    "{test.text}"
                  </p>
                </div>

                <div className="flex items-center space-x-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <img src={test.avatar} alt={test.name} className="w-10 h-10 rounded-full object-cover" />
                  <div>
                    <h4 className="font-semibold text-sm text-slate-900 dark:text-white">{test.name}</h4>
                    <p className="text-xs text-slate-500">{test.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. PRICING SECTION */}
      <section id="pricing" className="py-20 max-w-7xl mx-auto px-6">
        <div className="text-center space-y-4 mb-12">
          <h2 className="text-3xl md:text-4xl font-display font-extrabold text-slate-900 dark:text-white">
            Transparent Pricing, Scaled to You
          </h2>
          <p className="text-slate-600 dark:text-slate-300 max-w-md mx-auto">
            Choose the subscription plan that accelerates your workflow.
          </p>

          {/* Toggle Period */}
          <div className="inline-flex items-center space-x-3 bg-slate-200/60 dark:bg-slate-800/60 p-1 rounded-xl mt-4">
            <button
              onClick={() => setBillingPeriod("monthly")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${billingPeriod === "monthly" ? "bg-white dark:bg-slate-700 text-slate-950 dark:text-white shadow-sm" : "text-slate-500"}`}
            >
              Monthly Billing
            </button>
            <button
              onClick={() => setBillingPeriod("yearly")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${billingPeriod === "yearly" ? "bg-white dark:bg-slate-700 text-slate-950 dark:text-white shadow-sm" : "text-slate-500"}`}
            >
              Yearly (Save 20%)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {pricingTiers.map((tier, idx) => (
            <div 
              key={idx}
              className={`bg-white dark:bg-slate-900 rounded-3xl p-8 border shadow-sm flex flex-col justify-between relative ${tier.popular ? "border-brand-600 dark:border-brand-500 ring-2 ring-brand-100 dark:ring-brand-950/40" : "border-slate-200 dark:border-slate-800"}`}
            >
              {tier.popular && (
                <span className="absolute top-0 right-1/2 translate-x-1/2 -translate-y-1/2 bg-brand-600 text-white px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase">
                  Most Popular
                </span>
              )}

              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white">{tier.name}</h3>
                  <p className="text-sm text-slate-500 mt-2 font-light min-h-[40px]">{tier.desc}</p>
                </div>

                <div className="flex items-baseline text-slate-900 dark:text-white">
                  <span className="text-3xl font-bold font-display">$</span>
                  <span className="text-5xl font-extrabold font-display tracking-tight">{tier.price}</span>
                  <span className="text-slate-500 text-sm ml-2 font-light">/ {billingPeriod === "monthly" ? "mo" : "yr"}</span>
                </div>

                <ul className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                  {tier.features.map((feat, fIdx) => (
                    <li key={fIdx} className="flex items-start space-x-2 text-sm text-slate-600 dark:text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => onGetStarted()}
                className={`w-full py-3 rounded-xl font-semibold text-sm transition-all mt-8 ${tier.popular ? "bg-brand-600 hover:bg-brand-700 text-white shadow-md" : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white"}`}
              >
                {tier.button}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-950 text-slate-400 py-12 px-6 border-t border-slate-900">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-2 text-white font-display font-bold text-lg">
              <span className="bg-brand-600 p-1.5 rounded text-white text-base font-black">W</span>
              <span>WorkHub</span>
            </div>
            <p className="text-xs text-slate-500 font-light leading-relaxed">
              Premium decentralized freelance portal featuring custom smart-milestone contracts, instant secure Escrow funding, and dual auditing.
            </p>
          </div>
          <div>
            <h4 className="text-white text-sm font-semibold mb-3 tracking-wider uppercase">Categories</h4>
            <ul className="space-y-2 text-xs font-light">
              <li><a href="#categories" className="hover:text-white transition">React Development</a></li>
              <li><a href="#categories" className="hover:text-white transition">AI Sentiment Engineering</a></li>
              <li><a href="#categories" className="hover:text-white transition">Figma UI/UX Mockups</a></li>
              <li><a href="#categories" className="hover:text-white transition">Full-Stack Deployments</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white text-sm font-semibold mb-3 tracking-wider uppercase">Escrow Protection</h4>
            <ul className="space-y-2 text-xs font-light">
              <li><a href="#features" className="hover:text-white transition">Milestone release logic</a></li>
              <li><a href="#features" className="hover:text-white transition">Platform dispute arbitration</a></li>
              <li><a href="#features" className="hover:text-white transition">Developer fee structure</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white text-sm font-semibold mb-3 tracking-wider uppercase">Demo Links</h4>
            <div className="space-y-2">
              <p className="text-xs text-slate-500">Fast-track test buttons are available on the primary login page sidebar.</p>
              <button
                onClick={() => onGetStarted()}
                className="text-xs bg-brand-600 hover:bg-brand-700 text-white px-3 py-2 rounded font-medium transition inline-block shadow-sm"
              >
                Launch App Instance
              </button>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-12 pt-6 border-t border-slate-900 text-center text-xs text-slate-600 flex flex-col md:flex-row justify-between items-center gap-4">
          <p>© 2026 WorkHub Inc. Designed to meet Upwork / Fiverr product-level specs.</p>
          <div className="flex space-x-4">
            <a href="#how" className="hover:text-slate-400">Security Rules</a>
            <a href="#how" className="hover:text-slate-400">Terms of Service</a>
            <a href="#how" className="hover:text-slate-400">Admin Dispute Protocol</a>
          </div>
        </div>
      </footer>

    </div>
  );
}
