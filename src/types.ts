export interface Assignment {
  id: string;
  title: string;
  category: string;
  prompt: string;
  minWords: number;
  maxWords: number;
  suggestedTime: number; // in minutes
  image?: string; // Optional image URL or base64 data string
  isOverridden?: boolean; // Optional flag marking default overrides
  classCode?: string; // Scoped class code
  deadline?: string; // Optional deadline for the submission
  startDate?: string; // ISO datetime string when student can begin
  endDate?: string; // ISO datetime string when assignment closes
  isClosed?: boolean; // Manual open/close status toggle
  grammarTasks?: {
    type: "fill_in" | "mixed_paragraph" | "matching";
    sections: {
      title: string;
      subtitle?: string;
      questions: {
        id: string;
        label: string; // Question text
        hint?: string; // E.g., options in brackets or scrambled list
        placeholder?: string;
        type: "input" | "textarea" | "select";
        options?: string[]; // for select or matching
      }[];
    }[];
  };
}

export interface Submission {
  id: string;
  assignmentId: string;
  assignmentTitle: string;
  studentName: string;
  studentId: string;
  studentClass: string;
  studentClassCode?: string; // Scoped class code
  content: string;
  wordCount: number;
  submittedAt: string;
  isAudio?: boolean; // Flag if the submission contains audio speaking data

  // Grading details
  score?: string; // Score from teacher (e.g. "8.5", "9.0", "A")
  teacherComment?: string; // Overall comments
  gradedContent?: string; // Corrected/feedback essay content with markup
  isGraded?: boolean; // Released to student
  gradedAt?: string;
  isReturned?: boolean;
  isClaimed?: boolean;
  claimedBy?: string;
  claimedAt?: string;
}
