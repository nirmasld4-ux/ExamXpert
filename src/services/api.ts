import { Exam, CurrentAffairs, UserAttempt, UserStats } from "../types";

const API_BASE = "/api";

export const api = {
  async getExams(type: 'mock' | 'previous_year' = 'mock'): Promise<Exam[]> {
    const res = await fetch(`${API_BASE}/exams?type=${type}`);
    return res.json();
  },

  async getExamDetails(id: number): Promise<Exam & { questions: any[] }> {
    const res = await fetch(`${API_BASE}/exams/${id}`);
    return res.json();
  },

  async getCurrentAffairs(): Promise<CurrentAffairs[]> {
    const res = await fetch(`${API_BASE}/current-affairs`);
    return res.json();
  },

  async submitAttempt(attempt: Omit<UserAttempt, 'id' | 'attempt_date'>): Promise<{ id: number }> {
    const res = await fetch(`${API_BASE}/attempts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(attempt),
    });
    return res.json();
  },

  async getUserStats(userId: string): Promise<{ stats: UserStats; recentAttempts: UserAttempt[] }> {
    const res = await fetch(`${API_BASE}/user/${userId}/stats`);
    return res.json();
  },
};
