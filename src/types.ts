export interface Company {
  id: string;
  name: string;
  industry: string;
  location: string;
  is_verified: boolean;
  description: string;
  required_skills: string[];
}

export interface RoadmapStep {
  id: string;
  title: string;
  description: string;
  estimated_months: number;
  local_action: string;
  is_completed?: boolean;
}

export interface ResumeAnalysis {
  profile_title: string;
  years_of_experience: number;
  technical_skills: string[];
  soft_skills: string[];
  languages: string[];
  strengths: string[];
  weaknesses_or_gaps: string[];
  roadmap_steps: RoadmapStep[];
  ai_matching_score: number;
}

export interface JobPosting {
  id: string;
  company_id: string;
  company_name: string;
  title: string;
  description: string;
  requirements_json: string[];
  scenario_problem: string;
  scenario_key_points: string[];
  education_weight?: number;
  experience_weight?: number;
  created_at: string;
}

export interface Application {
  id: string;
  job_id: string;
  job_title: string;
  company_id: string;
  company_name: string;
  candidate_name: string;
  candidate_email: string;
  resume_text: string;
  match_score: number;
  matched_skills: string[];
  missing_skills: string[];
  recommendation: string;
  scenario_answer: string;
  scenario_score: number;
  scenario_feedback: string;
  scenario_points_matchedCount: number;
  overall_score: number;
  match_summary?: string;
  created_at: string;
}
