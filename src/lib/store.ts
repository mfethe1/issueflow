import { create } from "zustand";

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  avatar_url?: string;
}

interface Org {
  id: string;
  name: string;
  slug: string;
  plan: string;
  max_projects: number;
  max_users: number;
  max_storage_mb: number;
}

interface Project {
  id: string;
  name: string;
  description?: string;
  address?: string;
  lat?: number;
  lng?: number;
  status: string;
}

interface Issue {
  id: string;
  title: string;
  description?: string;
  category?: string;
  priority: string;
  status: string;
  lat?: number;
  lng?: number;
  project_id: string;
  assigned_to?: string;
  created_by: string;
  created_at: string;
  resolution_photo_url?: string;
  verification_photo_url?: string;
}

interface AppState {
  user: User | null;
  org: Org | null;
  projects: Project[];
  issues: Issue[];
  members: User[];
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setOrg: (org: Org | null) => void;
  setProjects: (projects: Project[]) => void;
  setIssues: (issues: Issue[]) => void;
  setMembers: (members: User[]) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useStore = create<AppState>((set) => ({
  user: null,
  org: null,
  projects: [],
  issues: [],
  members: [],
  isLoading: false,
  setUser: (user) => set({ user }),
  setOrg: (org) => set({ org }),
  setProjects: (projects) => set({ projects }),
  setIssues: (issues) => set({ issues }),
  setMembers: (members) => set({ members }),
  setLoading: (isLoading) => set({ isLoading }),
  logout: () => {
    localStorage.removeItem("if_token");
    set({ user: null, org: null, projects: [], issues: [], members: [] });
  },
}));
