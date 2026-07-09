export interface Subject {
  id: number;
  name: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateSubjectInput {
  name: string;
}