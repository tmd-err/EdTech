export interface SearchUser {
  id: number;
  name: string;
  email: string;
  role: "admin" | "teacher" | "student";
}

export interface SearchExam {
  id: number;
  title: string;
  starts_at: string;
}

export interface SearchDepartment {
  id: number;
  name: string;
}

export interface SearchResults {
  users: SearchUser[];
  exams: SearchExam[];
  departments: SearchDepartment[];
}
