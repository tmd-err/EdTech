export interface RecentSubmission {
  id: number;
  name: string;
  exam: string;
  date: string;
  score: string;
  status: "Passed" | "Failed";
}

export interface TeacherDashboardStats {
  my_exams_count: number;
  active_exams_count: number;
  total_student_attempts: number;
  average_class_score: number;
  recent_submissions: RecentSubmission[];
  pending_grading_count?: number;
  active_exams_monitor?: {
    id: number;
    title: string;
    students_online: number;
    total_students: number;
    submissions: number;
  }[];
  upcoming_exams?: {
    id: number;
    title: string;
    subject: string;
    starts_at: string;
    class: string;
  }[];
  problematic_questions?: {
    id: number;
    question: string;
    fail_rate: number;
    exam: string;
  }[];
  my_classes?: {
    name: string;
    students_count: number;
    level: string;
  }[];
  student_queries?: {
    id: number;
    student_name: string;
    exam_title: string;
    message: string;
    date: string;
  }[];
  exam_difficulty_analytics?: {
    exam: string;
    average_score: number;
    pass_rate: number;
    fail_rate: number;
    total_score: number;
  }[];
}

export interface DepartmentDistribution {
  department: string;
  students_count: number;
  exams_count: number;
}

export interface ExamsByDepartment {
  department: string;
  passed: number;
  failed: number;
  absent: number;
}

export interface AdminDashboardStats {
  total_students: number;
  total_teachers: number;
  total_departments: number;
  total_subjects: number;
  active_exams_count: number;
  total_attempts_count: number;
  departments_distribution: DepartmentDistribution[];
  exams_by_department: ExamsByDepartment[];
  recent_activities: {
    id: number;
    type: string;
    description: string;
    date: string;
  }[];
}

export interface StudentDashboardStats {
  available_exams_count: number;
  my_attempts_count: number;
  passed_exams_count: number;
  average_score: number;
  upcoming_exams: {
    id: number;
    title: string;
    subject: string;
    duration: number;
    starts_at: string;
    ends_at: string;
    max_attempts: number;
    attempts_left: number;
  }[];
  recent_attempts: {
    id: number;
    exam: string;
    score: number;
    total_score: number;
    passing_score: number;
    status: "Passed" | "Failed";
    date: string;
  }[];
  leaderboard: {
    id: number;
    name: string;
    average_score: number;
    attempts_count: number;
    rank: number;
  }[];
  grade_trends?: {
    date: string;
    score: number;
    total_score: number;
    subject: string;
    exam: string;
  }[];
}