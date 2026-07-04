export interface User {
  id: string;
  email: string;
  role: "client" | "freelancer" | "admin";
  name: string;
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
  availabilityStatus?: string;
  isVerified?: boolean;
  isSuspended?: boolean;
  portfolio?: Array<{ id: string; title: string; description: string; tech: string[]; link?: string; img?: string }>;
  createdAt: string;
}

export interface Project {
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

export interface Proposal {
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

export interface Milestone {
  id: string;
  title: string;
  dueDate: string;
  amount: number;
  status: "pending" | "funded" | "submitted" | "approved";
  submissionNotes?: string;
  submissionFile?: string;
}

export interface Contract {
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

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: string;
  fileAttachment?: { name: string; url: string };
  isRead?: boolean;
}

export interface ChatRoom {
  id: string;
  clientName: string;
  freelancerName: string;
  clientRole: string; // client id
  freelancerRole: string; // freelancer id
  projectTitle: string;
  messages: Message[];
  updatedAt: string;
}

export interface Review {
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

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "proposal" | "message" | "payment" | "contract" | "review";
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface AdminStats {
  totalUsersCount: number;
  clientsCount: number;
  freelancersCount: number;
  totalProjectsCount: number;
  activeProjectsCount: number;
  completedProjectsCount: number;
  platformRevenue: number;
  monthlyStats: Array<{ name: string; users: number; projects: number; revenue: number }>;
}
