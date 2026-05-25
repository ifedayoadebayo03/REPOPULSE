export interface GitHubRepoInfo {
  name: string;
  full_name: string;
  description: string;
  stargazers_count: number;
  forks_count: number;
  url: string;
  created_at: string;
  updated_at: string;
}

export interface LanguageStat {
  name: string;
  value: number;
}

export interface ActivityStat {
  week: number;
  total: number;
}

export interface ContributorStat {
  author: string;
  avatar_url: string;
  commits: number;
}

export interface AnalysisResponse {
  repo: GitHubRepoInfo;
  languages: LanguageStat[];
  activity: ActivityStat[];
  contributors: ContributorStat[];
  busFactor: number;
}
