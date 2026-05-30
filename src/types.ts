/**
 * IDROKIUM Platform Types
 */

export type QuestionCategory = 'mathematics' | 'memory' | 'attention' | 'visual' | 'verbal';

export interface Question {
  id: string;
  questionText: string;
  type: QuestionCategory;
  options: string[];
  correctAnswerIndex: number;
  points: number;
  difficulty: 'ez' | 'medium' | 'hard';
  explanation: string;
}

export interface UserStats {
  username: string;
  iq: number;
  rank?: number;
  completedChallenges: string[]; // dates of completed daily challenges (e.g. "2026-05-30")
  solvedCount: number;
  region: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user?: UserStats;
}

export interface LeaderboardResponse {
  top3: UserStats[];
  userRank: number;
  userIQ: number;
  totalUsers: number;
}
