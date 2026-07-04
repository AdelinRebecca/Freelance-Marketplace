import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

app.use(express.json());

// ==========================================
// IN-MEMORY DATABASE & SEED DATA
// ==========================================

interface User {
  id: string;
  email: string;
  passwordHash: string;
  role: "client" | "freelancer" | "admin";
  fullName: string;
  country: string;
  phoneNumber: string;
  companyName?: string;
  skills?: string[];
  title?: string;
  bio?: string;
  hourlyRate?: number;
  experience?: Array<{ role: string; company: string; duration: string; description: string }>;
  education?: Array<{ degree: string; school: string; year: string }>;
  certifications?: string[];
  languages?: string[];
  successRate?: number;
  earnings?: number;
  rating?: number;
  ratingCount?: number;
  availabilityStatus?: "available" | "busy" | "unavailable";
  isVerified?: boolean;
  isSuspended?: boolean;
  portfolio?: Array<{ id: string; title: string; description: string; tech: string[]; link?: string; img?: string }>;
  createdAt: string;
}

interface Project {
  id: string;
  clientId: string;
  clientName: string;
  clientCompany?: string;
  title: string;
  description: string;
  category: string;
  skillsRequired: string[];
  budgetType: "fixed" | "hourly";
  budget: number;
  experienceLevel: "entry" | "intermediate" | "expert";
  deadline: string;
  visibility: "public" | "invite";
  tags: string[];
  status: "draft" | "open" | "active" | "completed" | "cancelled";
  proposalCount: number;
  createdAt: string;
}

interface Proposal {
  id: string;
  projectId: string;
  projectTitle: string;
  freelancerId: string;
  freelancerName: string;
  freelancerTitle?: string;
  freelancerRating?: number;
  coverLetter: string;
  proposedBudget: number;
  estimatedDeliveryTime: string;
  status: "pending" | "shortlisted" | "accepted" | "rejected";
  createdAt: string;
}

interface Milestone {
  id: string;
  title: string;
  dueDate: string;
  amount: number;
  status: "pending" | "funded" | "submitted" | "approved";
  submissionNotes?: string;
  submissionFile?: string;
}

interface Contract {
  id: string;
  projectId: string;
  projectTitle: string;
  clientId: string;
  clientName: string;
  freelancerId: string;
  freelancerName: string;
  budget: number;
  status: "pending" | "active" | "completed" | "cancelled" | "dispute";
  milestones: Milestone[];
  createdAt: string;
}

interface Message {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: string;
  fileAttachment?: { name: string; url: string };
  isRead?: boolean;
}

interface ChatRoom {
  id: string;
  clientName: string;
  freelancerName: string;
  clientRole: string; // client id
  freelancerRole: string; // freelancer id
  projectTitle: string;
  messages: Message[];
  updatedAt: string;
}

interface Review {
  id: string;
  contractId: string;
  projectId: string;
  projectTitle: string;
  reviewerId: string;
  reviewerName: string;
  revieweeId: string;
  revieweeName: string;
  role: "client" | "freelancer";
  communication: number;
  quality: number;
  timeliness: number;
  professionalism: number;
  overallRating: number;
  comment: string;
  createdAt: string;
}

interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "proposal" | "message" | "payment" | "contract" | "review";
  link?: string;
  isRead: boolean;
  createdAt: string;
}

// Global In-Memory Store
const users: User[] = [
  {
    id: "f1",
    email: "alex@rivera.dev",
    passwordHash: "password123",
    role: "freelancer",
    fullName: "Alex Rivera",
    country: "United States",
    phoneNumber: "+1 555-0192",
    title: "Senior Full Stack & Cloud Architect",
    bio: "Hi! I am a software engineer with 8+ years of professional experience building scalable SaaS products, distributed backend services, and clean, beautiful React dashboards. I love working with TypeScript, Node.js, Next.js, and Amazon Web Services (AWS). Focused on performance, design system accuracy, and modular structures.",
    skills: ["React", "Node.js", "TypeScript", "Next.js", "Express", "AWS", "Docker", "Tailwind CSS", "MongoDB"],
    hourlyRate: 85,
    successRate: 98,
    earnings: 45000,
    rating: 4.9,
    ratingCount: 18,
    availabilityStatus: "available",
    isVerified: true,
    isSuspended: false,
    experience: [
      { role: "Senior Software Engineer", company: "AeroWeb Solutions", duration: "2022 - Present", description: "Built secure cloud APIs and migrated local databases to serverless clusters." },
      { role: "Full Stack Developer", company: "ByteCraft Studio", duration: "2019 - 2022", description: "Designed user interfaces, custom dashboards, and state engines." }
    ],
    education: [
      { degree: "Bachelor of Science in Computer Science", school: "Stanford University", year: "2018" }
    ],
    certifications: ["AWS Certified Solutions Architect", "MongoDB Certified Developer"],
    languages: ["English", "Spanish"],
    portfolio: [
      { id: "p1", title: "Smart Logistics Web App", description: "Real-time dispatch system featuring geo-tracking.", tech: ["React", "Mapbox", "Node.js"], link: "https://github.com/alexrivera", img: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80" },
      { id: "p2", title: "SaaS Analytics Dashboard", description: "Data visualizations and drag-and-drop metrics builder.", tech: ["TypeScript", "D3.js", "Tailwind"], link: "https://github.com/alexrivera", img: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80" }
    ],
    createdAt: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "f2",
    email: "chloe@chen.design",
    passwordHash: "password123",
    role: "freelancer",
    fullName: "Chloe Chen",
    country: "Singapore",
    phoneNumber: "+65 8123-4567",
    title: "Lead UI/UX & Product Designer",
    bio: "Passionate digital product designer specialized in creating intuitive user experiences, interactive prototypes, and scalable visual design systems. I bridge the gap between design and development by providing production-ready layouts styled with high design precision.",
    skills: ["Figma", "UI/UX Design", "Product Strategy", "Wireframing", "Webflow", "Tailwind CSS", "Motion"],
    hourlyRate: 75,
    successRate: 100,
    earnings: 32000,
    rating: 5.0,
    ratingCount: 12,
    availabilityStatus: "available",
    isVerified: true,
    isSuspended: false,
    experience: [
      { role: "UX Lead", company: "Neon Creative Agency", duration: "2021 - Present", description: "Spearheaded rebranding and interactive system updates for top Fintech accounts." }
    ],
    education: [
      { degree: "Bachelor of Fine Arts in Interaction Design", school: "Nanyang Technological University", year: "2020" }
    ],
    certifications: ["Google UX Design Professional Certificate"],
    languages: ["English", "Mandarin"],
    portfolio: [
      { id: "p3", title: "Fintech Wallet App Layout", description: "High-fidelity mockups focusing on micro-interactions.", tech: ["Figma", "UX Design"], link: "https://figma.com", img: "https://images.unsplash.com/photo-1581291518655-9523c932eecf?auto=format&fit=crop&w=600&q=80" }
    ],
    createdAt: new Date(Date.now() - 280 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "f3",
    email: "marcus@vance.ai",
    passwordHash: "password123",
    role: "freelancer",
    fullName: "Marcus Vance",
    country: "United Kingdom",
    phoneNumber: "+44 7911-123456",
    title: "AI Engineer & Data Scientist",
    bio: "Helping brands automate and scale operations using state-of-the-art Generative AI models, custom LLM pipelines, vector databases, and automated agents. Extensive experience with Python, PyTorch, and cloud-hosted model deployments.",
    skills: ["Python", "TensorFlow", "PyTorch", "NLP", "OpenAI", "LangChain", "Data Science", "PostgreSQL"],
    hourlyRate: 110,
    successRate: 94,
    earnings: 58000,
    rating: 4.8,
    ratingCount: 9,
    availabilityStatus: "busy",
    isVerified: false,
    isSuspended: false,
    experience: [
      { role: "NLP Researcher", company: "Cortex Intelligence", duration: "2020 - 2023", description: "Fine-tuned models for automated diagnostic triage software." }
    ],
    education: [
      { degree: "Master of Science in Artificial Intelligence", school: "University of Edinburgh", year: "2019" }
    ],
    certifications: ["DeepLearning.AI TensorFlow Specialist"],
    languages: ["English", "French"],
    portfolio: [
      { id: "p4", title: "Document Semantics Search Engine", description: "Scans corporate databases and generates summarized context graphs.", tech: ["Python", "LangChain", "Pinecone"], link: "https://github.com/marcusvance", img: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=600&q=80" }
    ],
    createdAt: new Date(Date.now() - 200 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "c1",
    email: "sarah@techvanguard.com",
    passwordHash: "password123",
    role: "client",
    fullName: "Sarah Jenkins",
    country: "Canada",
    phoneNumber: "+1 613-555-0122",
    companyName: "TechVanguard Corp",
    createdAt: new Date(Date.now() - 150 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "c2",
    email: "david@solargrid.io",
    passwordHash: "password123",
    role: "client",
    fullName: "David Miller",
    country: "Germany",
    phoneNumber: "+49 170-555-1234",
    companyName: "SolarGrid Inc",
    createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "admin1",
    email: "admin@workhub.com",
    passwordHash: "admin123",
    role: "admin",
    fullName: "WorkHub Admin",
    country: "Global",
    phoneNumber: "+1 800-WORKHUB",
    createdAt: new Date(Date.now() - 400 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const projects: Project[] = [
  {
    id: "pr1",
    clientId: "c1",
    clientName: "Sarah Jenkins",
    clientCompany: "TechVanguard Corp",
    title: "AI-Powered Customer Feedback Dashboard",
    description: "We are seeking a senior full stack developer to build a clean web dashboard that aggregates customer reviews from multiple external platforms, feeds them into the Gemini AI API, and categorizes sentiment, keywords, and priority actions. The visual front-end must be highly modern, responsive, and provide visual bento grids with interactive filters.",
    category: "AI & Machine Learning",
    skillsRequired: ["React", "TypeScript", "Node.js", "Express", "Tailwind CSS"],
    budgetType: "fixed",
    budget: 4500,
    experienceLevel: "expert",
    deadline: "2026-08-30",
    visibility: "public",
    tags: ["SaaS", "Dashboard", "AI Agent", "Sentiment Analysis"],
    status: "open",
    proposalCount: 2,
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "pr2",
    clientId: "c1",
    clientName: "Sarah Jenkins",
    clientCompany: "TechVanguard Corp",
    title: "Fintech Landing Page & Brand Refresh",
    description: "Need a talented UI/UX designer to modernize the onboarding and marketing funnel pages of our fintech app. Must create high-fidelity Figma components and optionally translate them into high-quality Tailwind React layouts with smooth hover states and staggered entrance animations.",
    category: "UI/UX Design",
    skillsRequired: ["Figma", "UI/UX Design", "Wireframing", "Tailwind CSS"],
    budgetType: "hourly",
    budget: 70,
    experienceLevel: "intermediate",
    deadline: "2026-07-25",
    visibility: "public",
    tags: ["Fintech", "Landing Page", "Animations", "Design System"],
    status: "open",
    proposalCount: 1,
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "pr3",
    clientId: "c2",
    clientName: "David Miller",
    clientCompany: "SolarGrid Inc",
    title: "Solar Savings Calculator Widget",
    description: "Looking for a React developer to code a clean, highly visual solar savings calculator widget that users can embed on municipal green-energy portals. Features charts indicating cumulative offset savings, dynamic sliding sliders for consumption, and beautiful responsive graphics.",
    category: "Web Development",
    skillsRequired: ["React", "TypeScript", "Recharts", "Tailwind CSS"],
    budgetType: "fixed",
    budget: 1500,
    experienceLevel: "entry",
    deadline: "2026-07-15",
    visibility: "public",
    tags: ["Widget", "Calculator", "Recharts", "Green Energy"],
    status: "open",
    proposalCount: 0,
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const proposals: Proposal[] = [
  {
    id: "prop1",
    projectId: "pr1",
    projectTitle: "AI-Powered Customer Feedback Dashboard",
    freelancerId: "f1",
    freelancerName: "Alex Rivera",
    freelancerTitle: "Senior Full Stack & Cloud Architect",
    freelancerRating: 4.9,
    coverLetter: "Hi Sarah! I would be thrilled to develop this AI-powered dashboard. I have built three different customer service dashboards that integrate LLMs like Gemini to run automatic sentiment extraction. My plan would be to utilize standard Express API middleware client-side with a robust state container, so users see sentiment analysis stream in. I have added two similar dashboard examples to my portfolio below. Let me know if you would like to hop on a call to review!",
    proposedBudget: 4200,
    estimatedDeliveryTime: "25 days",
    status: "pending",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "prop2",
    projectId: "pr1",
    projectTitle: "AI-Powered Customer Feedback Dashboard",
    freelancerId: "f3",
    freelancerName: "Marcus Vance",
    freelancerTitle: "AI Engineer & Data Scientist",
    freelancerRating: 4.8,
    coverLetter: "Hello, this is Marcus. I specialize in training and interfacing machine learning classifiers and using Gemini or other models via Node.js backend. I can fine-tune categories and build semantic embeddings for your reviews to allow clients to query reviews with free-form questions. I would deliver a complete responsive architecture.",
    proposedBudget: 4500,
    estimatedDeliveryTime: "30 days",
    status: "pending",
    createdAt: new Date(Date.now() - 1.5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "prop3",
    projectId: "pr2",
    projectTitle: "Fintech Landing Page & Brand Refresh",
    freelancerId: "f2",
    freelancerName: "Chloe Chen",
    freelancerTitle: "Lead UI/UX & Product Designer",
    freelancerRating: 5.0,
    coverLetter: "Hi Sarah! I have been designing fintech products for the last three years. I designed custom onboarding funnels that boosted user sign-up ratios by 42%. I can design this entire page structure in Figma with a reusable component-based system so your engineers can build it in React/Tailwind effortlessly.",
    proposedBudget: 75,
    estimatedDeliveryTime: "10 days",
    status: "shortlisted",
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const contracts: Contract[] = [
  {
    id: "con1",
    projectId: "pr2",
    projectTitle: "Fintech Landing Page & Brand Refresh",
    clientId: "c1",
    clientName: "Sarah Jenkins",
    freelancerId: "f2",
    freelancerName: "Chloe Chen",
    budget: 750, // simulated total budget based on hourly estimate or fixed MVP
    status: "active",
    milestones: [
      { id: "m1", title: "Information Architecture & Wireframes", dueDate: "2026-07-05", amount: 250, status: "approved" },
      { id: "m2", title: "High Fidelity UI Designs in Figma", dueDate: "2026-07-15", amount: 250, status: "funded" },
      { id: "m3", title: "Interactive Interactive Prototyping & Source Assets", dueDate: "2026-07-25", amount: 250, status: "pending" }
    ],
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const chatRooms: ChatRoom[] = [
  {
    id: "room1",
    clientName: "Sarah Jenkins",
    freelancerName: "Alex Rivera",
    clientRole: "c1",
    freelancerRole: "f1",
    projectTitle: "AI-Powered Customer Feedback Dashboard",
    messages: [
      { id: "msg1", senderId: "f1", senderName: "Alex Rivera", content: "Hi Sarah, thank you for inviting me to bid. I saw the project requirements. Quick question: are we using raw customer reviews, or do you have pre-classified datasets?", timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(), isRead: true },
      { id: "msg2", senderId: "c1", senderName: "Sarah Jenkins", content: "Hi Alex! We have a CSV file export of around 5,000 raw reviews from trustpilot and custom surveys. So we will need a parser that imports them in chunks.", timestamp: new Date(Date.now() - 46 * 60 * 60 * 1000).toISOString(), isRead: true },
      { id: "msg3", senderId: "f1", senderName: "Alex Rivera", content: "Excellent! CSV parsing is very straightforward. Node.js streams can easily handle chunks, and we can trigger the AI summarization on batches. I've updated my proposal to include this.", timestamp: new Date(Date.now() - 45 * 60 * 60 * 1000).toISOString(), isRead: true }
    ],
    updatedAt: new Date(Date.now() - 45 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "room2",
    clientName: "Sarah Jenkins",
    freelancerName: "Chloe Chen",
    clientRole: "c1",
    freelancerRole: "f2",
    projectTitle: "Fintech Landing Page & Brand Refresh",
    messages: [
      { id: "msg4", senderId: "c1", senderName: "Sarah Jenkins", content: "Hi Chloe, I love your wireframe proposals. Could we increase the font size of the hero subheading to make it punchier?", timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), isRead: true },
      { id: "msg5", senderId: "f2", senderName: "Chloe Chen", content: "Definitely! I'll bump that up and update the spacing. I've also completed the second milestone designs and funded them, ready for your feedback.", timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), isRead: true }
    ],
    updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const reviews: Review[] = [
  {
    id: "rev1",
    contractId: "con_old",
    projectId: "pr_old",
    projectTitle: "Modern Portfolio Landing Page",
    reviewerId: "c2",
    reviewerName: "David Miller",
    revieweeId: "f1",
    revieweeName: "Alex Rivera",
    role: "client",
    communication: 5,
    quality: 5,
    timeliness: 5,
    professionalism: 5,
    overallRating: 5.0,
    comment: "Alex did an outstanding job coding our green energy portfolio. Highly responsive, incredible clean React code, and delivered ahead of deadline. Recommend 100%!",
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const notifications: Notification[] = [
  {
    id: "not1",
    userId: "c1",
    title: "New Proposal Received",
    message: "Alex Rivera submitted a proposal for 'AI-Powered Customer Feedback Dashboard'.",
    type: "proposal",
    link: "/client/projects",
    isRead: false,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "not2",
    userId: "f2",
    title: "Milestone Funded",
    message: "Sarah Jenkins funded Milestone 2 ($250) for 'Fintech Landing Page'.",
    type: "payment",
    link: "/freelancer/contracts",
    isRead: false,
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
  }
];

// Helper to generate IDs
const generateId = () => Math.random().toString(36).substring(2, 11);

// Middleware for simulated JWT authentication
const authenticateUser = (req: any, res: any, next: any) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized access. No token provided." });
  }
  const token = authHeader.split(" ")[1];
  const user = users.find((u) => u.id === token || u.email === token);
  if (!user) {
    return res.status(401).json({ error: "Invalid token or user not found." });
  }
  if (user.isSuspended) {
    return res.status(403).json({ error: "This user account has been suspended by an administrator." });
  }
  req.user = user;
  next();
};

// ==========================================
// REST API ENDPOINTS
// ==========================================

// 1. AUTHENTICATION
app.post("/api/auth/register", (req, res) => {
  const { email, password, role, fullName, country, phoneNumber, companyName, skills } = req.body;
  
  if (!email || !password || !role || !fullName) {
    return res.status(400).json({ error: "Missing required registration fields." });
  }

  const existing = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(400).json({ error: "Email already registered." });
  }

  const newUser: User = {
    id: generateId(),
    email: email.toLowerCase(),
    passwordHash: password, // simple storage for MVP
    role,
    fullName,
    country: country || "Global",
    phoneNumber: phoneNumber || "",
    companyName: role === "client" ? companyName : undefined,
    skills: role === "freelancer" ? (skills || []) : undefined,
    title: role === "freelancer" ? "Professional Freelancer" : undefined,
    bio: role === "freelancer" ? "Welcome to my professional profile. Hire me for premium web services!" : undefined,
    hourlyRate: role === "freelancer" ? 45 : undefined,
    successRate: role === "freelancer" ? 100 : undefined,
    earnings: role === "freelancer" ? 0 : undefined,
    rating: role === "freelancer" ? 5.0 : undefined,
    ratingCount: role === "freelancer" ? 0 : undefined,
    availabilityStatus: role === "freelancer" ? "available" : undefined,
    isVerified: false,
    isSuspended: false,
    experience: [],
    education: [],
    certifications: [],
    languages: ["English"],
    portfolio: [],
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  res.status(201).json({ token: newUser.id, user: { id: newUser.id, email: newUser.email, role: newUser.role, fullName: newUser.fullName } });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase() && u.passwordHash === password);
  if (!user) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  if (user.isSuspended) {
    return res.status(403).json({ error: "This user account has been suspended by an administrator." });
  }

  res.json({
    token: user.id,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName,
      companyName: user.companyName,
      isVerified: user.isVerified
    }
  });
});

app.get("/api/users/me", authenticateUser, (req: any, res) => {
  res.json(req.user);
});

app.put("/api/users/profile", authenticateUser, (req: any, res) => {
  const updatedData = req.body;
  const userIndex = users.findIndex((u) => u.id === req.user.id);
  
  if (userIndex === -1) {
    return res.status(404).json({ error: "User not found." });
  }

  // Update allowed fields
  users[userIndex] = {
    ...users[userIndex],
    fullName: updatedData.fullName || users[userIndex].fullName,
    phoneNumber: updatedData.phoneNumber || users[userIndex].phoneNumber,
    country: updatedData.country || users[userIndex].country,
    companyName: updatedData.companyName || users[userIndex].companyName,
    title: updatedData.title || users[userIndex].title,
    bio: updatedData.bio || users[userIndex].bio,
    hourlyRate: updatedData.hourlyRate !== undefined ? Number(updatedData.hourlyRate) : users[userIndex].hourlyRate,
    skills: updatedData.skills || users[userIndex].skills,
    availabilityStatus: updatedData.availabilityStatus || users[userIndex].availabilityStatus,
    portfolio: updatedData.portfolio || users[userIndex].portfolio,
    experience: updatedData.experience || users[userIndex].experience,
    education: updatedData.education || users[userIndex].education,
    certifications: updatedData.certifications || users[userIndex].certifications,
    languages: updatedData.languages || users[userIndex].languages
  };

  res.json(users[userIndex]);
});

// 2. PROJECT ENDPOINTS
app.get("/api/projects", (req, res) => {
  let list = [...projects];
  const { search, category, budgetType, experienceLevel, skills } = req.query;

  if (search) {
    const q = String(search).toLowerCase();
    list = list.filter((p) => p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.tags.some(t => t.toLowerCase().includes(q)));
  }

  if (category && category !== "all") {
    list = list.filter((p) => p.category === category);
  }

  if (budgetType && budgetType !== "all") {
    list = list.filter((p) => p.budgetType === budgetType);
  }

  if (experienceLevel && experienceLevel !== "all") {
    list = list.filter((p) => p.experienceLevel === experienceLevel);
  }

  if (skills) {
    const skillList = String(skills).split(",").map(s => s.trim().toLowerCase());
    list = list.filter((p) => p.skillsRequired.some(s => skillList.includes(s.toLowerCase())));
  }

  // sort by newest first
  list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  res.json(list);
});

app.get("/api/projects/:id", (req, res) => {
  const proj = projects.find((p) => p.id === req.params.id);
  if (!proj) {
    return res.status(404).json({ error: "Project not found." });
  }
  res.json(proj);
});

app.post("/api/projects", authenticateUser, (req: any, res) => {
  if (req.user.role !== "client") {
    return res.status(403).json({ error: "Only clients can post projects." });
  }

  const { title, description, category, skillsRequired, budgetType, budget, experienceLevel, deadline, visibility, tags } = req.body;
  
  if (!title || !description || !category || !budget) {
    return res.status(400).json({ error: "Missing required project details." });
  }

  const newProj: Project = {
    id: "pr_" + generateId(),
    clientId: req.user.id,
    clientName: req.user.fullName,
    clientCompany: req.user.companyName,
    title,
    description,
    category,
    skillsRequired: skillsRequired || [],
    budgetType: budgetType || "fixed",
    budget: Number(budget),
    experienceLevel: experienceLevel || "intermediate",
    deadline: deadline || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    visibility: visibility || "public",
    tags: tags || [],
    status: "open",
    proposalCount: 0,
    createdAt: new Date().toISOString()
  };

  projects.push(newProj);
  res.status(201).json(newProj);
});

// 3. PROPOSAL SYSTEM
app.get("/api/projects/:id/proposals", authenticateUser, (req: any, res) => {
  const proj = projects.find((p) => p.id === req.params.id);
  if (!proj) {
    return res.status(404).json({ error: "Project not found." });
  }
  
  // Only client of project or admin can view all proposals
  if (proj.clientId !== req.user.id && req.user.role !== "admin") {
    return res.status(403).json({ error: "Unauthorized access to project proposals." });
  }

  const props = proposals.filter((p) => p.projectId === req.params.id);
  res.json(props);
});

app.get("/api/proposals/my", authenticateUser, (req: any, res) => {
  if (req.user.role !== "freelancer") {
    return res.status(403).json({ error: "Only freelancers have proposals." });
  }
  const myProps = proposals.filter((p) => p.freelancerId === req.user.id);
  res.json(myProps);
});

app.post("/api/projects/:id/proposal", authenticateUser, (req: any, res) => {
  if (req.user.role !== "freelancer") {
    return res.status(403).json({ error: "Only freelancers can submit proposals." });
  }

  const proj = projects.find((p) => p.id === req.params.id);
  if (!proj) {
    return res.status(404).json({ error: "Project not found." });
  }

  if (proj.status !== "open") {
    return res.status(400).json({ error: "This project is no longer accepting proposals." });
  }

  const existing = proposals.find((p) => p.projectId === req.params.id && p.freelancerId === req.user.id);
  if (existing) {
    return res.status(400).json({ error: "You have already submitted a proposal for this project." });
  }

  const { coverLetter, proposedBudget, estimatedDeliveryTime } = req.body;
  if (!coverLetter || !proposedBudget || !estimatedDeliveryTime) {
    return res.status(400).json({ error: "Missing required proposal fields." });
  }

  const newProp: Proposal = {
    id: "prop_" + generateId(),
    projectId: proj.id,
    projectTitle: proj.title,
    freelancerId: req.user.id,
    freelancerName: req.user.fullName,
    freelancerTitle: req.user.title,
    freelancerRating: req.user.rating,
    coverLetter,
    proposedBudget: Number(proposedBudget),
    estimatedDeliveryTime,
    status: "pending",
    createdAt: new Date().toISOString()
  };

  proposals.push(newProp);
  proj.proposalCount += 1;

  // Notify Client
  notifications.push({
    id: "not_" + generateId(),
    userId: proj.clientId,
    title: "New Proposal",
    message: `${req.user.fullName} applied to your project: "${proj.title}"`,
    type: "proposal",
    link: `/client/projects/${proj.id}`,
    isRead: false,
    createdAt: new Date().toISOString()
  });

  // Automatically create custom chat room for pre-bid inquiries
  const existingChat = chatRooms.find(r => r.clientRole === proj.clientId && r.freelancerRole === req.user.id && r.projectTitle === proj.title);
  if (!existingChat) {
    chatRooms.push({
      id: "room_" + generateId(),
      clientName: proj.clientName,
      freelancerName: req.user.fullName,
      clientRole: proj.clientId,
      freelancerRole: req.user.id,
      projectTitle: proj.title,
      messages: [
        { id: "wel_" + generateId(), senderId: req.user.id, senderName: req.user.fullName, content: `Hi ${proj.clientName}, I have submitted my proposal of $${proposedBudget} for "${proj.title}". Feel free to message me here to discuss further details!`, timestamp: new Date().toISOString(), isRead: false }
      ],
      updatedAt: new Date().toISOString()
    });
  }

  res.status(201).json(newProp);
});

app.post("/api/proposals/:id/status", authenticateUser, (req: any, res) => {
  const { status } = req.body; // 'accepted' | 'rejected' | 'shortlisted' | 'pending'
  const prop = proposals.find((p) => p.id === req.params.id);
  if (!prop) {
    return res.status(404).json({ error: "Proposal not found." });
  }

  const proj = projects.find((p) => p.id === prop.projectId);
  if (!proj) {
    return res.status(404).json({ error: "Project associated not found." });
  }

  if (proj.clientId !== req.user.id && req.user.role !== "admin") {
    return res.status(403).json({ error: "Unauthorized status modification." });
  }

  prop.status = status;

  // If status is accepted, hire freelancer
  if (status === "accepted") {
    proj.status = "active";
    
    // Auto-create contract
    const newContract: Contract = {
      id: "con_" + generateId(),
      projectId: proj.id,
      projectTitle: proj.title,
      clientId: proj.clientId,
      clientName: proj.clientName,
      freelancerId: prop.freelancerId,
      freelancerName: prop.freelancerName,
      budget: prop.proposedBudget,
      status: "active",
      milestones: [
        { id: "ms_" + generateId(), title: "Milestone 1: Project kickoff & Deliverable 1", dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], amount: Math.round(prop.proposedBudget * 0.5), status: "funded" },
        { id: "ms_" + generateId(), title: "Milestone 2: Final approval & handoff", dueDate: proj.deadline, amount: prop.proposedBudget - Math.round(prop.proposedBudget * 0.5), status: "pending" }
      ],
      createdAt: new Date().toISOString()
    };
    contracts.push(newContract);

    // Reject other proposals
    proposals.forEach(p => {
      if (p.projectId === proj.id && p.id !== prop.id) {
        p.status = "rejected";
      }
    });

    // Notify Freelancer
    notifications.push({
      id: "not_" + generateId(),
      userId: prop.freelancerId,
      title: "Contract Started!",
      message: `${req.user.fullName} accepted your proposal and initiated a contract for "${proj.title}".`,
      type: "contract",
      link: `/freelancer/contracts`,
      isRead: false,
      createdAt: new Date().toISOString()
    });
  } else {
    // Notify about update
    notifications.push({
      id: "not_" + generateId(),
      userId: prop.freelancerId,
      title: `Proposal ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      message: `${req.user.fullName} marked your proposal for "${proj.title}" as ${status}.`,
      type: "proposal",
      link: `/freelancer/applications`,
      isRead: false,
      createdAt: new Date().toISOString()
    });
  }

  res.json(prop);
});

// 4. CONTRACTS & MILESTONES (Simulated ESCROW Flow)
app.get("/api/contracts", authenticateUser, (req: any, res) => {
  let list = [...contracts];
  if (req.user.role === "client") {
    list = list.filter(c => c.clientId === req.user.id);
  } else if (req.user.role === "freelancer") {
    list = list.filter(c => c.freelancerId === req.user.id);
  }
  res.json(list);
});

app.get("/api/contracts/:id", authenticateUser, (req: any, res) => {
  const contract = contracts.find(c => c.id === req.params.id);
  if (!contract) {
    return res.status(404).json({ error: "Contract not found." });
  }
  if (contract.clientId !== req.user.id && contract.freelancerId !== req.user.id && req.user.role !== "admin") {
    return res.status(403).json({ error: "Unauthorized contract access." });
  }
  res.json(contract);
});

// Client funds a milestone (adds money to escrow)
app.post("/api/contracts/:id/milestones/:mId/fund", authenticateUser, (req: any, res) => {
  const contract = contracts.find(c => c.id === req.params.id);
  if (!contract || contract.clientId !== req.user.id) {
    return res.status(403).json({ error: "Unauthorized or contract not found." });
  }

  const milestone = contract.milestones.find(m => m.id === req.params.mId);
  if (!milestone) {
    return res.status(404).json({ error: "Milestone not found." });
  }

  milestone.status = "funded";

  notifications.push({
    id: "not_" + generateId(),
    userId: contract.freelancerId,
    title: "Milestone Funded",
    message: `${req.user.fullName} funded Milestone "${milestone.title}" ($${milestone.amount}). You can now safely work on this milestone!`,
    type: "payment",
    isRead: false,
    createdAt: new Date().toISOString()
  });

  res.json(contract);
});

// Freelancer submits work for milestone
app.post("/api/contracts/:id/milestones/:mId/submit", authenticateUser, (req: any, res) => {
  const contract = contracts.find(c => c.id === req.params.id);
  if (!contract || contract.freelancerId !== req.user.id) {
    return res.status(403).json({ error: "Unauthorized or contract not found." });
  }

  const milestone = contract.milestones.find(m => m.id === req.params.mId);
  if (!milestone) {
    return res.status(404).json({ error: "Milestone not found." });
  }

  const { submissionNotes, submissionFile } = req.body;
  if (!submissionNotes) {
    return res.status(400).json({ error: "Please enter your delivery notes." });
  }

  milestone.status = "submitted";
  milestone.submissionNotes = submissionNotes;
  milestone.submissionFile = submissionFile || "work_attachment_zip";

  notifications.push({
    id: "not_" + generateId(),
    userId: contract.clientId,
    title: "Deliverable Submitted",
    message: `${req.user.fullName} submitted work for Milestone: "${milestone.title}". Click to inspect and release payment.`,
    type: "contract",
    isRead: false,
    createdAt: new Date().toISOString()
  });

  res.json(contract);
});

// Client approves milestone work & releases payment (debits escrow, adds to freelancer earnings)
app.post("/api/contracts/:id/milestones/:mId/approve", authenticateUser, (req: any, res) => {
  const contract = contracts.find(c => c.id === req.params.id);
  if (!contract || contract.clientId !== req.user.id) {
    return res.status(403).json({ error: "Unauthorized or contract not found." });
  }

  const milestone = contract.milestones.find(m => m.id === req.params.mId);
  if (!milestone) {
    return res.status(404).json({ error: "Milestone not found." });
  }

  milestone.status = "approved";

  // Simulate releasing payment to freelancer earnings
  const freelancer = users.find(u => u.id === contract.freelancerId);
  if (freelancer) {
    freelancer.earnings = (freelancer.earnings || 0) + milestone.amount;
  }

  // Check if ALL milestones are approved, then complete contract & project
  const allApproved = contract.milestones.every(m => m.status === "approved");
  if (allApproved) {
    contract.status = "completed";
    const proj = projects.find(p => p.id === contract.projectId);
    if (proj) proj.status = "completed";
  }

  notifications.push({
    id: "not_" + generateId(),
    userId: contract.freelancerId,
    title: "Payment Released!",
    message: `${req.user.fullName} approved your work and released $${milestone.amount} for Milestone "${milestone.title}".`,
    type: "payment",
    isRead: false,
    createdAt: new Date().toISOString()
  });

  res.json(contract);
});

// Dispute support
app.post("/api/contracts/:id/dispute", authenticateUser, (req: any, res) => {
  const contract = contracts.find(c => c.id === req.params.id);
  if (!contract) return res.status(404).json({ error: "Contract not found." });

  if (contract.clientId !== req.user.id && contract.freelancerId !== req.user.id) {
    return res.status(403).json({ error: "Unauthorized." });
  }

  contract.status = "dispute";

  // Notify admin
  notifications.push({
    id: "not_" + generateId(),
    userId: "admin1",
    title: "Dispute Filed",
    message: `A dispute has been raised on Contract "${contract.projectTitle}" between ${contract.clientName} and ${contract.freelancerName}.`,
    type: "contract",
    isRead: false,
    createdAt: new Date().toISOString()
  });

  res.json(contract);
});

// 5. RATINGS & REVIEWS
app.post("/api/contracts/:id/reviews", authenticateUser, (req: any, res) => {
  const contract = contracts.find(c => c.id === req.params.id);
  if (!contract) return res.status(404).json({ error: "Contract not found." });

  const { communication, quality, timeliness, professionalism, comment } = req.body;
  if (!communication || !quality || !timeliness || !professionalism || !comment) {
    return res.status(400).json({ error: "Please rate all fields and write a comment." });
  }

  const score = (Number(communication) + Number(quality) + Number(timeliness) + Number(professionalism)) / 4;

  const isClientReviewer = req.user.id === contract.clientId;
  const isFreelancerReviewer = req.user.id === contract.freelancerId;

  if (!isClientReviewer && !isFreelancerReviewer) {
    return res.status(403).json({ error: "Unauthorized to review this contract." });
  }

  const revieweeId = isClientReviewer ? contract.freelancerId : contract.clientId;
  const revieweeName = isClientReviewer ? contract.freelancerName : contract.clientName;

  // Prevent multiple reviews from same user on same contract
  const dup = reviews.find(r => r.contractId === contract.id && r.reviewerId === req.user.id);
  if (dup) return res.status(400).json({ error: "You have already reviewed this contract." });

  const newReview: Review = {
    id: "rev_" + generateId(),
    contractId: contract.id,
    projectId: contract.projectId,
    projectTitle: contract.projectTitle,
    reviewerId: req.user.id,
    reviewerName: req.user.fullName,
    revieweeId,
    revieweeName,
    role: isClientReviewer ? "client" : "freelancer",
    communication: Number(communication),
    quality: Number(quality),
    timeliness: Number(timeliness),
    professionalism: Number(professionalism),
    overallRating: Number(score.toFixed(1)),
    comment,
    createdAt: new Date().toISOString()
  };

  reviews.push(newReview);

  // Recalculate reviewee average rating
  const reviewee = users.find(u => u.id === revieweeId);
  if (reviewee) {
    const allRev = reviews.filter(r => r.revieweeId === revieweeId);
    const sum = allRev.reduce((acc, r) => acc + r.overallRating, 0);
    reviewee.ratingCount = allRev.length;
    reviewee.rating = Number((sum / allRev.length).toFixed(1));
  }

  notifications.push({
    id: "not_" + generateId(),
    userId: revieweeId,
    title: "Review Left",
    message: `${req.user.fullName} left you a review: "${comment.substring(0, 50)}..."`,
    type: "review",
    isRead: false,
    createdAt: new Date().toISOString()
  });

  res.status(201).json(newReview);
});

app.get("/api/reviews/:userId", (req, res) => {
  const list = reviews.filter(r => r.revieweeId === req.params.userId);
  res.json(list);
});

// 6. CHAT ROOMS & REAL-TIME MESSAGING
app.get("/api/chats", authenticateUser, (req: any, res) => {
  const rooms = chatRooms.filter(r => r.clientRole === req.user.id || r.freelancerRole === req.user.id);
  res.json(rooms);
});

app.get("/api/chats/:roomId/messages", authenticateUser, (req: any, res) => {
  const room = chatRooms.find(r => r.id === req.params.roomId);
  if (!room) return res.status(404).json({ error: "Chat room not found." });

  if (room.clientRole !== req.user.id && room.freelancerRole !== req.user.id) {
    return res.status(403).json({ error: "Unauthorized chat access." });
  }

  // Mark other's messages as read
  room.messages.forEach(m => {
    if (m.senderId !== req.user.id) m.isRead = true;
  });

  res.json(room.messages);
});

app.post("/api/chats/:roomId/messages", authenticateUser, (req: any, res) => {
  const room = chatRooms.find(r => r.id === req.params.roomId);
  if (!room) return res.status(404).json({ error: "Chat room not found." });

  if (room.clientRole !== req.user.id && room.freelancerRole !== req.user.id) {
    return res.status(403).json({ error: "Unauthorized chat access." });
  }

  const { content, fileAttachment } = req.body;
  if (!content && !fileAttachment) {
    return res.status(400).json({ error: "Message content cannot be empty." });
  }

  const newMsg: Message = {
    id: "msg_" + generateId(),
    senderId: req.user.id,
    senderName: req.user.fullName,
    content: content || "",
    timestamp: new Date().toISOString(),
    fileAttachment,
    isRead: false
  };

  room.messages.push(newMsg);
  room.updatedAt = new Date().toISOString();

  // Notify recipient
  const recipientId = room.clientRole === req.user.id ? room.freelancerRole : room.clientRole;
  notifications.push({
    id: "not_" + generateId(),
    userId: recipientId,
    title: "New Message",
    message: `${req.user.fullName}: "${content ? content.substring(0, 40) : "Sent a file"}"`,
    type: "message",
    link: `/messages?room=${room.id}`,
    isRead: false,
    createdAt: new Date().toISOString()
  });

  res.status(201).json(newMsg);
});

// Direct message initializer (e.g. from freelancer profile hire button)
app.post("/api/chats/initiate", authenticateUser, (req: any, res) => {
  const { recipientId, projectTitle } = req.body;
  if (!recipientId) return res.status(400).json({ error: "Recipient ID required." });

  const recipient = users.find(u => u.id === recipientId);
  if (!recipient) return res.status(440).json({ error: "Recipient user not found." });

  const clientUserId = req.user.role === "client" ? req.user.id : recipientId;
  const clientName = req.user.role === "client" ? req.user.fullName : recipient.fullName;
  const freelancerUserId = req.user.role === "freelancer" ? req.user.id : recipientId;
  const freelancerName = req.user.role === "freelancer" ? req.user.fullName : recipient.fullName;
  const title = projectTitle || "General Inquiry";

  let room = chatRooms.find(r => r.clientRole === clientUserId && r.freelancerRole === freelancerUserId && r.projectTitle === title);
  if (!room) {
    room = {
      id: "room_" + generateId(),
      clientName,
      freelancerName,
      clientRole: clientUserId,
      freelancerRole: freelancerUserId,
      projectTitle: title,
      messages: [
        { id: "msg_init", senderId: req.user.id, senderName: req.user.fullName, content: "Hi! Let's discuss details and collaboration.", timestamp: new Date().toISOString(), isRead: false }
      ],
      updatedAt: new Date().toISOString()
    };
    chatRooms.push(room);
  }

  res.json(room);
});

// 7. NOTIFICATIONS
app.get("/api/notifications", authenticateUser, (req: any, res) => {
  const myNots = notifications.filter(n => n.userId === req.user.id);
  // Sort newest first
  myNots.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  res.json(myNots);
});

app.post("/api/notifications/read", authenticateUser, (req: any, res) => {
  notifications.forEach(n => {
    if (n.userId === req.user.id) n.isRead = true;
  });
  res.json({ success: true });
});

// 8. BROWSE FREELANCERS & SEARCH
app.get("/api/freelancers", (req, res) => {
  let list = users.filter(u => u.role === "freelancer" && !u.isSuspended);
  const { search, skills, country, minRate, maxRate, isVerified } = req.query;

  if (search) {
    const q = String(search).toLowerCase();
    list = list.filter(f => f.fullName.toLowerCase().includes(q) || f.title?.toLowerCase().includes(q) || f.bio?.toLowerCase().includes(q));
  }

  if (skills) {
    const skillList = String(skills).split(",").map(s => s.trim().toLowerCase());
    list = list.filter(f => f.skills?.some(s => skillList.includes(s.toLowerCase())));
  }

  if (country && country !== "all") {
    list = list.filter(f => f.country.toLowerCase() === String(country).toLowerCase());
  }

  if (minRate) {
    list = list.filter(f => (f.hourlyRate || 0) >= Number(minRate));
  }

  if (maxRate) {
    list = list.filter(f => (f.hourlyRate || 0) <= Number(maxRate));
  }

  if (isVerified === "true") {
    list = list.filter(f => f.isVerified === true);
  }

  res.json(list);
});

// 9. ADMIN FUNCTIONS
app.get("/api/admin/stats", authenticateUser, (req: any, res) => {
  if (req.user.role !== "admin") return res.status(403).json({ error: "Admin resource only." });

  const totalUsersCount = users.length;
  const clientsCount = users.filter(u => u.role === "client").length;
  const freelancersCount = users.filter(u => u.role === "freelancer").length;
  const totalProjectsCount = projects.length;
  const activeProjectsCount = projects.filter(p => p.status === "active").length;
  const completedProjectsCount = projects.filter(p => p.status === "completed").length;
  
  // Total platform revenue simulated (e.g. 5% fee on all approved milestones)
  const totalEarnedByFreelancers = users.filter(u => u.role === "freelancer").reduce((sum, f) => sum + (f.earnings || 0), 0);
  const simulatedCommission = Math.round(totalEarnedByFreelancers * 0.05);

  // Growth logs over past 6 months
  const monthlyStats = [
    { name: "Jan", users: 15, projects: 8, revenue: 350 },
    { name: "Feb", users: 24, projects: 12, revenue: 520 },
    { name: "Mar", users: 42, projects: 18, revenue: 940 },
    { name: "Apr", users: 65, projects: 26, revenue: 1450 },
    { name: "May", users: 95, projects: 38, revenue: 2100 },
    { name: "Jun", users: totalUsersCount, projects: totalProjectsCount, revenue: simulatedCommission || 2800 }
  ];

  res.json({
    totalUsersCount,
    clientsCount,
    freelancersCount,
    totalProjectsCount,
    activeProjectsCount,
    completedProjectsCount,
    platformRevenue: simulatedCommission || 2800,
    monthlyStats
  });
});

app.get("/api/admin/users", authenticateUser, (req: any, res) => {
  if (req.user.role !== "admin") return res.status(403).json({ error: "Admin resource only." });
  res.json(users);
});

app.post("/api/admin/users/:id/verify", authenticateUser, (req: any, res) => {
  if (req.user.role !== "admin") return res.status(403).json({ error: "Admin resource only." });
  
  const user = users.find(u => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: "User not found." });

  user.isVerified = !user.isVerified;
  res.json(user);
});

app.post("/api/admin/users/:id/suspend", authenticateUser, (req: any, res) => {
  if (req.user.role !== "admin") return res.status(403).json({ error: "Admin resource only." });
  
  const user = users.find(u => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: "User not found." });

  user.isSuspended = !user.isSuspended;
  res.json(user);
});

app.delete("/api/admin/projects/:id", authenticateUser, (req: any, res) => {
  if (req.user.role !== "admin") return res.status(403).json({ error: "Admin resource only." });
  
  const idx = projects.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Project not found." });

  projects.splice(idx, 1);
  res.json({ success: true });
});

// Dispute admin actions
app.get("/api/admin/disputes", authenticateUser, (req: any, res) => {
  if (req.user.role !== "admin") return res.status(403).json({ error: "Admin resource only." });
  const disputes = contracts.filter(c => c.status === "dispute");
  res.json(disputes);
});

app.post("/api/admin/disputes/:id/resolve", authenticateUser, (req: any, res) => {
  if (req.user.role !== "admin") return res.status(403).json({ error: "Admin resource only." });
  
  const contract = contracts.find(c => c.id === req.params.id);
  if (!contract) return res.status(404).json({ error: "Contract not found." });

  const { decision } = req.body; // 'refund_client' or 'pay_freelancer'
  if (decision === "refund_client") {
    contract.status = "cancelled";
    // Milestones refunded to client
    contract.milestones.forEach(m => {
      if (m.status === "funded" || m.status === "submitted") {
        m.status = "pending"; // returned
      }
    });
  } else {
    contract.status = "completed";
    // Release all funded milestones to freelancer
    contract.milestones.forEach(m => {
      if (m.status === "funded" || m.status === "submitted") {
        m.status = "approved";
        const fl = users.find(u => u.id === contract.freelancerId);
        if (fl) fl.earnings = (fl.earnings || 0) + m.amount;
      }
    });
  }

  // Notify both
  notifications.push({
    id: "not_" + generateId(),
    userId: contract.clientId,
    title: "Dispute Resolved",
    message: `The administrator has resolved the dispute on contract "${contract.projectTitle}" by choosing to ${decision.replace("_", " ")}.`,
    type: "contract",
    isRead: false,
    createdAt: new Date().toISOString()
  });

  notifications.push({
    id: "not_" + generateId(),
    userId: contract.freelancerId,
    title: "Dispute Resolved",
    message: `The administrator has resolved the dispute on contract "${contract.projectTitle}" by choosing to ${decision.replace("_", " ")}.`,
    type: "contract",
    isRead: false,
    createdAt: new Date().toISOString()
  });

  res.json(contract);
});


// ==========================================
// AI ASSISTANT CO-PILOT ENDPOINT
// ==========================================
app.post("/api/ai/chat", authenticateUser, async (req: any, res) => {
  const { message, history } = req.body;
  if (!message) {
    return res.status(400).json({ error: "Message content is required." });
  }

  try {
    const userRole = req.user.role;
    const userName = req.user.fullName;

    const systemInstruction = `You are "HubBot", the intelligent AI Assistant for WorkHub, a premier freelancing and contracting platform.
Your purpose is to assist ${userRole === "client" ? "Clients" : "Freelancers"} with their needs on the platform.
Current User: ${userName} (Role: ${userRole}).
${userRole === "client" ? 
`As a Client assistant, you can:
- Help draft clear and professional project descriptions.
- Suggest appropriate budget ranges, skill tags, or experience levels.
- Answer questions about contract escrow, funding milestones, and dispute resolution.
- Provide guidance on how to evaluate proposals.` : 
`As a Freelancer assistant, you can:
- Help write compelling, personalized proposals for projects.
- Help optimize profile bio, portfolio, and select hourly rates.
- Suggest skills to learn or list on the profile.
- Explain milestone submissions, escrow safety, and dispute processes.`}
Be encouraging, professional, concise, and structured. Use Markdown formatting when appropriate. Avoid mentioning that you are an AI model unless necessary, and stay in character as HubBot, the native assistant of WorkHub.`;

    const formattedContents = [
      { role: "user", parts: [{ text: `System context: ${systemInstruction}` }] },
      ...(history || []).map((h: any) => ({
        role: h.role === "user" ? "user" : "model",
        parts: [{ text: h.content }]
      })),
      { role: "user", parts: [{ text: message }] }
    ];

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedContents,
    });

    const reply = response.text || "I apologize, but I could not formulate a response at this time.";
    res.json({ reply });
  } catch (err: any) {
    console.error("Gemini AI API execution error:", err);
    res.status(500).json({ error: "Unable to reach the Gemini server. Please ensure the GEMINI_API_KEY environment secret is set up correctly in Settings > Secrets." });
  }
});


// ==========================================
// VITE DEV SERVER MIDDLEWARE & STATIC BIND
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
