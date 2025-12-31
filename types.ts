
export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  bio?: string;
  avatar?: string;
  links?: string[];
  preferences?: string[];
  joinedDate: string;
}

export interface Job {
  title: string;
  company: string;
  location: string;
  link: string;
  platform: string;
  snippet: string;
}

export interface CVData {
  fullName: string;
  email: string;
  phone: string;
  summary: string;
  experience: { company: string; role: string; period: string; desc: string }[];
  education: { school: string; degree: string; year: string }[];
  skills: string[];
}

export type CVTemplate = 'modern' | 'executive' | 'minimal' | 'technical' | 'creative' | 'academic';

export enum Page {
  DASHBOARD = 'dashboard',
  CV_BUILDER = 'cv-builder',
  JOB_FINDER = 'job-finder',
  CAREER_GUIDE = 'career-guide',
  AUTH = 'auth',
  PROFILE = 'profile'
}
