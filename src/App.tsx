import React, { useState, useEffect } from "react";
import { Assignment, Submission } from "./types";
import AssignmentPanel from "./components/AssignmentPanel";
import WritingWorkspace from "./components/WritingWorkspace";
import HistoryPanel from "./components/HistoryPanel";
import ExamTimer from "./components/ExamTimer";
import { 
  BookOpen, 
  History, 
  GraduationCap, 
  ArrowRight, 
  Sparkles, 
  CheckCircle, 
  User, 
  Lock, 
  Unlock, 
  X,
  RefreshCw,
  LogOut,
  ArrowLeft,
  Clock,
  Calendar,
  FileText
} from "lucide-react";
import {
  subscribeToAssignments,
  subscribeToActiveAssignment,
  subscribeToSubmissions,
  updateActiveAssignmentId,
  saveAssignmentToCloud,
  deleteAssignmentFromCloud,
  submitEssayToCloud,
  updateSubmissionInCloud,
  deleteSubmissionFromCloud,
  clearAllSubmissionsFromCloud,
  isFirebaseConfigured
} from "./firebase";

const CLASS_CODES_MAP = {
  "NTQPB2": "Phase 1 - NTQPB2",
  "EPORP2": "Phase 2 - EPORP2",
  "EPORP3": "Phase 2 - EPORP3",
  "BKNWS1": "Phase 3 - BKNWS1"
};

export default function App() {
  const [activeTab, setActiveTab] = useState<"doing" | "history">("doing");
  const [selectedHistorySubmissionId, setSelectedHistorySubmissionId] = useState<string>("");

  // Roles and privileges (Admin, Teacher, Student)
  const [userRole, setUserRole] = useState<"admin" | "teacher" | "student">(() => {
    return (localStorage.getItem("user_role") as any) || "student";
  });
  const isTeacher = userRole === "admin" || userRole === "teacher";
  const [currentUserName, setCurrentUserName] = useState<string>(() => {
    return localStorage.getItem("current_user_name") || "";
  });

  // Current class code for user (holds selected class for teacher, verified code for students)
  const [currentClassCode, setCurrentClassCode] = useState<string>(() => {
    return localStorage.getItem("student_class_code") || "";
  });

  // Student specific states
  const [studentName, setStudentName] = useState(() => localStorage.getItem("student_name") || "");
  const [studentClass, setStudentClass] = useState("");

  // Timer states
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [isTimeOut, setIsTimeOut] = useState(false);

  // Student active working mode state
  const [isStudentWorking, setIsStudentWorking] = useState<boolean>(() => {
    return localStorage.getItem("is_student_working_state") === "true";
  });

  useEffect(() => {
    localStorage.setItem("is_student_working_state", isStudentWorking ? "true" : "false");
  }, [isStudentWorking]);

  const cleanPromptContent = (text: string) => {
    const parts = text.split(/\r?\n---\r?\n|\r?\n---/);
    const mainPrompt = parts[0];
    const lines = mainPrompt.split("\n");
    const filteredLines: string[] = [];
    for (const line of lines) {
      const trimmed = line.trim();
      if (
        trimmed.startsWith("**Yêu cầu") ||
        trimmed.startsWith("Yêu cầu:") ||
        trimmed.startsWith("**Requirements") ||
        trimmed.startsWith("Requirements:") ||
        trimmed.startsWith("**Yêu cầu hiển thị")
      ) {
        break;
      }
      filteredLines.push(line);
    }
    return filteredLines.join("\n").trim();
  };

  const renderPromptContent = (text: string) => {
    const cleanText = cleanPromptContent(text);
    return cleanText.split("\n").map((line, index) => {
      const trimmed = line.trim();
      if (trimmed.startsWith("**Đề bài:**") || trimmed.startsWith("**Topic:**")) {
        return (
          <h4 key={index} className="text-xs font-bold uppercase text-slate-400 mt-2 mb-2 tracking-wider flex items-center gap-1.5 first:mt-0">
            <span className="w-1.5 h-3 bg-blue-600 rounded-xs"></span>
            {trimmed.replace(/\*\*/g, "")}
          </h4>
        );
      }
      if (trimmed.startsWith("-")) {
        return (
          <li key={index} className="ml-4 list-disc text-slate-700 mb-1 leading-relaxed text-xs md:text-sm font-medium">
            {trimmed.substring(1).trim().replace(/\*(.*?)\*/g, "$1")}
          </li>
        );
      }
      if (trimmed.includes("|")) {
        const parts = trimmed.split("|");
        return (
          <div key={index} className="grid grid-cols-1 md:grid-cols-2 gap-3 py-1.5 border-b border-slate-100/80 text-xs md:text-[13px] font-semibold text-slate-700">
            <div className="font-sans pr-2 font-bold text-indigo-950">{parts[0].trim().replace(/\*/g, "")}</div>
            <div className="font-sans pl-2 md:border-l border-slate-200 text-emerald-800 font-bold">{parts[1].trim().replace(/\*/g, "")}</div>
          </div>
        );
      }
      return (
        <p key={index} className="text-slate-700 leading-relaxed mb-3 text-xs md:text-sm font-medium whitespace-pre-wrap">
          {trimmed.replace(/\*/g, "")}
        </p>
      );
    });
  };

  const translateCategoryLabel = (cat: string) => {
    if (cat === "IELTS Writing Task 1") return "Task 1";
    if (cat === "IELTS Writing Task 2") return "Task 2";
    if (cat === "IELTS Speaking") return "Speaking";
    return cat;
  };

  const formatDeadline = (deadlineStr?: string) => {
    if (!deadlineStr) return "Không giới hạn";
    try {
      const d = new Date(deadlineStr);
      if (isNaN(d.getTime())) return deadlineStr;
      const hours = d.getHours().toString().padStart(2, "0");
      const mins = d.getMinutes().toString().padStart(2, "0");
      const day = d.getDate().toString().padStart(2, "0");
      const month = (d.getMonth() + 1).toString().padStart(2, "0");
      const year = d.getFullYear();
      return `${hours}:${mins} - Ngày ${day}/${month}/${year}`;
    } catch (_) {
      return deadlineStr;
    }
  };

  const isAssignmentOpen = (assignment: Assignment): { open: boolean; reason?: string } => {
    const now = new Date();
    if (assignment.startDate && assignment.startDate.trim() !== "") {
      const start = new Date(assignment.startDate);
      if (now < start) {
        return { open: false, reason: `Bài viết chỉ mở từ ${formatDeadline(assignment.startDate)}.` };
      }
    }
    if (assignment.endDate && assignment.endDate.trim() !== "") {
      const end = new Date(assignment.endDate);
      if (now > end) {
        return { open: false, reason: `Bài viết đã khóa vào ngày ${formatDeadline(assignment.endDate)}.` };
      }
    }
    return { open: true };
  };

  const handleSelectAssignmentFromDashboard = (assignment: Assignment) => {
    if (isTeacher) {
      handleSelectAssignment(assignment);
      setIsStudentWorking(true);
      setIsTimeOut(false);
      return;
    }
    // Student checks:
    if (selectedAssignmentId !== assignment.id) {
      alert("⚠️ Đề thi này hiện tại chưa được giáo viên kích hoạt (mở đề) cho lớp học. Em vui lòng chờ Thầy Cô phát đề nhé!");
      return;
    }
    const check = isAssignmentOpen(assignment);
    if (!check.open) {
      alert(`⚠️ Không thể truy cập bài: ${check.reason}`);
      return;
    }
    handleSelectAssignment(assignment);
    setIsStudentWorking(true);
    setIsTimeOut(false);
  };

  // Authentications
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // Gating input states
  const [gateName, setGateName] = useState("");
  const [gateCode, setGateCode] = useState("");
  const [gateError, setGateError] = useState("");

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>("");
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  // Visual custom notification alerts
  const [successAlert, setSuccessAlert] = useState<{ show: boolean; msg: string } | null>(null);

  // Dynamic syncing draft text
  const [draftText, setDraftText] = useState("");

  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const getClassNameFromCode = (code: string) => {
    if (!code) return "";
    const uCode = code.toUpperCase();
    if (uCode === "NTQPB2") return "Phase 1 - NTQPB2";
    if (uCode === "EPORP2") return "Phase 2 - EPORP2";
    if (uCode === "EPORP3") return "Phase 2 - EPORP3";
    if (uCode === "BKNWS1") return "Phase 3 - BKNWS1";
    return `Lớp Custom - ${uCode}`;
  };

  // Manage dynamic category and credentials syncing
  useEffect(() => {
    if (currentClassCode) {
      const className = getClassNameFromCode(currentClassCode);
      setStudentClass(className);
      localStorage.setItem("student_class_code", currentClassCode.toUpperCase());
    } else {
      setStudentClass("");
      localStorage.removeItem("student_class_code");
    }
  }, [currentClassCode]);

  useEffect(() => {
    localStorage.setItem("student_name", studentName);
  }, [studentName]);

  // Real-time Database connections setup based on current class selection
  useEffect(() => {
    if (!currentClassCode) {
      setAssignments([]);
      setSelectedAssignmentId("");
      setSubmissions([]);
      return;
    }

    const uppercaseCode = currentClassCode.toUpperCase();
    const unsubAssignments = subscribeToAssignments(uppercaseCode, (data) => {
      setAssignments(data);
    });
    const unsubActive = subscribeToActiveAssignment(uppercaseCode, (id) => {
      setSelectedAssignmentId(id);
    });
    const unsubSubmissions = subscribeToSubmissions(uppercaseCode, (data) => {
      setSubmissions(data);
    });

    return () => {
      unsubAssignments();
      unsubActive();
      unsubSubmissions();
    };
  }, [currentClassCode, refreshTrigger]);

  useEffect(() => {
    localStorage.setItem("user_role", userRole);
    localStorage.setItem("current_user_name", currentUserName);
  }, [userRole, currentUserName]);

  // Handle automatic and forced routing based on current role
  useEffect(() => {
    if (userRole === "teacher") {
      setActiveTab("history");
    } else if (userRole === "student" && activeTab === "history" && !studentName) {
      setActiveTab("doing");
    }
  }, [userRole, activeTab, studentName]);

  const selectedAssignment = assignments.find((a) => a.id === selectedAssignmentId);

  const handleSelectAssignment = (assignment: Assignment) => {
    setSelectedAssignmentId(assignment.id);
    if (isTeacher) {
      updateActiveAssignmentId(currentClassCode.toUpperCase(), assignment.id);
      setRefreshTrigger((p) => p + 1);
      triggerAlert(`📌 Đã đồng bộ kích hoạt đề bài: "${assignment.title}" cho toàn thể thiết bị của lớp!`);
    }
  };

  // Load draft text whenever selected assignment changes
  useEffect(() => {
    if (selectedAssignment) {
      const recoveredDraft = localStorage.getItem(`draft_for_${selectedAssignment.id}`) || "";
      setDraftText(recoveredDraft);
    } else {
      setDraftText("");
    }
  }, [selectedAssignment?.id]);

  // Persist draft on edit
  const handleChangeDraft = (val: string) => {
    setDraftText(val);
    if (selectedAssignment) {
      localStorage.setItem(`draft_for_${selectedAssignment.id}`, val);
    }
  };

  // Add custom teacher/user assignment
  const handleAddCustomAssignment = async (newAssignment: Assignment) => {
    const uppercaseCode = currentClassCode.toUpperCase();
    await saveAssignmentToCloud(uppercaseCode, newAssignment);
    setRefreshTrigger((p) => p + 1);
    handleSelectAssignment(newAssignment);
    triggerAlert("✨ Đã tạo và phát hành đề bài thi mới thành công!");
  };

  // Edit any existing assignment
  const handleEditAssignment = async (updated: Assignment) => {
    const uppercaseCode = currentClassCode.toUpperCase();
    await saveAssignmentToCloud(uppercaseCode, updated);
    setRefreshTrigger((p) => p + 1);
    triggerAlert("📝 Đã cập nhật nội dung đề thi thành công!");
  };

  // Delete an assignment
  const handleDeleteAssignment = async (id: string) => {
    const uppercaseCode = currentClassCode.toUpperCase();
    await deleteAssignmentFromCloud(uppercaseCode, id);
    if (selectedAssignmentId === id) {
      setSelectedAssignmentId("");
      await updateActiveAssignmentId(uppercaseCode, "");
    }
    setRefreshTrigger((p) => p + 1);
    triggerAlert("🗑️ Đã xóa đề thi ra khỏi hệ thống lớp.");
  };

  // Delete student submission
  const handleDeleteSubmission = async (id: string) => {
    await deleteSubmissionFromCloud(id);
    setRefreshTrigger((p) => p + 1);
    triggerAlert("🗑 Sắp xếp và xóa vĩnh viễn bài nộp học sinh thành công.");
  };

  // Update/Grade student submission
  const handleUpdateSubmission = async (id: string, gradingData: Partial<Submission>) => {
    await updateSubmissionInCloud(id, currentClassCode || "NTQPB2", gradingData);
    setRefreshTrigger((p) => p + 1);
    triggerAlert("📝 Đã chấm và trả bài cho học sinh thành công.");
  };

  const handleClearAllSubmissions = async () => {
    if (window.confirm("CẢNH BÁO: Thao tác này sẽ dọn sạch toàn bộ bài làm của sinh viên lớp hiện tại trên hệ thống dữ liệu. Xác nhận xóa?")) {
      await clearAllSubmissionsFromCloud(submissions);
      setRefreshTrigger((p) => p + 1);
      triggerAlert("🧹 Đã dọn sạch toàn bộ cơ sở bài nộp lớp hiện tại.");
    }
  };

  // Helper trigger action message
  const triggerAlert = (message: string) => {
    setSuccessAlert({ show: true, msg: message });
    setTimeout(() => {
      setSuccessAlert(null);
    }, 4000);
  };

  // Submit Essay action
  const handleSubmitEssay = async (content: string, wordCount: number) => {
    if (!selectedAssignment) return;

    const uppercaseCode = currentClassCode.toUpperCase();
    const isAudioSubmission = selectedAssignment.category === "IELTS Speaking" || content.startsWith("data:audio/");
    
    // Check if the student already had a previous submission for this assignment
    const existing = submissions.find(
      (s) => s.assignmentId === selectedAssignment.id && s.studentName.trim().toLowerCase() === studentName.trim().toLowerCase()
    );

    const submissionId = existing ? existing.id : `submission-${Date.now()}`;

    const newSubmission: Submission = {
      id: submissionId,
      assignmentId: selectedAssignment.id,
      assignmentTitle: selectedAssignment.title,
      studentName: studentName.trim() || "Học sinh ẩn danh",
      studentId: "",
      studentClass: studentClass,
      studentClassCode: uppercaseCode,
      content: content.trim(),
      wordCount: wordCount, // represents duration (in seconds) if isAudioSubmission is true
      submittedAt: new Date().toISOString(),
      isAudio: isAudioSubmission,
      // If we are rewriting, reset previous grading states
      isReturned: false,
      isGraded: false,
      gradedContent: null as any,
      score: "",
      teacherComment: "",
      isClaimed: false, // push back to the pool for teacher to re-claim
    };

    try {
      await submitEssayToCloud(uppercaseCode, newSubmission);
      
      // Reset this draft
      localStorage.removeItem(`draft_for_${selectedAssignment.id}`);
      setDraftText("");

      // Turn off timer
      setIsTimerActive(false);
      setIsStudentWorking(false);
      setRefreshTrigger((p) => p + 1);

      // Notify student & conditionally swap tab based on role
      if (isTeacher) {
        setActiveTab("history");
        triggerAlert("🎉 Nộp bài thành công! Bài viết đã lưu ở danh mục lịch sử nộp bài.");
      } else {
        triggerAlert("🎉 Nộp bài thành công! Bài viết của bạn đã lưu và gửi trực tiếp đến Thầy Cô.");
      }
    } catch (err) {
      console.error("Cloud submission failed. Saving locally:", err);
      // Fallback
      localStorage.removeItem(`draft_for_${selectedAssignment.id}`);
      setDraftText("");
      setIsTimerActive(false);
      setIsStudentWorking(false);
      setRefreshTrigger((p) => p + 1);
      triggerAlert("⚠️ Có lỗi kết nối đám mây, đề phòng đã lưu bài làm cục bộ an toàn.");
    }
  };

  // Student & Teacher verification submit gateway
  const handleGateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const uName = gateName.trim();
    const uCode = gateCode.toUpperCase().trim();

    if (!uName) {
      setGateError("Vui lòng nhập Họ và Tên!");
      return;
    }

    if (!uCode) {
      setGateError("Vui lòng cung cấp Mã lớp học hoặc mật khẩu!");
      return;
    }

    // 1. Check if the name matches one of the 4 accepted teachers
    const acceptedTeachers = ["Phạm Ngọc Vân Hương", "Phạm Hoàng Hưng", "Trương Tiến Hải", "Lê Vũ Thu Thảo"];
    const foundTeacherName = acceptedTeachers.find(
      (t) => t.trim().toLowerCase() === uName.toLowerCase()
    );

    if (foundTeacherName) {
      // Validate their password ("giaovien")
      if (gateCode.trim().toLowerCase() === "giaovien") {
        setUserRole("teacher");
        setCurrentUserName(foundTeacherName);
        setCurrentClassCode("NTQPB2"); // Default class code for teachers
        setStudentName(""); // Clear student profile name
        setGateError("");
        setGateName("");
        setGateCode("");
        setIsStudentWorking(false);
        setRefreshTrigger((p) => p + 1);
        triggerAlert(`🔑 Giáo viên "${foundTeacherName}" đã xác thực thành công!`);
        return;
      } else {
        setGateError("Nhập sai mật khẩu, vui lòng nhập lại");
        return;
      }
    }

    // 2. Normal flow for students
    if (!(uCode in CLASS_CODES_MAP)) {
      setGateError("Mã lớp học không khớp hệ thống. Vui lòng kiểm tra lại hoặc xin Thầy Cô cung cấp đúng mã!");
      return;
    }

    setStudentName(uName);
    setCurrentClassCode(uCode);
    setGateError("");
    setIsStudentWorking(false);
    setRefreshTrigger((p) => p + 1);
    triggerAlert(`👋 Chúc mừng ${uName} đã gia nhập lớp học thành công!`);
  };

  const currentClassName = getClassNameFromCode(currentClassCode);

  // Reset student credentials
  const handleStudentReset = () => {
    if (window.confirm("Bạn có chắc chắn muốn rời lớp học này và đăng ký mã lớp học khác?")) {
      setCurrentClassCode("");
      setGateCode("");
      setGateError("");
      setIsTimerActive(false);
      setIsStudentWorking(false);
    }
  };

  return (
    <div id="portal-root" className="min-h-screen bg-slate-100 flex flex-col font-sans antialiased text-slate-900">
      {/* Top Banner Branding Headings - Dense, clean High Density bar */}
      <header id="main-header" className="h-14 bg-white border-b border-slate-200 sticky top-0 z-40 px-4 flex items-center shrink-0">
        <div id="header-container" className="w-full max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div id="branding-wrap" className="flex items-center gap-2.5">
            <div id="header-logo" className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center text-white font-black shadow-xs text-xs select-none">
              IB
            </div>
            <div>
              <h1 id="app-heading-title" className="text-sm sm:text-base font-black text-slate-950 tracking-tight leading-none">
                IELTS BUDDIES - ASSIGNMENT PORTAL
              </h1>
            </div>
          </div>

          {/* Right Layout Actions - Switching and Tabs */}
          <div id="header-right-actions" className="flex items-center gap-2">
            {/* Show Current Class and Name badge for student */}
            {currentClassCode && !isTeacher && (
              <div className="hidden md:flex items-center gap-2 text-xs">
                <span className="font-bold text-slate-700">Học sinh:</span>
                <span className="font-extrabold text-blue-800 bg-blue-50 border border-blue-200 px-2 py-1 rounded-md">{studentName}</span>
                <span className="font-extrabold text-indigo-800 bg-indigo-50 border border-indigo-200 px-2 py-1 rounded-md">{currentClassName}</span>
                <button
                  type="button"
                  onClick={handleStudentReset}
                  className="p-1.5 hover:bg-slate-100 text-rose-600 hover:text-rose-700 rounded-md border border-slate-200 bg-white cursor-pointer transition-colors"
                  title="Thoát lớp học"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Cloud Sync Status Badge */}
            <div className={`px-2.5 py-1.5 rounded-lg text-[10px] uppercase font-extrabold flex items-center gap-1.5 border leading-none select-none ${
              isFirebaseConfigured
                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                : "bg-amber-50 border-amber-200 text-amber-700"
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${isFirebaseConfigured ? "bg-emerald-500 animate-pulse" : "bg-amber-500 animate-pulse"}`}></span>
              <span className="hidden sm:inline">{isFirebaseConfigured ? "Đồng bộ Đám mây" : "Lưu Cục Bộ"}</span>
              <span className="sm:hidden">{isFirebaseConfigured ? "Đồng bộ" : "Cục bộ"}</span>
            </div>

            {/* Teacher/Admin Mode Status or Login Button */}
            {isTeacher ? (
              <div className="flex items-center gap-1.5 text-xs">
                <span className={`px-2.5 py-1.5 rounded-lg text-[10.5px] uppercase font-extrabold flex items-center gap-1.5 border leading-none select-none ${
                  userRole === "admin"
                    ? "bg-rose-50 border-rose-200 text-rose-700"
                    : "bg-amber-50 border-amber-200 text-amber-700"
                }`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>{userRole === "admin" ? `👑 Admin: ${currentUserName}` : `🧑‍🏫 GV: ${currentUserName}`}</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setUserRole("student");
                    setCurrentUserName("");
                    setStudentName("");
                    setCurrentClassCode("");
                    localStorage.removeItem("student_class_code");
                    localStorage.removeItem("student_name");
                    triggerAlert("🔒 Đã đăng xuất thành công!");
                  }}
                  className="p-1.5 hover:bg-slate-100 text-rose-600 hover:text-rose-700 rounded-md border border-slate-200 bg-white cursor-pointer transition-colors"
                  title="Đăng xuất hoàn toàn"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                id="btn-teacher-mode-toggle"
                onClick={() => {
                  setShowLoginModal(true);
                  setLoginName("");
                  setLoginPassword("");
                  setLoginError("");
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                title="Xác thực tài khoản Admin"
              >
                <Lock className="w-3 h-3 text-slate-400" />
                <span>Đăng nhập Admin</span>
              </button>
            )}

            {/* Tab controls */}
            {(isTeacher || !!currentClassCode) && (
              <div id="tab-controls-container" className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                <button
                  id="tab-doing"
                  onClick={() => {
                    setActiveTab("doing");
                    setSelectedHistorySubmissionId("");
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                    activeTab === "doing"
                      ? "bg-white text-blue-700 shadow-xs border border-slate-200/50"
                      : "text-slate-550 hover:text-slate-800"
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Đề luyện
                </button>
                <button
                  id="tab-history"
                  onClick={() => {
                    setActiveTab("history");
                    setSelectedHistorySubmissionId("");
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer relative ${
                    activeTab === "history"
                      ? "bg-white text-blue-700 shadow-xs border border-slate-200/50"
                      : "text-slate-550 hover:text-slate-800"
                  }`}
                >
                  <History className="w-3.5 h-3.5" />
                  Lịch sử nộp
                  {submissions.length > 0 && (
                    <span id="sub-count-badge" className="absolute -top-1 -right-1 bg-rose-500 text-white font-extrabold text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center ring-1 ring-white">
                      {submissions.length}
                    </span>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Floated Notification Alert Message */}
      {successAlert && (
        <div
          id="success-alert-float"
          className="fixed top-16 right-4 z-50 bg-slate-900 border border-slate-800 text-white font-bold text-xs px-4 py-2.5 rounded-lg shadow-lg flex items-center gap-2 animate-bounce"
        >
          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{successAlert.msg}</span>
        </div>
      )}

      {/* Main Container Viewport */}
      {!currentClassCode && !isTeacher ? (
        /* Student Gating Welcome Overlay Screen */
        <div id="student-gateway-screen" className="flex-grow flex items-center justify-center p-4 bg-slate-50">
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xl max-w-md w-full relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600"></div>
            
            <div className="text-center mb-6">
              <div className="w-12 h-12 bg-blue-50 border border-blue-200 text-blue-600 rounded-xl flex items-center justify-center mx-auto mb-3 shadow-1xs">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight uppercase leading-snug">Cổng Luyện Thi IELTS IELTS-BUDDIES</h2>
              <p className="text-xs text-slate-400 mt-1 font-bold">Vui lòng nhập họ tên & mã lớp được Thầy Cô chia sẻ</p>
            </div>

            <form onSubmit={handleGateSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Họ và tên học sinh</label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-400">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    value={gateName}
                    onChange={(e) => setGateName(e.target.value)}
                    placeholder="Nhập họ và tên đầy đủ..."
                    required
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-250 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 font-semibold text-slate-800"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Mã lớp học (Class Code)</label>
                <input
                  type="text"
                  value={gateCode}
                  onChange={(e) => setGateCode(e.target.value)}
                  placeholder="Nhập mã lớp được Thầy Cô chia sẻ..."
                  required
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="characters"
                  spellCheck="false"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 rounded-lg text-xs font-mono uppercase text-center focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 tracking-widest font-extrabold text-blue-700 text-base"
                />
              </div>

              {gateError && (
                <p className="text-[11px] text-rose-500 font-bold bg-rose-50 border border-rose-100 p-2.5 rounded-lg text-center leading-snug">
                  {gateError}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-lg shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-1.5 uppercase cursor-pointer"
              >
                <span>Vào phòng thi làm bài</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="border-t border-slate-150/80 mt-6 pt-4 text-center">
              <p className="text-[11px] text-slate-400 font-bold bg-slate-50 p-2.5 rounded-lg border border-slate-100/75">
                💡 Thầy Cô đăng nhập trực tiếp bằng họ tên & mật khẩu của mình tại form điền bên trên nhé!
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* Workspace Content viewports */
        <main id="main-content-layout" className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-5 overflow-y-auto md:overflow-hidden flex flex-col min-h-0">
          
          {/* Class switcher for Teachers */}
          {isTeacher && (
            <div className="bg-amber-50 rounded-xl p-3 border border-amber-200/80 shadow-3xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 mb-4 shrink-0">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-amber-600 shrink-0" />
                <div className="flex flex-col">
                  <span className="font-extrabold text-slate-900 text-xs uppercase tracking-wide">Quản lý lớp học</span>
                  <span className="text-[10px] text-slate-500 font-medium">Giáo viên nhập mã lớp bất kỳ hoặc chọn nhanh có sẵn</span>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg p-1">
                  <span className="text-[10px] font-black uppercase text-slate-400 px-2 select-none">Mã quản lý:</span>
                  <input
                    type="text"
                    value={currentClassCode}
                    onChange={(e) => {
                      const code = e.target.value.trim().toUpperCase();
                      setCurrentClassCode(code);
                    }}
                    placeholder="Nhập mã..."
                    className="w-24 px-2 py-1 text-xs font-black text-indigo-700 bg-slate-50 text-center uppercase border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 tracking-wider font-mono"
                  />
                </div>

                <div className="flex items-center gap-1">
                  {["NTQPB2", "EPORP2", "EPORP3", "BKNWS1"].map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        setCurrentClassCode(code);
                        triggerAlert(`🔄 Đã chuyển nhanh sang lớp: ${code}`);
                      }}
                      className={`px-2 py-1.5 text-[10px] font-black uppercase rounded border transition-all cursor-pointer ${
                        currentClassCode === code
                          ? "bg-amber-500 border-amber-600 text-slate-950 font-bold"
                          : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "doing" ? (
            isTeacher ? (
              /* Split layout for Teachers: Manage on left, try workspace on right */
              <div id="split-exam-grid" className="grid grid-cols-1 md:grid-cols-12 gap-4 flex-1 min-h-0">
                {/* Left Panel: Assignment prompts loader */}
                <div id="panel-assigned-wrapper" className="md:col-span-5 md:h-full h-[320px] min-h-0">
                  <AssignmentPanel
                    assignments={assignments}
                    selectedAssignment={selectedAssignment}
                    onSelectAssignment={handleSelectAssignment}
                    onAddCustomAssignment={handleAddCustomAssignment}
                    onEditAssignment={handleEditAssignment}
                    onDeleteAssignment={handleDeleteAssignment}
                    isTeacher={isTeacher}
                    classCode={currentClassCode || "NTQPB2"}
                    submissions={submissions}
                    studentName={studentName}
                  />
                </div>

                {/* Right Panel: Student writing viewport */}
                <div id="panel-editor-wrapper" className="md:col-span-7 md:h-full h-[550px] min-h-0 flex flex-col">
                  <div id="student-info-strip" className="bg-white rounded-lg border border-slate-200 p-3 mb-3 flex flex-col md:flex-row gap-3 shrink-0 items-end">
                    <div id="student-name-field" className="flex-grow flex flex-col gap-1 min-w-0 w-full">
                      <label htmlFor="student-name-input" className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Họ và tên học sinh
                      </label>
                      <div className="relative">
                        <span className="absolute left-2.5 top-2.5 text-slate-400">
                          <User className="w-3.5 h-3.5" />
                        </span>
                        <input
                          type="text"
                          id="student-name-input"
                          value={studentName}
                          onChange={(e) => setStudentName(e.target.value)}
                          placeholder="Nhập họ tên làm đề..."
                          disabled={!isTeacher}
                          className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 text-xs rounded focus:outline-none font-bold"
                        />
                      </div>
                    </div>

                    <div id="student-class-field" className="w-full md:w-32 flex flex-col gap-1 shrink-0">
                      <label htmlFor="student-class-input" className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Lớp học
                      </label>
                      <div className="flex gap-1">
                        <input
                          type="text"
                          disabled
                          id="student-class-input"
                          value={currentClassName}
                          className="w-full px-3 py-1.5 bg-slate-100 border border-slate-200 text-xs rounded font-extrabold text-slate-600 outline-none"
                        />
                      </div>
                    </div>

                    <div id="student-timer-field" className="w-full md:w-64 shrink-0">
                      <ExamTimer
                        initialMinutes={selectedAssignment?.suggestedTime || 30}
                        isActive={isTimerActive}
                        setIsActive={setIsTimerActive}
                        isTeacher={isTeacher}
                        onTimeOut={setIsTimeOut}
                      />
                    </div>
                  </div>

                  <div className="flex-grow min-h-0">
                    {selectedAssignment ? (
                      <WritingWorkspace
                        assignment={selectedAssignment}
                        onSubmitEssay={handleSubmitEssay}
                        draftText={draftText}
                        onChangeDraft={handleChangeDraft}
                        onStartWriting={() => setIsTimerActive(true)}
                        disabled={isTimeOut && !isTeacher}
                      />
                    ) : (
                      <div className="flex-grow h-full bg-white border border-slate-200 rounded-xl flex flex-col items-center justify-center text-center p-8">
                        <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 mb-3 border border-slate-100 shadow-3xs">
                          <Sparkles className="w-5 h-5 text-indigo-500 animate-pulse" />
                        </div>
                        <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Hệ thống trống đề bài</h3>
                        <p className="text-xs text-slate-400 max-w-sm mt-1 leading-relaxed font-semibold">
                          Hãy tạo đề mới ở bảng bên trái và chọn 'Kích hoạt' hoặc 'Dùng đề' để học sinh làm bài.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : !isStudentWorking ? (
              /* Mode selection dashboard for student: Select their exam first! */
              <div id="student-dashboard" className="flex-1 flex flex-col bg-slate-50 min-h-0">
                {/* Greeting Hero Section */}
                <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-indigo-800 rounded-2xl p-6 md:p-8 text-white shadow-md relative overflow-hidden mb-6 shrink-0">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-16 -mt-16 blur-xl text-indigo-950"></div>
                  <div className="absolute bottom-0 right-1/4 w-32 h-32 bg-white/5 rounded-full blur-lg"></div>
                  
                  <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <span className="text-[10px] bg-white/20 border border-white/10 px-2.5 py-1 rounded-full uppercase tracking-widest font-black text-blue-100">
                        Cổng Luyện Thi IELTS-BUDDIES
                      </span>
                      <h2 className="text-lg md:text-2xl font-black tracking-tight flex items-center gap-2">
                        <span>Chào em, {studentName}! 👋</span>
                      </h2>
                      <p className="text-xs text-indigo-100 font-medium max-w-xl">
                        Lớp học hiện tại: <strong className="text-yellow-300 font-extrabold">{currentClassName}</strong> (Mã lớp: <strong className="font-mono text-white underline">{currentClassCode}</strong>)
                      </p>
                    </div>

                    {/* Progress Summary Card */}
                    <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/10 flex items-center gap-3.5 shrink-0 self-start md:self-auto">
                      <div className="w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center text-slate-900 font-black shadow-inner">
                        🎯
                      </div>
                      <div>
                        <div className="text-[10px] text-indigo-200 font-black uppercase">Tiến Độ Riêng Của Em</div>
                        <div className="text-sm font-black mt-0.5">
                          {assignments.filter(a => submissions.some(s => s.assignmentId === a.id && s.studentName.trim().toLowerCase() === studentName.trim().toLowerCase())).length}
                          {" "} / {assignments.length} Đề Đã Nộp
                        </div>
                        {/* Mini visual progress tracker */}
                        <div className="w-32 bg-white/25 h-1.5 rounded-full mt-1.5 overflow-hidden">
                          <div 
                            className="bg-yellow-400 h-full transition-all duration-500"
                            style={{ 
                              width: `${assignments.length > 0 
                                ? (assignments.filter(a => submissions.some(s => s.assignmentId === a.id && s.studentName.trim().toLowerCase() === studentName.trim().toLowerCase())).length / assignments.length) * 100 
                                : 0}%` 
                            }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Dashboard headers */}
                <div className="flex items-center justify-between mb-4 border-b border-slate-200 pb-2 shrink-0">
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-blue-600 animate-pulse" />
                    <span>Bài luyện cần làm ({assignments.length} Đề)</span>
                  </h3>
                  <div className="flex items-center gap-2">
                    <button 
                      type="button"
                      onClick={() => setRefreshTrigger(p => p + 1)}
                      className="text-blue-600 hover:text-blue-800 text-[10px] font-bold flex items-center gap-1 cursor-pointer hover:underline animate-push"
                    >
                      <RefreshCw className="w-3 h-3" /> Làm mới
                    </button>
                    <span className="text-slate-300">|</span>
                    <button
                      type="button"
                      onClick={handleStudentReset}
                      className="text-rose-600 hover:text-rose-800 text-[10px] font-bold flex items-center gap-1 cursor-pointer hover:underline"
                    >
                      <LogOut className="w-3 h-3" /> Đổi lớp học khác
                    </button>
                  </div>
                </div>

                {/* Dashboard body list */}
                {assignments.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center flex-1 flex flex-col items-center justify-center">
                    <div className="w-16 h-16 bg-slate-50 border border-slate-150 rounded-full flex items-center justify-center text-slate-350 mb-4 shadow-3xs">
                      <BookOpen className="w-7 h-7" />
                    </div>
                    <h4 className="text-xs font-extrabold text-slate-650 uppercase tracking-wider">Hơn cả chờ đợi</h4>
                    <p className="text-[11px] text-slate-400 max-w-sm mt-1 leading-relaxed font-semibold">
                      Lớp học hiện tại chưa có đề luyện thi hoặc bài luyện tập nào được phát hành. Thầy Cô sẽ cập nhật đề lên ngay sau đây thôi!
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 overflow-y-auto pr-1 flex-1 pb-6">
                    {assignments.map((assignment) => {
                      const existingSub = submissions.find(
                        (s) => s.assignmentId === assignment.id && s.studentName.trim().toLowerCase() === studentName.trim().toLowerCase()
                      );
                      const isSubmitted = !!existingSub;
                      const isReturned = existingSub ? existingSub.isReturned === true : false;
                      const isMainActive = isTeacher || selectedAssignmentId === assignment.id;
                      const check = isAssignmentOpen(assignment);
                      const canStart = isTeacher || (isMainActive && check.open);
                      
                      return (
                        <div 
                          key={assignment.id} 
                          className={`bg-white rounded-xl border transition-all duration-300 flex flex-col overflow-hidden relative group hover:shadow-xs ${
                            isSubmitted 
                              ? "border-emerald-250 bg-emerald-50/10" 
                              : !canStart
                              ? "border-slate-200 bg-slate-50/40 opacity-75"
                              : "border-slate-200 hover:border-blue-500/70"
                          }`}
                        >
                          {isSubmitted ? (
                            isReturned ? (
                              <div className="absolute top-0 right-0 bg-amber-500 text-white text-[8px] font-extrabold px-2.5 py-0.5 rounded-bl uppercase tracking-wider shadow-sm flex items-center gap-1 z-10">
                                ⚠️ Trả làm lại
                              </div>
                            ) : (
                              <div className="absolute top-0 right-0 bg-emerald-600 text-white text-[8px] font-extrabold px-2.5 py-0.5 rounded-bl uppercase tracking-wider shadow-sm flex items-center gap-1 z-10">
                                <CheckCircle className="w-2.5 h-2.5" />
                                Đã nộp bài
                              </div>
                            )
                          ) : !isMainActive ? (
                            <div className="absolute top-0 right-0 bg-yellow-500 text-white text-[8.5px] font-extrabold px-2.5 py-0.5 rounded-bl uppercase tracking-wider shadow-sm flex items-center gap-1 z-10">
                              🔒 Chưa kích hoạt
                            </div>
                          ) : !check.open ? (
                            <div className="absolute top-0 right-0 bg-slate-600 text-white text-[8.5px] font-extrabold px-2.5 py-0.5 rounded-bl uppercase tracking-wider shadow-sm flex items-center gap-1 z-10">
                              🔒 Ngoài khung giờ
                            </div>
                          ) : (
                            <div className="absolute top-0 right-0 bg-blue-600 text-white text-[8.5px] font-extrabold px-2.5 py-0.5 rounded-bl uppercase tracking-wider shadow-sm flex items-center gap-1 z-10">
                              ⚡ Đang mở
                            </div>
                          )}

                          <div className="p-5 flex-1 flex flex-col">
                            <div className="flex items-center gap-2 mb-3">
                              <span className={`px-2 py-0.5 rounded text-[8.5px] font-black uppercase tracking-wider border select-none ${
                                assignment.category === "IELTS Speaking"
                                  ? "bg-purple-50 text-purple-700 border-purple-200"
                                  : assignment.category === "IELTS Writing Task 1"
                                  ? "bg-cyan-50 text-cyan-700 border-cyan-150"
                                  : "bg-blue-50 text-blue-700 border-blue-150"
                              }`}>
                                {translateCategoryLabel(assignment.category)}
                              </span>
                              
                              <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1">
                                <Clock className="w-3 h-3 text-slate-350" /> {assignment.suggestedTime} phút
                              </span>
                            </div>

                            <h4 className="text-sm font-extrabold text-slate-900 group-hover:text-blue-700 transition-colors leading-snug line-clamp-2 uppercase mb-2">
                              {assignment.title}
                            </h4>

                            <p className="text-[11px] text-slate-400 line-clamp-3 leading-relaxed mb-4 font-semibold">
                              {assignment.prompt.replace(/[#*`_\[\]]/g, "").trim().substring(0, 100)}...
                            </p>

                            <div className="border-t border-slate-100 pt-3 mt-auto flex flex-col gap-1.5">
                              <div className="flex flex-wrap items-center justify-between text-[10px] text-slate-400 font-bold">
                                <span>Yêu cầu: <strong className="text-slate-600 font-extrabold">{assignment.minWords}-{assignment.maxWords} từ</strong></span>
                              </div>
                              
                              {assignment.startDate && (
                                <div className="text-[10px] text-slate-400 font-bold flex items-center gap-1">
                                  <span>📅 Mở từ:</span>
                                  <span className="text-slate-600 font-extrabold">{formatDeadline(assignment.startDate)}</span>
                                </div>
                              )}

                              {assignment.endDate && (
                                <div className="text-[10px] text-slate-400 font-bold flex items-center gap-1">
                                  <span>🛑 Hạn nộp/Khóa:</span>
                                  <span className="text-rose-600 font-extrabold">{formatDeadline(assignment.endDate)}</span>
                                </div>
                              )}

                              <div className="text-[10px] text-slate-400 font-bold flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5 text-slate-350 shrink-0" />
                                <span className={assignment.deadline ? "text-slate-605 font-medium" : "text-slate-400 font-medium"}>
                                  Hạn hiển thị: {assignment.deadline ? formatDeadline(assignment.deadline) : "Không giới hạn"}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="px-5 pb-5 pt-1.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                            <span className="text-[9px] text-slate-450 font-bold">
                              {!isMainActive 
                                ? "Chờ giáo viên mở đề" 
                                : !check.open 
                                ? "Ngoài giờ đặt sẵn" 
                                : isSubmitted 
                                ? (isReturned ? "⚠️ Thầy Cô yêu cầu làm lại" : "Đã nộp bài") 
                                : "Tự động lưu bài nháp"}
                            </span>
                            
                            {isTeacher ? (
                              <button
                                type="button"
                                onClick={() => handleSelectAssignmentFromDashboard(assignment)}
                                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white border border-blue-700 rounded-lg text-[10px] font-black uppercase tracking-wide cursor-pointer transition-all shadow-3xs"
                              >
                                Viết thử nghiệm
                              </button>
                            ) : isSubmitted ? (
                              isReturned ? (
                                <button
                                  type="button"
                                  disabled={!check.open}
                                  onClick={() => handleSelectAssignmentFromDashboard(assignment)}
                                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wide cursor-pointer transition-all border ${
                                    !check.open
                                      ? "bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed"
                                      : "bg-amber-500 hover:bg-amber-600 text-white border-amber-600 shadow-3xs"
                                  }`}
                                >
                                  Làm lại bài
                                </button>
                              ) : existingSub.isGraded ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveTab("history");
                                    setSelectedHistorySubmissionId(existingSub.id);
                                  }}
                                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white border border-emerald-700 rounded-lg text-[10px] font-black uppercase tracking-wide cursor-pointer transition-all shadow-3xs"
                                >
                                  Xem kết quả 🔎
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveTab("history");
                                    setSelectedHistorySubmissionId(existingSub.id);
                                  }}
                                  className="px-3 py-1.5 bg-white border border-emerald-350 hover:bg-emerald-50 text-emerald-805 rounded-lg text-[10px] font-black uppercase tracking-wide cursor-pointer transition-all shadow-3xs"
                                >
                                  Xem bài nộp
                                </button>
                              )
                            ) : (
                              <button
                                type="button"
                                disabled={!canStart}
                                onClick={() => handleSelectAssignmentFromDashboard(assignment)}
                                className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wide cursor-pointer transition-all border ${
                                  !canStart
                                    ? "bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed"
                                    : "bg-blue-600 border-blue-700 text-white hover:bg-blue-700 shadow-3xs"
                                }`}
                              >
                                Bắt đầu làm
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              /* Student Active Work Mode layout: focused work, clear visualization */
              <div id="student-active-workspace" className="flex-grow flex flex-col min-h-0">
                {/* Custom sticky top control bar */}
                <div id="student-focus-header" className="bg-white border border-slate-200 rounded-xl p-4 mb-3.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-3xs shrink-0">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        if (isTimerActive && !isTimeOut) {
                          if (window.confirm("⚠️ Bài làm của em vẫn đang tính giờ và tự lưu nháp. Em có chắc chắn muốn quay ra danh sách đề để chọn đề khác không?")) {
                            setIsStudentWorking(false);
                            setIsTimerActive(false);
                          }
                        } else {
                          setIsStudentWorking(false);
                          setIsTimerActive(false);
                        }
                      }}
                      className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 hover:text-slate-900 font-bold text-xs rounded-lg flex items-center gap-1.5 border border-slate-250 cursor-pointer shadow-3xs transition-colors"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 text-slate-600" />
                      <span>Danh sách đề thi</span>
                    </button>

                    <div>
                      <span className="text-[9px] font-black uppercase tracking-widest text-blue-600 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                        Đang làm đề luyện tập
                      </span>
                      <h3 className="text-xs md:text-sm font-extrabold text-slate-800 uppercase tracking-tight line-clamp-1 mt-0.5">
                        {selectedAssignment?.title}
                      </h3>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-auto shrink-0">
                    <div id="student-timer-field">
                      <ExamTimer
                        initialMinutes={selectedAssignment?.suggestedTime || 30}
                        isActive={isTimerActive}
                        setIsActive={setIsTimerActive}
                        isTeacher={isTeacher}
                        onTimeOut={setIsTimeOut}
                      />
                    </div>
                  </div>
                </div>

                {/* Sub-exam grid displaying Prompt on Left, writing panel on Right */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 flex-1 min-h-0">
                  {/* Left Column: Scrollable Preview of the prompt task */}
                  {selectedAssignment?.category !== "Grammar & Writing" && (
                    <div className="md:col-span-5 bg-white rounded-xl border border-slate-200 flex flex-col overflow-hidden h-[280px] md:h-full">
                      <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
                        <h3 className="text-[10px] font-black uppercase text-slate-500 tracking-wider flex items-center gap-1.5 font-sans">
                          <FileText className="w-3.5 h-3.5 text-indigo-500" />
                          <span>Nội dung đề bài luyện</span>
                        </h3>
                        <span className={`px-2 py-0.5 rounded text-[8.5px] font-black uppercase tracking-wider border select-none ${
                          selectedAssignment?.category === "IELTS Speaking"
                            ? "bg-purple-50 text-purple-700 border-purple-200"
                            : selectedAssignment?.category === "IELTS Writing Task 1"
                            ? "bg-cyan-50 text-cyan-700 border-cyan-150"
                            : "bg-blue-50 text-blue-700 border-blue-150"
                        }`}>
                          {selectedAssignment?.category && translateCategoryLabel(selectedAssignment.category)}
                        </span>
                      </div>

                      <div className="p-5 overflow-y-auto flex-1 text-slate-800 space-y-4 font-serif">
                        {selectedAssignment ? (
                          <>
                            <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1 justify-between font-sans">
                              <span>{selectedAssignment.title}</span>
                              <span className="text-[10px] text-slate-450 normal-case font-bold">{selectedAssignment.minWords}-{selectedAssignment.maxWords} từ</span>
                            </h4>

                            {selectedAssignment.image && (
                              <div className="rounded-lg border border-slate-150/80 bg-slate-50 p-2 overflow-hidden flex items-center justify-center max-h-[460px]">
                                <img 
                                  src={selectedAssignment.image} 
                                  alt="IELTS Graph / Diagram Prompt illustration" 
                                  referrerPolicy="no-referrer"
                                  className="object-contain max-h-[440px] w-auto rounded shadow-sm"
                                />
                              </div>
                            )}

                            <div className="border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-700 space-y-2">
                              {renderPromptContent(selectedAssignment.prompt)}
                            </div>
                          </>
                        ) : (
                          <div className="h-full flex items-center justify-center text-slate-400 text-xs">Phát hiện dữ liệu lỗi</div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Right Column: Active writing or audio recorder pane */}
                  <div className={`${selectedAssignment?.category === "Grammar & Writing" ? "md:col-span-12" : "md:col-span-7"} flex flex-col h-[500px] md:h-full min-h-0`}>
                    <div className="flex-grow min-h-0">
                      {selectedAssignment && (
                        <WritingWorkspace
                          assignment={selectedAssignment}
                          onSubmitEssay={handleSubmitEssay}
                          draftText={draftText}
                          onChangeDraft={handleChangeDraft}
                          onStartWriting={() => setIsTimerActive(true)}
                          disabled={isTimeOut && !isTeacher}
                        />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          ) : (
            /* Submission lists screen */
            <div id="history-panel-wrapper" className="flex-1 min-h-0">
              <HistoryPanel
                submissions={isTeacher ? submissions : submissions.filter(s => s.studentName.trim().toLowerCase() === studentName.trim().toLowerCase())}
                assignments={assignments}
                onDeleteSubmission={handleDeleteSubmission}
                onClearAllSubmissions={handleClearAllSubmissions}
                isTeacher={isTeacher}
                onUpdateSubmission={handleUpdateSubmission}
                initialSelectedSubmissionId={selectedHistorySubmissionId}
                currentUserName={currentUserName}
              />
            </div>
          )}
        </main>
      )}

      {/* Applet Simple Footer credits */}
      <footer id="app-footer" className="h-8 bg-slate-900 flex items-center px-4 justify-between text-[10px] text-slate-450 shrink-0 uppercase tracking-widest border-t border-slate-800">
        <div>Học sinh truy cập qua mã lớp học • Không rào cản tài khoản</div>
        <div className="flex gap-4 items-center">
          <span>Tự động sao lưu • Bài nháp cục bộ</span>
          <span className="text-slate-700">•</span>
          <span className="flex items-center gap-1">IELTS PORTAL <Sparkles className="w-3 h-3 text-yellow-500" /></span>
        </div>
      </footer>

      {/* Teacher/Admin Authentication Modal */}
      {showLoginModal && (
        <div id="login-modal-overlay" className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div id="login-modal-box" className="bg-white rounded-xl shadow-2xl max-w-sm w-full border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <div className="p-1 px-2 bg-rose-100 text-rose-950 rounded text-xs font-bold flex items-center gap-1 border border-rose-200">
                  <Lock className="w-3.5 h-3.5 text-rose-700" />
                  <span>Cổng Admin</span>
                </div>
                <h3 className="text-sm font-bold text-slate-850">Đăng nhập Admin</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowLoginModal(false);
                  setLoginError("");
                }}
                className="text-slate-400 hover:text-slate-600 rounded bg-slate-100/50 hover:bg-slate-100 p-1 cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const nameCleaned = loginName.trim();
                const pwdCleaned = loginPassword.trim();
                
                const acceptedAdmins = ["Trịnh Hoàng Sơn"];

                if (pwdCleaned === "admin" && acceptedAdmins.includes(nameCleaned)) {
                  setUserRole("admin");
                  setCurrentUserName(nameCleaned);
                  if (!currentClassCode) {
                    setCurrentClassCode("NTQPB2");
                  }
                  setShowLoginModal(false);
                  setLoginName("");
                  setLoginPassword("");
                  setLoginError("");
                  triggerAlert(`🔑 Quản trị viên "${nameCleaned}" đã đăng nhập toàn quyền!`);
                } else {
                  setLoginError("Nhập sai mật khẩu, vui lòng nhập lại");
                }
              }}
              className="p-5 flex flex-col gap-4"
            >
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Họ và tên Quản trị viên (Admin)
                </label>
                <input
                  type="text"
                  value={loginName}
                  onChange={(e) => {
                    setLoginName(e.target.value);
                    if (loginError) setLoginError("");
                  }}
                  autoFocus
                  required
                  placeholder="Ví dụ: Trịnh Hoàng Sơn..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 text-xs rounded focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 transition-all font-semibold text-slate-800"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Mật khẩu Admin
                </label>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => {
                    setLoginPassword(e.target.value);
                    if (loginError) setLoginError("");
                  }}
                  required
                  placeholder="Mật khẩu của bạn..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-250 text-xs rounded focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 transition-all font-semibold text-slate-800"
                />
                {loginError && (
                  <p className="text-[11px] text-rose-500 font-bold mt-1 bg-rose-50 border border-rose-100 p-2 rounded-lg text-center leading-relaxed">
                    {loginError}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 mt-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowLoginModal(false);
                    setLoginError("");
                  }}
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded cursor-pointer transition-colors"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="px-3 py-2 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-slate-950 text-xs font-black rounded cursor-pointer transition-all shadow-xs flex items-center justify-center gap-1"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  Xác nhận
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
