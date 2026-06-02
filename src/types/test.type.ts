export interface Subject {
  id: string;
  name: string;
}

export interface Topic {
  id: string;
  name: string;
  subject_id?: string;
}

export interface SubTopic {
  id: string;
  name: string;
  topic_id?: string;
}

export interface TestPayload {
  name: string;
  type: string;
  subject: string;
  topics: string[];
  sub_topics: string[];
  correct_marks: number;
  wrong_marks: number;
  unattempt_marks: number;
  difficulty: string;
  total_time: number;
  total_marks: number;
  total_questions: number;
  status?: string | null;
}

export interface Test {
  id: string;
  name: string;
  type?: string;
  subject?: string | Subject;
  topics?: string[] | Topic[];
  sub_topics?: string[] | SubTopic[];
  questions?: string[];
  status?: string | null;
  difficulty?: string;
  total_time?: number;
  total_marks?: number;
  total_questions?: number;
  correct_marks?: number;
  wrong_marks?: number;
  unattempt_marks?: number;
  created_at?: string;
  updated_at?: string | null;
  scheduled_date?: string | null;
  expiry_date?: string | null;
}
