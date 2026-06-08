import React, { useState, useEffect, useRef } from "react";
import { Submission, Assignment } from "../types";
import { Search, Trash2, Download, Eye, Calendar, User, FileText, ArrowLeft, Clock, Volume2, Sparkles, Check, Edit2 } from "lucide-react";

interface HistoryPanelProps {
  submissions: Submission[];
  assignments: Assignment[];
  onDeleteSubmission: (id: string) => void;
  onClearAllSubmissions: () => void;
  isTeacher?: boolean;
  onUpdateSubmission?: (id: string, gradingData: Partial<Submission>) => Promise<void>;
  initialSelectedSubmissionId?: string;
  currentUserName?: string;
  onSubmissionSelectChange?: (isSelected: boolean) => void;
}

export default function HistoryPanel({
  submissions,
  assignments,
  onDeleteSubmission,
  onClearAllSubmissions,
  isTeacher = false,
  onUpdateSubmission,
  initialSelectedSubmissionId,
  currentUserName,
  onSubmissionSelectChange,
}: HistoryPanelProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);

  // States for grading console
  const [gradeScore, setGradeScore] = useState("");
  const [gradeComment, setGradeComment] = useState("");
  const [gradeFeedbackContent, setGradeFeedbackContent] = useState("");

  const [showClaimModal, setShowClaimModal] = useState(false);
  const [hiddenComments, setHiddenComments] = useState<Set<string>>(new Set());
  const [activeCommentId, setActiveCommentId] = useState<string | null>(null);

  // Student toggle to view "original" versus "graded" essay
  const [viewingMode, setViewingMode] = useState<"original" | "graded">("graded");

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Inform parent when submission selection status changes
  useEffect(() => {
    if (onSubmissionSelectChange) {
      onSubmissionSelectChange(!!selectedSubmission);
    }
    if (!selectedSubmission) {
      setActiveCommentId(null);
    }
  }, [selectedSubmission, onSubmissionSelectChange]);

  // Keep state updated in case selected submission updates/grades live, or initial prop changes
  useEffect(() => {
    if (initialSelectedSubmissionId) {
      const found = submissions.find(s => s.id === initialSelectedSubmissionId);
      if (found) {
        setSelectedSubmission(found);
      }
    }
  }, [initialSelectedSubmissionId, submissions]);

  useEffect(() => {
    if (selectedSubmission) {
      // Find latest submission details from master prop in case it just was graded
      const latest = submissions.find(s => s.id === selectedSubmission.id) || selectedSubmission;
      setGradeScore(latest.score || "");
      setGradeComment(latest.teacherComment || "");
      // For audio speaking, the actual content is the audio stream URL/data, so we default to gradedContent or empty string
      setGradeFeedbackContent(latest.isAudio ? (latest.gradedContent || "") : (latest.gradedContent || latest.content || ""));
      setViewingMode(latest.isGraded ? "graded" : "original");
    }
  }, [selectedSubmission, submissions]);

  // Filter submissions by search label
  const filteredSubmissions = submissions.filter((sub) => {
    const s = searchTerm.toLowerCase();
    return (
      (sub.studentName || "").toLowerCase().includes(s) ||
      (sub.studentId || "").toLowerCase().includes(s) ||
      (sub.studentClass || "").toLowerCase().includes(s) ||
      (sub.assignmentTitle || "").toLowerCase().includes(s)
    );
  });

  const getAssignmentForSubmission = (sub: Submission) => {
    return assignments.find((a) => a.id === sub.assignmentId);
  };

  const handleDownload = (sub: Submission) => {
    if (sub.isAudio) {
      const link = document.createElement("a");
      link.href = sub.content;
      const safeName = (sub.studentName || "hoc_sinh")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/\s+/g, "_")
        .toLowerCase();
      link.download = `speaking_${safeName}_${sub.id}.webm`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    const divider = "==================================================";
    const textContent = `${divider}
THÔNG TIN BÀI NỘP HỌC SINH TỰ LUẬN ${sub.isGraded ? "(ĐÃ CHẤM ĐIỂM)" : ""}
${divider}
- Họ & tên: ${sub.studentName || "Ẩn danh"}
- Lớp học: ${sub.studentClass || "Không có"}
- Thời gian nộp: ${new Date(sub.submittedAt).toLocaleString("vi-VN")}
- Đề bài: ${sub.assignmentTitle}
- Số lượng từ: ${sub.wordCount} từ
${sub.isGraded ? `- Điểm số: ${sub.score}\n- Nhận xét giáo viên: ${sub.teacherComment || "Không"}` : ""}
${divider}
 
NỘI DUNG BÀI LÀM PHÁT THẢO GỐC:
\n${sub.content}\n
 
${sub.isGraded && sub.gradedContent ? `${divider}\nNỘI DUNG BÀI CHỮA CHI TIẾT:\n\n${sub.gradedContent}\n` : ""}
${divider}
Tải từ hệ thống Hệ thống Làm bài & Nộp bài tự luận trực tuyến.
`;

    const blob = new Blob([textContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const safeName = (sub.studentName || "hoc_sinh")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, "_")
      .toLowerCase();
    link.download = `BaiLam_${safeName}_${sub.assignmentId}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleHideComment = (id: string) => {
    setHiddenComments((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const handleShowAllComments = () => {
    setHiddenComments(new Set());
  };

  const confirmDeleteAll = () => {
    if (window.confirm("CẢNH BÁO: Hành động này sẽ xóa toàn bộ danh sách bài thi đã nộp trên hệ thống lớp học này! Bạn chắc chắn chứ?")) {
      onClearAllSubmissions();
    }
  };

  // Claim grading handler with confirmation
  const handleClaimGrading = async (subId: string) => {
    if (onUpdateSubmission) {
      await onUpdateSubmission(subId, {
        isClaimed: true,
        claimedBy: currentUserName || "Thầy Cô 🧑‍🏫",
        claimedAt: new Date().toISOString(),
        isReturned: false,
      });
      alert(`✅ Bạn đã nhận chấm bài viết này thành công! Hệ thống đã ghi nhận camera / thời hạn 48 giờ chữa bài.`);
    }
    setShowClaimModal(false);
  };

  // Return submission for rewriting/redo
  const handleReturnForRedo = async (subId: string) => {
    if (window.confirm("⚠️ Bạn có chắc chắn muốn trả lại bài làm cho học viên viết lại không? Chức năng 'Làm lại bài' sẽ xuất hiện trở lại trên màn hình của học sinh.")) {
      if (onUpdateSubmission) {
        await onUpdateSubmission(subId, {
          isReturned: true,
          isGraded: false, // Student undo
        });
        alert("✅ Đã trả lại bài viết yêu cầu làm lại thành công!");
        setSelectedSubmission(null);
      }
    }
  };

  // Return submission back to the unclaimed pool
  const handleReturnToPool = async (subId: string) => {
    if (window.confirm("⚠️ Bạn có chắc chắn muốn trả bài làm này về trang Pool chờ chấm để giáo viên khác nhận chấm không? Trạng thái nhận chấm của bạn sẽ bị hủy bớt.")) {
      if (onUpdateSubmission) {
        await onUpdateSubmission(subId, {
          isClaimed: false,
          claimedBy: "",
          claimedAt: "",
          isReturned: false,
        });
        alert("✅ Đã trả bài làm về pool chờ chấm thành công!");
        setSelectedSubmission(null);
      }
    }
  };

  // Visual text parsing tool handlers for Google Docs style grading
  const applyStrikethrough = () => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    if (start === end) {
      alert("⚠️ Thầy Cô vui lòng bôi đen/chọn ít nhất 1 từ trong văn bản để gạch ngang!");
      return;
    }
    const selectedText = el.value.substring(start, end);
    const replacement = `~~${selectedText}~~`;
    const newVal = el.value.substring(0, start) + replacement + el.value.substring(end);
    setGradeFeedbackContent(newVal);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start, start + replacement.length);
    }, 50);
  };

  const applyCorrection = () => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    if (start === end) {
      alert("⚠️ Thầy Cô vui lòng bôi đen/chọn cụm từ viết sai trước khi điền từ sửa đúng!");
      return;
    }
    const selectedText = el.value.substring(start, end);
    const correctionText = window.prompt(`✍️ Nhập từ hoặc cụm từ SỬA ĐÚNG cho cụm "${selectedText}":`);
    if (correctionText === null) return;
    const replacement = `~~${selectedText}~~ **${correctionText}**`;
    const newVal = el.value.substring(0, start) + replacement + el.value.substring(end);
    setGradeFeedbackContent(newVal);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start, start + replacement.length);
    }, 50);
  };

  const applyComment = () => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    if (start === end) {
      alert("⚠️ Thầy Cô bôi đen cụm từ muốn chú thích/nhận xét trước nhé!");
      return;
    }
    const selectedText = el.value.substring(start, end);
    const commentText = window.prompt(`💬 Nhập nhận xét/giải thích lỗi sai cho cụm từ "${selectedText}":`);
    if (!commentText) return;
    const replacement = `[${selectedText}]{comment:"${commentText}"}`;
    const newVal = el.value.substring(0, start) + replacement + el.value.substring(end);
    setGradeFeedbackContent(newVal);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start, start + replacement.length);
    }, 50);
  };

  // Parse comments from text markup to render on side
  const parseCommentsFromText = (text: string) => {
    const found: { id: string; target: string; commentText: string; rawMatch: string }[] = [];
    const regex = /\[([^\]]+)\]\{comment:\s*"([^"\\]*(?:\\.[^"\\]*)*)"\}/g;
    let match;
    let idx = 0;
    while ((match = regex.exec(text)) !== null) {
      found.push({
        id: `comment-${idx++}`,
        target: match[1],
        commentText: match[2],
        rawMatch: match[0],
      });
    }
    return found;
  };

  const handleDeleteComment = (rawMatch: string, target: string) => {
    const newVal = gradeFeedbackContent.replace(rawMatch, target);
    setGradeFeedbackContent(newVal);
  };

  // Helper to parse line segments recursively (to handle ~~strikethrough~~ and **correction** inside comments or normal text)
  const renderTextSegmentWithStyles = (text: string, parentKey: string | number): React.ReactNode => {
    if (!text) return "";
    let currentStr = text;
    const parts: React.ReactNode[] = [];
    let safety = 0;

    while (currentStr && safety < 100) {
      safety++;
      const tildeStart = currentStr.indexOf("~~");
      const boldStart = currentStr.indexOf("**");
      const plusStart = currentStr.indexOf("++");

      let nextIdx = -1;
      let type: "tilde" | "bold" | "plus" | "none" = "none";

      if (tildeStart !== -1) {
        nextIdx = tildeStart;
        type = "tilde";
      }
      if (boldStart !== -1 && (nextIdx === -1 || boldStart < nextIdx)) {
        nextIdx = boldStart;
        type = "bold";
      }
      if (plusStart !== -1 && (nextIdx === -1 || plusStart < nextIdx)) {
        nextIdx = plusStart;
        type = "plus";
      }

      if (type === "none" || nextIdx === -1) {
        parts.push(currentStr);
        break;
      }

      if (nextIdx > 0) {
        parts.push(currentStr.substring(0, nextIdx));
      }

      currentStr = currentStr.substring(nextIdx);

      if (type === "tilde") {
        const tildeEnd = currentStr.indexOf("~~", 2);
        if (tildeEnd !== -1) {
          const target = currentStr.substring(2, tildeEnd);
          parts.push(
            <span key={`rt-${parentKey}-${safety}`} className="line-through text-rose-600 bg-rose-50 px-1 py-0.5 rounded border border-rose-100 font-medium mx-0.5 inline-block select-text" title="Lỗi gạch ngang">
              {renderTextSegmentWithStyles(target, `${parentKey}-t-${safety}`)}
            </span>
          );
          currentStr = currentStr.substring(tildeEnd + 2);
        } else {
          parts.push(currentStr);
          break;
        }
      } else if (type === "bold") {
        const boldEnd = currentStr.indexOf("**", 2);
        if (boldEnd !== -1) {
          const target = currentStr.substring(2, boldEnd);
          parts.push(
            <span key={`rb-${parentKey}-${safety}`} className="text-blue-700 font-extrabold bg-blue-50 px-1 py-0.5 rounded border border-blue-150 mx-0.5 inline-block select-text" title="Bản sửa màu xanh">
              {renderTextSegmentWithStyles(target, `${parentKey}-b-${safety}`)}
            </span>
          );
          currentStr = currentStr.substring(boldEnd + 2);
        } else {
          parts.push(currentStr);
          break;
        }
      } else if (type === "plus") {
        const plusEnd = currentStr.indexOf("++", 2);
        if (plusEnd !== -1) {
          const target = currentStr.substring(2, plusEnd);
          parts.push(
            <span key={`rp-${parentKey}-${safety}`} className="text-purple-700 font-extrabold bg-purple-50 px-1 py-0.5 rounded border border-purple-200 mx-0.5 inline-block select-text" title="Chêm từ mới màu tím">
              {renderTextSegmentWithStyles(target, `${parentKey}-p-${safety}`)}
            </span>
          );
          currentStr = currentStr.substring(plusEnd + 2);
        } else {
          parts.push(currentStr);
          break;
        }
      }
    }

    return <>{parts}</>;
  };

  // Custom JSX renderer to format ~~errors~~ in Red Strikethrough, **corrections** in Blue bold text, lives comments in Yellow Highlights and ++insertions++ in Purple
  const renderGradedEssay = (text: string) => {
    if (!text) return null;
    const lines = text.split("\n");
    let commentCounter = 0;

    return lines.map((line, lineIdx) => {
      const parts: React.ReactNode[] = [];
      let currentStr = line;
      let safety = 0;

      while (currentStr && safety < 1000) {
        safety++;
        const tildeStart = currentStr.indexOf("~~");
        const boldStart = currentStr.indexOf("**");
        const commentStart = currentStr.indexOf("[");
        const plusStart = currentStr.indexOf("++");

        let nextIdx = -1;
        let type: "tilde" | "bold" | "comment" | "plus" | "none" = "none";

        if (tildeStart !== -1) {
          nextIdx = tildeStart;
          type = "tilde";
        }
        if (boldStart !== -1 && (nextIdx === -1 || boldStart < nextIdx)) {
          nextIdx = boldStart;
          type = "bold";
        }
        if (plusStart !== -1 && (nextIdx === -1 || plusStart < nextIdx)) {
          nextIdx = plusStart;
          type = "plus";
        }
        if (commentStart !== -1 && (nextIdx === -1 || commentStart < nextIdx)) {
          const bracketEnd = currentStr.indexOf("]", commentStart);
          if (bracketEnd !== -1) {
            const commentToken = currentStr.substring(bracketEnd + 1, bracketEnd + 11);
            if (commentToken === "{comment:\"" || commentToken.startsWith("{comment:")) {
              nextIdx = commentStart;
              type = "comment";
            }
          }
        }

        if (type === "none" || nextIdx === -1) {
          parts.push(currentStr);
          break;
        }

        if (nextIdx > 0) {
          parts.push(currentStr.substring(0, nextIdx));
        }

        currentStr = currentStr.substring(nextIdx);

        if (type === "tilde") {
          const tildeEnd = currentStr.indexOf("~~", 2);
          if (tildeEnd !== -1) {
            const target = currentStr.substring(2, tildeEnd);
            parts.push(
              <span key={`t-${safety}`} className="line-through text-rose-600 bg-rose-50/75 px-1 py-0.5 rounded border border-rose-100 font-medium mx-0.5 inline-block select-text" title="Lỗi gạch ngang">
                {renderTextSegmentWithStyles(target, `t-${safety}`)}
              </span>
            );
            currentStr = currentStr.substring(tildeEnd + 2);
          } else {
            parts.push(currentStr);
            break;
          }
        } else if (type === "bold") {
          const boldEnd = currentStr.indexOf("**", 2);
          if (boldEnd !== -1) {
            const target = currentStr.substring(2, boldEnd);
            parts.push(
              <span key={`b-${safety}`} className="text-blue-700 font-extrabold bg-blue-50 px-1 py-0.5 rounded border border-blue-150 mx-0.5 inline-block select-text" title="Bản sửa màu xanh">
                {renderTextSegmentWithStyles(target, `b-${safety}`)}
              </span>
            );
            currentStr = currentStr.substring(boldEnd + 2);
          } else {
            parts.push(currentStr);
            break;
          }
        } else if (type === "plus") {
          const plusEnd = currentStr.indexOf("++", 2);
          if (plusEnd !== -1) {
            const target = currentStr.substring(2, plusEnd);
            parts.push(
              <span key={`p-${safety}`} className="text-purple-700 font-extrabold bg-purple-50 px-1.5 py-0.5 rounded border border-purple-200 mx-0.5 inline-block select-text" title="Chêm từ mới màu tím">
                {renderTextSegmentWithStyles(target, `p-${safety}`)}
              </span>
            );
            currentStr = currentStr.substring(plusEnd + 2);
          } else {
            parts.push(currentStr);
            break;
          }
        } else if (type === "comment") {
          const bracketEnd = currentStr.indexOf("]");
          const target = currentStr.substring(1, bracketEnd);
          const commentMarker = '{comment:"';
          const braceStart = currentStr.indexOf(commentMarker, bracketEnd);
          if (braceStart !== -1) {
            const braceEnd = currentStr.indexOf('"}', braceStart + commentMarker.length);
            if (braceEnd !== -1) {
              const commentText = currentStr.substring(braceStart + commentMarker.length, braceEnd);
              const curCmtId = `comment-${commentCounter++}`;
              const isCmtActive = activeCommentId === curCmtId;
              parts.push(
                <span 
                  key={`c-${safety}`}
                  id={`span-${curCmtId}`}
                  onClick={() => {
                    setActiveCommentId(curCmtId);
                    const cardEl = document.getElementById(`card-${curCmtId}`);
                    if (cardEl) {
                      cardEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
                    }
                  }}
                  className={`border-b-2 px-1 py-0.5 rounded cursor-pointer transition-all inline-block select-text relative font-semibold ${
                    isCmtActive 
                      ? "bg-amber-200 border-amber-500 text-amber-955 scale-105 shadow-xs ring-2 ring-amber-400"
                      : "bg-yellow-100 hover:bg-yellow-250 border-yellow-400 text-amber-900"
                  }`} 
                  title={`Nhận xét: "${commentText}"`}
                >
                  ✏️ {renderTextSegmentWithStyles(target, `c-${safety}`)}
                </span>
              );
              currentStr = currentStr.substring(braceEnd + 2);
            } else {
              parts.push(currentStr.substring(0, bracketEnd + 1));
              currentStr = currentStr.substring(bracketEnd + 1);
            }
          } else {
            parts.push(currentStr.substring(0, bracketEnd + 1));
            currentStr = currentStr.substring(bracketEnd + 1);
          }
        }
      }

      return (
        <div key={lineIdx} className="min-h-[1.6em] leading-relaxed select-text mb-1.5">
          {parts.length === 0 ? " " : parts}
        </div>
      );
    });
  };

  const translateCategoryLabel = (cat: string) => {
    if (cat === "IELTS Speaking") return "IELTS Speaking 🎙";
    if (cat === "Grammar & Writing") return "Grammar & Writing ✍️";
    return cat;
  };

  // Detailed view of selected submission
  if (selectedSubmission) {
    const currentSub = submissions.find(s => s.id === selectedSubmission.id) || selectedSubmission;
    const correspondingAssignment = getAssignmentForSubmission(currentSub);
    const comments = parseCommentsFromText(isTeacher ? gradeFeedbackContent : (currentSub.gradedContent || ""));

    const isMultiQuestionSpeaking = (() => {
      if (!currentSub.isAudio) return false;
      const title = (currentSub.assignmentTitle || "").toLowerCase();
      return title.includes("part 1") || title.includes("part 3") || (!title.includes("part 2"));
    })();

    const getQuestionsFromPrompt = (promptText: string): string[] => {
      if (!promptText) return ["Câu hỏi 1"];
      const lines = promptText.split("\n").map(l => l.trim()).filter(Boolean);
      const filtered = lines.filter(l => 
        /^(question|q\d*|cau\s+hoi|\d+[\.\:\)])/i.test(l) || 
        l.endsWith("?")
      );
      if (filtered.length > 0) return filtered.map(item => item.replace(/^[-\*\s\d\.\:\)\(]+/g, "").trim()); // strip prefix numbers for clean view
      
      return [
        "Tell me about your hometown / accommodation.",
        "What is the most scenic part of your neighborhood?",
        "Do you prefer living in a city or the countryside?"
      ];
    };

    // Check if current user is the owner of this claimed assignment
    const isClaimOwner = (() => {
      if (!isTeacher) return false;
      if (!currentSub.isClaimed) return true;
      if (!currentSub.claimedBy || !currentUserName) return true; // fallback
      
      const claimant = currentSub.claimedBy.trim().toLowerCase();
      const currentUser = currentUserName.trim().toLowerCase();
      return claimant.includes(currentUser) || currentUser.includes(claimant) || claimant === currentUser;
    })();

    return (
      <div id="submission-read-mode" className="w-full flex flex-col bg-slate-100/50 rounded-xl border border-slate-200 relative select-text pb-12">
        
        {/* Detail top bar */}
        <div id="read-mode-header" className="h-14 px-4 bg-white border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div id="back-and-info" className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setSelectedSubmission(null)}
              id="btn-back-to-list"
              className="p-1.5 hover:bg-slate-150 rounded-lg border border-slate-200 flex items-center justify-center cursor-pointer transition-colors shrink-0"
              title="Quay lại danh sách"
            >
              <ArrowLeft className="w-4 h-4 text-slate-700" />
            </button>
            <div id="student-summary" className="min-w-0">
              <h3 id="read-mode-student-title" className="text-xs md:text-sm font-black text-slate-800 flex flex-wrap items-center gap-2 leading-none">
                <span className="text-blue-700 font-extrabold truncate">{currentSub.studentName || "Học sinh ẩn danh"}</span>
                <span className="text-[10px] bg-slate-100 text-slate-500 font-bold px-2 py-0.5 rounded-lg border uppercase font-mono">Lớp {currentSub.studentClass || "Khác"}</span>
                {currentSub.isAudio ? (
                  <span className="text-[9px] bg-purple-500 text-white font-extrabold px-2 py-0.5 rounded-lg border border-purple-500 uppercase font-mono shadow-xs animate-pulse">Speaking🎙️</span>
                ) : (
                  <span className="text-[9px] bg-blue-600 text-white font-extrabold px-2 py-0.5 rounded-lg border border-blue-600 uppercase font-mono shadow-xs">Writing✍️</span>
                )}
                
                {isTeacher && (
                  currentSub.isClaimed ? (
                    <span className="text-[9px] bg-emerald-50 text-emerald-700 border border-emerald-200 font-extrabold px-2 py-0.5 rounded-lg uppercase font-mono">
                      🔒 Đã nhận: {currentSub.claimedBy || "Thầy Cô"}
                    </span>
                  ) : (
                    <span className="text-[9px] bg-yellow-50 text-yellow-700 border border-yellow-250 font-extrabold px-2 py-0.5 rounded-lg uppercase font-mono">
                      ⏳ Pool chờ chấm
                    </span>
                  )
                )}
              </h3>
            </div>
          </div>

          <div id="read-mode-actions" className="flex items-center gap-1.5 shrink-0">
            {/* Unified teacher action buttons for both Writing and Speaking */}
            {isTeacher && (
              <>
                {!currentSub.isClaimed ? (
                  <button
                    type="button"
                    onClick={() => setShowClaimModal(true)}
                    className="px-3 py-1.5 text-xs bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-black transition-all cursor-pointer uppercase shadow-xs animate-push"
                  >
                    🙋 Nhận Chấm bài này
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 font-sans">
                    {isClaimOwner ? (
                      <>
                        {currentSub.isGraded ? (
                          <span className="text-[10px] bg-emerald-600 text-white font-black px-3 py-1.5 rounded-lg uppercase tracking-wider select-none shadow-3xs">
                            ✅ Đã Gửi Điểm (Đã Khóa)
                          </span>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => handleReturnToPool(currentSub.id)}
                              className="px-2 py-1.5 text-[9.5px]/none bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 rounded-lg font-black transition-all cursor-pointer uppercase shadow-2xs"
                              title="Trả bài làm này về trang tuyển quân Pool chung để Thầy Cô khác nhận chấm"
                            >
                              ↩️ Trả về Pool
                            </button>
                            <button
                              type="button"
                              onClick={() => handleReturnForRedo(currentSub.id)}
                              className="px-2 py-1.5 text-[9.5px]/none bg-amber-50 text-amber-805 hover:bg-amber-100 border border-amber-200 rounded-lg font-black transition-all cursor-pointer uppercase shadow-2xs"
                              title="Trả bài yêu cầu học viên làm lại từ đầu nếu nộp nhầm"
                            >
                              ↩️ Trả bài làm lại
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                if (onUpdateSubmission) {
                                  await onUpdateSubmission(currentSub.id, {
                                    gradedContent: gradeFeedbackContent,
                                    score: gradeScore,
                                    teacherComment: gradeComment,
                                  });
                                  alert("💾 Đã lưu nháp tiến trình chữa sửa ghim lỗi thành công!");
                                }
                              }}
                              className="px-2 py-1.5 text-[9.5px]/none bg-slate-100 hover:bg-slate-205 border border-slate-200 text-slate-700 rounded-lg font-black transition-all cursor-pointer uppercase font-sans shadow-2xs"
                            >
                              💾 Lưu Nháp
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                if (!gradeScore.trim()) {
                                  alert("⚠️ Vui lòng điền điểm số của học sinh trước khi bấm Gửi kết quả!");
                                  return;
                                }
                                if (onUpdateSubmission) {
                                  await onUpdateSubmission(currentSub.id, {
                                    score: gradeScore,
                                    teacherComment: gradeComment,
                                    gradedContent: gradeFeedbackContent,
                                    isGraded: true,
                                    isReturned: false,
                                    gradedAt: new Date().toISOString()
                                  });
                                  alert(`🚀 Đã công bố và gửi bài chấm ${currentSub.isAudio ? "Speaking" : "Writing"} trực tiếp cho học sinh!`);
                                  setSelectedSubmission(null);
                                }
                              }}
                              className="px-2.5 py-1.5 text-[10px]/none bg-indigo-650 hover:bg-indigo-750 text-white rounded-lg font-black transition-all cursor-pointer uppercase shadow-xs animate-push"
                            >
                              ✈️ Gửi bài cho học viên
                            </button>
                          </>
                        )}
                      </>
                    ) : (
                      <span className="text-[10px] bg-red-50 text-red-700 border border-red-200 font-extrabold px-3 py-1.5 rounded-lg uppercase">
                        ⚠️ Bài đã nhận bởi "{currentSub.claimedBy}"
                      </span>
                    )}
                  </div>
                )}
              </>
            )}

            <button
              id="read-btn-download"
              onClick={() => handleDownload(currentSub)}
              className="px-2.5 py-1.5 text-[10px] bg-slate-50 text-slate-500 hover:bg-slate-100 border border-slate-200 rounded-lg font-black flex items-center gap-1 transition-all cursor-pointer uppercase shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Tải bài
            </button>
          </div>
        </div>

        {/* Dynamic Teacher Warning Banner under header when viewing pools and claimed */}
        {isTeacher && currentSub.isClaimed && (
          <div className="bg-blue-50 border-b border-blue-150 px-4 py-2 flex justify-between items-center shrink-0 select-none">
            <span className="text-[10px] text-blue-800 font-extrabold uppercase flex items-center gap-1 leading-none">
              ⏱️ Tiến trình: Phải hoàn thiện chấm thi trước 48h từ lúc nhận ({new Date(currentSub.claimedAt || new Date()).toLocaleDateString("vi-VN")} {new Date(currentSub.claimedAt || new Date()).toLocaleTimeString("vi-VN", {hour: "2-digit", minute:"2-digit"})})
            </span>
            <span className="text-[10.5px] text-slate-650 font-bold">
              {currentSub.isAudio 
                ? "🎙️ Giao diện chấm trả bài Speaking tự do - Có gỡ băng transcript & sửa lỗi" 
                : "✍️ Giao diện chấm bài Writing - Google Docs ghim đỏ xanh ở dưới"}
            </span>
          </div>
        )}

        {/* Double Column Layout (Swapped! Prompt on Left [col-span-4], Spacious Student Workspace on Right [col-span-8]) */}
        <div id="side-by-side-pane" className="flex-grow grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 min-h-0 overflow-hidden">
          
          {/* LEFT COLUMN: Assignment prompt instruction panel (lg:col-span-4) - THU NHỎ & ĐỂ SANG BÊN TRÁI */}
          <div id="left-prompt-col" className="lg:col-span-4 bg-white rounded-xl border border-slate-200 p-4 overflow-y-auto flex flex-col min-h-0 shadow-xs">
            <h4 id="lbl-original" className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1 select-none">
              <FileText className="w-3.5 h-3.5 text-slate-350" /> ĐỀ THI VÀ YÊU CẦU LÀM BÀI GỐC
            </h4>
            <h3 id="read-prompt-title" className="text-xs sm:text-semibold font-black text-slate-905 mb-3 uppercase tracking-tight leading-snug border-b border-slate-100 pb-2">
              {currentSub.assignmentTitle}
            </h3>
            
            <div id="read-prompt-text" className="p-3.5 bg-slate-50/70 rounded-lg border border-slate-200 flex-grow overflow-y-auto text-xs leading-relaxed text-slate-600 font-medium whitespace-pre-wrap selection:bg-blue-100 select-text">
              {correspondingAssignment ? correspondingAssignment.prompt : "Không tìm thấy nội dung mẫu phác thảo đề bài thi."}
            </div>
          </div>

          {/* RIGHT COLUMN: Student response & grading tools (lg:col-span-8) - ĐỂ BÊN PHẢI RỘNG THOÁNG CHẬM HOÀN THIỆN */}
          <div id="right-essay-col" className="lg:col-span-8 bg-white rounded-xl border border-slate-200 p-4 overflow-y-auto flex flex-col min-h-0 shadow-sm">
            
            {/* Student metadata row */}
            <div className="flex justify-between items-center mb-3 pb-2 border-b border-zinc-100 shrink-0">
              <h4 id="lbl-student-response" className="text-[10px] font-black uppercase tracking-wider text-indigo-900 flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-indigo-650" /> BÀI LÀM HOÀN CHỈNH CỦA HỌC SINH
              </h4>

              {/* Toggle originals/corrections if graded for student */}
              {currentSub.isGraded && currentSub.gradedContent && !currentSub.isAudio && (
                <div id="grading-mode-toggles" className="flex gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 scale-95 origin-right select-none">
                  <button
                    onClick={() => setViewingMode("original")}
                    className={`px-3 py-1 text-[9px] font-black uppercase tracking-wider rounded-md transition-all cursor-pointer ${
                      viewingMode === "original"
                        ? "bg-white text-slate-800 shadow-3xs"
                        : "text-slate-400 hover:text-slate-700"
                    }`}
                  >
                    Bản Gốc
                  </button>
                  <button
                    onClick={() => setViewingMode("graded")}
                    className={`px-3 py-1 text-[9px] font-black uppercase tracking-wider rounded-md transition-all cursor-pointer flex items-center gap-0.5 ${
                      viewingMode === "graded"
                        ? "bg-indigo-600 text-white shadow-3xs"
                        : "text-indigo-650 hover:text-indigo-850"
                    }`}
                  >
                    Bản Chữa Sửa
                  </button>
                </div>
              )}
            </div>

            {/* If Teacher and claimed, show Interactive Editor Workspace (Supports Speaking & Writing!) */}
            {isTeacher && currentSub.isClaimed ? (
              <div className="flex-grow flex flex-col min-h-0 space-y-4">
                
                {/* Warning message if viewed by non-claimant teacher */}
                {!isClaimOwner && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-900 rounded-lg text-xs leading-relaxed font-sans font-bold flex items-center gap-2 select-none shrink-0 w-full mb-1">
                    <span>⚠️</span>
                    <p>
                      <strong>Lưu ý:</strong> Bài thi này đã được giáo viên <strong>"{currentSub.claimedBy}"</strong> nhận trách nhiệm chấm. Nhằm tránh ghi đè chênh lệch kết quả, hệ thống đã khóa tạm thời các chức năng chấm điểm/sửa lỗi của Giáo viên khác. Bạn hiện chỉ có quyền xem nội dung.
                    </p>
                  </div>
                )}

                {/* Embedded Student Voice Player for Speaking Tasks */}
                {currentSub.isAudio && (
                  <div className="p-4 bg-slate-900 rounded-xl border border-slate-950 flex flex-col items-center justify-center gap-2.5 text-slate-100 shadow-inner shrink-0">
                    <div className="flex items-center gap-2 select-none">
                      <Volume2 className="w-5 h-5 text-purple-400 animate-pulse" />
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-350">🎙️ FILE THU ÂM HỌC VIÊN NỘP TRỰC TIẾP TRÊN HỆ THỐNG:</span>
                    </div>
                    <audio src={currentSub.content} controls className="w-full max-w-sm filter invert contrast-200 mt-1 h-[36px]" />
                  </div>
                )}

                {/* 1. Score & Comments Header inside Right panel */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-indigo-50/45 p-3.5 rounded-lg border border-indigo-100 shrink-0">
                  <div className="md:col-span-1 space-y-1">
                    <label className="text-[10px] font-black text-indigo-950 uppercase tracking-widest block font-sans">💯 Điểm số bài thi:</label>
                    <input
                      type="text"
                      disabled={!isClaimOwner || currentSub.isGraded}
                      value={gradeScore}
                      onChange={(e) => setGradeScore(e.target.value)}
                      placeholder="IELTS (7.5, 8.0...)"
                      className="w-full px-2.5 py-1.5 bg-white disabled:bg-slate-100 disabled:text-slate-400 border border-indigo-250 text-center font-extrabold text-sm rounded-lg text-indigo-950 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                    />
                  </div>
                  <div className="md:col-span-3 space-y-1">
                    <label className="text-[10px] font-black text-indigo-950 uppercase tracking-widest block font-sans">💬 Phê bình & Nhận xét tổng kết:</label>
                    <textarea
                      disabled={!isClaimOwner || currentSub.isGraded}
                      value={gradeComment}
                      onChange={(e) => setGradeComment(e.target.value)}
                      rows={2}
                      placeholder={currentSub.isAudio ? "Viết nhận xét toàn bài Speaking, phát âm, từ vựng, ngữ điệu, trôi chảy..." : "Gõ tóm tắt phê bình hoặc khích lệ học sinh bài viết tự luận..."}
                      className="w-full px-2.5 py-1.5 bg-white disabled:bg-slate-100 disabled:text-slate-400 border border-indigo-250 text-xs rounded-lg text-slate-850 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-600/20 placeholder:text-slate-400"
                    />
                  </div>
                </div>

                {isMultiQuestionSpeaking ? (
                  /* MULTI QUESTION SPEAKING WORKSPACE */
                  <div className="space-y-6">
                    <div className="p-4 bg-purple-50/70 rounded-xl border border-purple-200">
                      <h5 className="text-[10.5px] font-black text-purple-950 uppercase tracking-widest mb-1 select-none">🎙️ Hướng dẫn chấm bài Speaking Part 1 / Part 3:</h5>
                      <p className="text-[10px] text-purple-800 font-semibold leading-relaxed">
                        Hệ thống đã tự động chia bài nói thành từng câu hỏi dựa trên đề thi gốc. 
                        Thầy Cô vui lòng nhập nội dung <strong>Bản gỡ băng (Transcript)</strong> cho mỗi câu hỏi, sau đó bôi đen phần chữ bất kỳ dưới ô gõ và dùng các công cụ tương ứng để gạch đỏ, sửa xanh, bổ sung màu tím hoặc ghim luận lề lề sinh động!
                      </p>
                    </div>

                    {/* Loop through each block */}
                    {(() => {
                      const questionsList = getQuestionsFromPrompt(correspondingAssignment?.prompt || "");
                      
                      // Deserialize blocks
                      let blocks: { question: string; transcript: string }[] = [];
                      try {
                        if (gradeFeedbackContent.trim() && gradeFeedbackContent.startsWith("[")) {
                          blocks = JSON.parse(gradeFeedbackContent);
                        }
                      } catch (e) {
                        try {
                          if (gradeFeedbackContent.trim()) {
                            blocks = [{ question: questionsList[0], transcript: gradeFeedbackContent }];
                          }
                        } catch (err) {}
                      }

                      if (blocks.length === 0 || blocks.length !== questionsList.length) {
                        blocks = questionsList.map((q, qi) => {
                          const existing = blocks[qi];
                          return {
                            question: existing?.question || q,
                            transcript: existing?.transcript || ""
                          };
                        });
                      }

                      const updateBlock = (index: number, fields: Partial<{ question: string; transcript: string }>) => {
                        const newBlocks = [...blocks];
                        newBlocks[index] = { ...newBlocks[index], ...fields };
                        setGradeFeedbackContent(JSON.stringify(newBlocks));
                      };

                      return (
                        <div className="space-y-6">
                          {blocks.map((block, idx) => {
                            // Define a unique key and DOM ID for this block's textarea
                            const blockTextareaId = `block-textarea-${idx}`;
                            
                            const applyMarkupToBlock = (type: "tilde" | "bold" | "plus" | "comment") => {
                              const el = document.getElementById(blockTextareaId) as HTMLTextAreaElement | null;
                              if (!el) return;
                              const start = el.selectionStart;
                              const end = el.selectionEnd;
                              if (start === end) {
                                alert("⚠️ Thầy Cô bôi đen ít nhất 1 từ trong ô Transcript dưới đây rồi chọn công cụ!");
                                return;
                              }
                              const selectedText = el.value.substring(start, end);
                              
                              let replacement = "";
                              if (type === "tilde") {
                                replacement = `~~${selectedText}~~`;
                              } else if (type === "bold") {
                                replacement = `**${selectedText}**`;
                              } else if (type === "plus") {
                                replacement = `++${selectedText}++`;
                              } else if (type === "comment") {
                                const commentText = window.prompt("💬 Nhập bình luận/nhận xét lề cho cụm từ này:");
                                if (commentText === null) return;
                                replacement = `[${selectedText}]{comment:"${commentText}"}`;
                              }

                              const newVal = el.value.substring(0, start) + replacement + el.value.substring(end);
                              updateBlock(idx, { transcript: newVal });
                              
                              setTimeout(() => {
                                el.focus();
                                el.setSelectionRange(start, start + replacement.length);
                              }, 50);
                            };

                            return (
                              <div key={idx} className="p-4 bg-white border border-slate-200.5 rounded-2xl shadow-xs space-y-3 relative">
                                <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center justify-between border-b pb-2.5">
                                  <div className="flex items-center gap-1.5 select-none hover:scale-102 transition-transform">
                                    <span className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center font-black text-2xs shadow-3xs">
                                      {idx + 1}
                                    </span>
                                    <span className="text-[10px] font-black text-purple-900 uppercase tracking-widest block font-sans">
                                      CÂU HỎI {idx + 1}:
                                    </span>
                                  </div>

                                  <div className="flex-1 max-w-lg">
                                    <input
                                      type="text"
                                      disabled={!isClaimOwner || currentSub.isGraded}
                                      value={block.question}
                                      onChange={(e) => updateBlock(idx, { question: e.target.value })}
                                      className="w-full px-2.5 py-1 text-[11px] bg-slate-50 disabled:bg-slate-100 disabled:text-slate-450 text-slate-800 font-extrabold border border-slate-205 rounded-md focus:ring-1 focus:ring-purple-500/20"
                                      placeholder="Soạn hoặc điều chỉnh câu hỏi lại cho đúng..."
                                    />
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  {/* Left: Script Typing Input && Tool buttons */}
                                  <div className="space-y-1.5">
                                    {isClaimOwner && !currentSub.isGraded && (
                                      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100/50 border rounded-lg max-w-fit shadow-inner">
                                        <button
                                          type="button"
                                          onClick={() => applyMarkupToBlock("tilde")}
                                          className="px-2 py-0.5 whitespace-nowrap bg-white hover:bg-rose-50 border border-rose-250 text-rose-600 rounded text-[10px] font-black flex items-center gap-0.5 cursor-pointer shadow-3xs"
                                        >
                                          ✂️ Gạch sai
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => applyMarkupToBlock("bold")}
                                          className="px-2 py-0.5 whitespace-nowrap bg-white hover:bg-blue-55 border border-blue-250 text-blue-600 rounded text-[10px] font-black flex items-center gap-0.5 cursor-pointer shadow-3xs"
                                        >
                                          ✍️ Sửa màu xanh
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => applyMarkupToBlock("plus")}
                                          className="px-2 py-0.5 whitespace-nowrap bg-white hover:bg-purple-50 border border-purple-250 text-purple-650 rounded text-[10px] font-black flex items-center gap-0.5 cursor-pointer shadow-3xs"
                                        >
                                          ➕ Chêm chữ tím
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => applyMarkupToBlock("comment")}
                                          className="px-2 py-0.5 whitespace-nowrap bg-white hover:bg-yellow-50 border border-yellow-250 text-amber-800 rounded text-[10px] font-black flex items-center gap-0.5 cursor-pointer shadow-3xs"
                                        >
                                          💬 Ghim lề
                                        </button>
                                      </div>
                                    )}

                                    <textarea
                                      id={blockTextareaId}
                                      disabled={!isClaimOwner || currentSub.isGraded}
                                      value={block.transcript}
                                      onChange={(e) => updateBlock(idx, { transcript: e.target.value })}
                                      rows={6}
                                      placeholder="✍️ Nhập ghi chép từ nói audio & bôi đen dùng công cụ để sửa lỗi sai gán nhận xai..."
                                      className="w-full p-2.5 text-xs bg-slate-50/25 disabled:bg-slate-100 disabled:text-slate-400 text-slate-800 border border-slate-200.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-purple-500/15 font-serif leading-relaxed"
                                    />
                                  </div>

                                  {/* Right: Real-time interactive student view preview! */}
                                  <div className="p-3 bg-purple-50/15 rounded-xl border border-purple-100/60 flex flex-col justify-between">
                                    <div>
                                      <span className="text-[8.5px] font-black text-purple-900 tracking-wider block uppercase mb-1.5 select-none">🖥️ Live preview bản sửa lỗi:</span>
                                      <div className="font-serif leading-relaxed text-xs text-slate-850 p-2 bg-white border border-purple-50 rounded shadow-3xs min-h-[105px] whitespace-pre-wrap select-text selection:bg-purple-100">
                                        {block.transcript.trim() ? renderGradedEssay(block.transcript) : <span className="italic text-slate-400">(Chưa có Transcript cho câu này)</span>}
                                      </div>
                                    </div>
                                    
                                    <p className="text-[9px] text-purple-800 font-medium select-none mt-2">
                                      💡 Chạm vào các phần highlight hoặc comment nổi phía trên tự động bung ghim card ghi chú chi tiết.
                                    </p>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </div>
                ) : (
                  /* SINGLE BLOCK ESSAY / SPEAKING P2 WORKSPACE */
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 w-full">
                    
                    {/* Left panel: raw text input & toolbar editor */}
                    <div className="lg:col-span-6 flex flex-col space-y-3">
                      <div className="flex flex-col space-y-1">
                        {isClaimOwner ? (
                          <div className="flex flex-wrap items-center justify-between gap-1.5 p-2 bg-slate-50 border border-slate-205 rounded-t-lg select-none">
                            <div className="flex flex-wrap items-center gap-1">
                              <span className="text-[9px] font-black text-zinc-400 uppercase tracking-wider mr-1">🛠️ BOX CHỮA SAI:</span>
                              <button
                                type="button"
                                onClick={applyStrikethrough}
                                disabled={currentSub.isGraded}
                                className="px-2 py-1 bg-white hover:bg-rose-50 border border-rose-250 text-rose-600 rounded text-xs font-black flex items-center gap-0.5 cursor-pointer shadow-3xs"
                                title="Gạch đỏ chữ sai"
                              >
                                ✂️ Gạch gạch sai
                              </button>
                              <button
                                type="button"
                                onClick={applyCorrection}
                                disabled={currentSub.isGraded}
                                className="px-2 py-1 bg-white hover:bg-blue-50 border border-blue-250 text-blue-600 rounded text-xs font-black flex items-center gap-0.5 cursor-pointer shadow-3xs"
                                title="Sửa đúng chữ xanh"
                              >
                                ✍️ Sửa màu xanh
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const el = textareaRef.current;
                                  if (!el) return;
                                  const textToInsert = window.prompt("✍️ Nhập cụm từ bạn muốn VIẾT THÊM / CHÊM THÊM:");
                                  if (textToInsert === null) return;
                                  const replacement = `++${textToInsert}++`;
                                  const start = el.selectionStart;
                                  const end = el.selectionEnd;
                                  const newVal = el.value.substring(0, start) + replacement + el.value.substring(end);
                                  setGradeFeedbackContent(newVal);
                                  setTimeout(() => {
                                    el.focus();
                                    el.setSelectionRange(start, start + replacement.length);
                                  }, 50);
                                }}
                                disabled={currentSub.isGraded}
                                className="px-2 py-1 bg-white hover:bg-purple-50 border border-purple-255 text-purple-700 rounded text-xs font-black flex items-center gap-0.5 cursor-pointer shadow-3xs"
                                title="Nhập thêm chữ màu tím"
                              >
                                ➕ Chêm chữ mới
                              </button>
                              <button
                                type="button"
                                onClick={applyComment}
                                disabled={currentSub.isGraded}
                                className="px-2 py-1 bg-white hover:bg-yellow-50 border border-yellow-250 text-amber-900 rounded text-xs font-black flex items-center gap-0.5 cursor-pointer shadow-3xs"
                                title="Thêm ghim bình luận lề"
                              >
                                💬 Ghim Comment
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm("Đặt lại nội dung soạn thảo về bài gốc của học viên? Động tác này sẽ ghi đè các bình luận cũ.")) {
                                  setGradeFeedbackContent(currentSub.isAudio ? "" : currentSub.content);
                                }
                              }}
                              disabled={currentSub.isGraded}
                              className="text-[9px] font-black text-rose-500 hover:underline cursor-pointer flex items-center gap-0.5"
                            >
                              🔄 Reset bài gốc
                            </button>
                          </div>
                        ) : (
                          <div className="p-2.5 bg-slate-100 border border-slate-205 rounded-t-lg select-none text-center text-xs font-black text-slate-500 flex items-center justify-center gap-1.5">
                            🔒 Thanh công cụ chỉnh sửa lỗi sai (Đã khóa đối với Giáo viên khác)
                          </div>
                        )}

                        <textarea
                          ref={textareaRef}
                          disabled={!isClaimOwner || currentSub.isGraded}
                          value={gradeFeedbackContent}
                          onChange={(e) => setGradeFeedbackContent(e.target.value)}
                          rows={16}
                          placeholder={currentSub.isAudio 
                            ? "✍️ Nhập Transcript, gõ lại bài làm nói hoặc Phân tích từ vựng phát âm lỗi của học sinh..." 
                            : "Chỉnh sửa nội dung học sinh soạn thảo trực tếp, bôi đen chữ để bấm ghim lề sửa lỗi sai..."}
                          className="w-full p-3 text-xs bg-slate-50/25 disabled:bg-slate-100 disabled:text-slate-400 text-slate-800 border bg-white border-slate-205 rounded-b-lg focus:outline-none focus:ring-1 focus:ring-indigo-500/15 leading-relaxed font-serif shadow-inner resize-y min-h-[350px]"
                        />
                      </div>
                      <p className="text-[10px] text-zinc-400 font-medium select-none">
                        💡 <em>Mẹo chấm bài nhanh:</em> Bôi đen bất kỳ cụm từ nào trong nội dung rồi click các nút trên thanh công cụ để ghim lỗi đỏ, xanh hoặc chêm thêm từ tím trực tiếp cực kỳ mượt mà!
                      </p>
                    </div>

                    {/* Right panel: Live high-fidelity preview resembling student's screen */}
                    <div className="lg:col-span-6 flex flex-col space-y-4">
                      
                      {/* Live preview paper */}
                      <div className="flex flex-col bg-slate-50/70 border border-slate-200.5 rounded-xl p-4 min-h-[250px]">
                        <span className="text-[9px] font-black text-indigo-900 uppercase tracking-widest mb-2 select-none block">🖥️ GIAO DIỆN HIỂN THỊ HỌC SINH (XEM TRƯỚC BẢN SỬA LỖI):</span>
                        <div className="flex-grow font-serif leading-relaxed text-xs p-3.5 bg-white border border-slate-100 rounded-lg select-text shadow-3xs whitespace-pre-wrap">
                          {gradeFeedbackContent.trim() ? renderGradedEssay(gradeFeedbackContent) : <span className="text-slate-400 italic font-sans">(Chưa có văn bản chữa lỗi)</span>}
                        </div>
                      </div>

                      {/* Associated comments list */}
                      <div className="flex flex-col bg-yellow-50/20 border border-yellow-205 p-4 rounded-xl min-h-[150px]">
                        <div className="flex items-center justify-between mb-2 select-none shrink-0">
                          <span className="text-[10px] font-black text-amber-900 uppercase tracking-widest block">💬 DANH SÁCH BÌNH LUẬN CHI TIẾT ({comments.length})</span>
                          {hiddenComments.size > 0 && (
                            <button
                              type="button"
                              onClick={() => setHiddenComments(new Set())}
                              className="text-[10px] font-bold text-blue-600 hover:underline cursor-pointer"
                            >
                              Hiện tất cả
                            </button>
                          )}
                        </div>

                        <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                          {comments.length === 0 ? (
                            <div className="flex flex-col items-center justify-center text-center p-3 text-zinc-400 select-none">
                              <p className="text-[10px] font-semibold leading-relaxed">Bôi đen từ trên ô gõ rồi click ⚠️ <b>💬 Ghim Comment</b> để đặt ghi chú lề tinh tế giống Google Docs.</p>
                            </div>
                          ) : (
                            comments.map((comment) => {
                              const isHidden = hiddenComments.has(comment.id);
                              if (isHidden) return null;
                              const isCmtActive = activeCommentId === comment.id;

                              return (
                                <div 
                                  key={comment.id} 
                                  id={`card-${comment.id}`}
                                  onClick={() => {
                                    setActiveCommentId(comment.id);
                                    // Scroll corresponding span into view
                                    const spanEl = document.getElementById(`span-${comment.id}`);
                                    if (spanEl) {
                                      spanEl.scrollIntoView({ behavior: "smooth", block: "center" });
                                    }
                                  }}
                                  className={`p-3 rounded-xl border transition-all duration-300 flex flex-col text-[11px] animate-fade-in relative select-text cursor-pointer ${
                                    isCmtActive
                                      ? "bg-amber-50 border-amber-400 ring-2 ring-yellow-400 shadow-md scale-[1.03] translate-y-[-2px]"
                                      : "bg-white border-yellow-200 hover:border-yellow-300"
                                  }`}
                                >
                                  <div className="flex justify-between items-center mb-1.5 select-none font-sans">
                                    <span className="font-extrabold text-[9px] text-amber-900 bg-amber-100/70 px-2 py-0.5 rounded-md">
                                      📝 Nhận xét
                                    </span>
                                    <div className="flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleHideComment(comment.id);
                                        }}
                                        className="p-0.5 hover:bg-slate-150 rounded text-slate-450 hover:text-slate-600 cursor-pointer"
                                        title="Tạm ẩn"
                                      >
                                        ✕
                                      </button>
                                      {isClaimOwner && !currentSub.isGraded && (
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleDeleteComment(comment.rawMatch, comment.target);
                                          }}
                                          className="p-0.5 hover:bg-rose-50 text-rose-500 rounded cursor-pointer"
                                          title="Xóa nhận xét này hoàn toàn"
                                        >
                                          🗑
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                  <p className="text-slate-700 font-extrabold text-[10px] bg-slate-50 px-2 py-1 rounded inline-block self-start mb-1 text-slate-550 border italic select-none">
                                    Lỗi: "{comment.target}"
                                  </p>
                                  <p className="text-slate-800 font-semibold font-sans leading-relaxed mt-1">{comment.commentText}</p>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>

                    </div>
                  </div>
                )}

              </div>
            ) : (
              /* Ready viewing Mode representation (or Speaking task / Pool only) */
              <div className="flex-grow flex flex-col min-h-0 space-y-4">
                
                {/* 1. If graded, show beautiful Result Header Card */}
                {currentSub.isGraded ? (
                  <div className="bg-emerald-500/10 border border-emerald-250 p-4 rounded-xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-3xs select-text shrink-0">
                    <div className="flex items-start gap-3">
                      <div className="h-14 w-14 shrink-0 bg-emerald-600 text-white rounded-xl flex items-center justify-center font-black text-xl font-mono shadow-sm">
                        {currentSub.score}
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-xs font-black text-emerald-950 uppercase tracking-wider">
                          🎉 KẾT QUẢ ĐÃ ĐƯỢC CHẤM BAO GỒM CHỮA SAI CHI TIẾT
                        </h4>
                        <div className="p-2.5 bg-white border border-emerald-100 rounded-lg text-xs leading-relaxed text-slate-700 font-semibold shadow-3xs max-w-2xl">
                          <span className="block text-[9px] uppercase tracking-wider font-extrabold text-emerald-800 mb-0.5">💬 Nhận xét của giáo viên:</span>
                          {currentSub.teacherComment || "Thầy cô ghi nhận bài nộp hoàn thành rất đầy đủ và nghiêm túc."}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0 self-end sm:self-center select-none">
                      <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider">Ngày chấm bài:</span>
                      <span className="text-xs font-black text-slate-750 font-mono">
                        {currentSub.gradedAt ? new Date(currentSub.gradedAt).toLocaleDateString("vi-VN") : "Hôm nay"}
                      </span>
                    </div>
                  </div>
                ) : (
                  !isTeacher && (
                    <div className="bg-amber-50/70 border border-amber-200 p-4 rounded-xl flex items-center gap-3 shadow-3xs animate-pulse select-none shrink-0">
                      <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 text-lg">⏱️</div>
                      <div>
                        <h4 className="text-xs font-black text-amber-850 uppercase tracking-wider">Bài làm đang đợi Thầy Cô chữa sửa sai ghim bình luận</h4>
                        <p className="text-[10px] text-slate-500 font-semibold mt-0.5">Điểm số và đánh giá sẽ tự động cập nhật ngay trên màn hình này khi Thầy Cô đánh giá xong.</p>
                      </div>
                    </div>
                  )
                )}

                {/* If it's the speaking audio file */}
                {currentSub.isAudio && (
                  <div id="read-speaking-audio-box" className="p-4 bg-slate-900 rounded-xl border border-slate-950 shrink-0 flex flex-col items-center justify-center gap-3 text-slate-100 shadow-inner">
                    <div className="w-10 h-10 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                      <Volume2 className="w-5 h-5 animate-pulse" />
                    </div>
                    <audio src={currentSub.content} controls className="w-full max-w-sm filter invert contrast-200 h-[36px]" />
                  </div>
                )}

                {/* Formatted corrected document view with Comments aside values */}
                <div className="flex-grow grid grid-cols-1 md:grid-cols-12 gap-3 min-h-0 overflow-hidden">
                  
                  {/* Visualizer Canvas */}
                  <div className={`${comments.length > 0 ? "md:col-span-8" : "md:col-span-12"} flex flex-col min-h-0 overflow-hidden`}>
                    <div className="flex-grow overflow-y-auto min-h-0 bg-slate-50/50 rounded-xl border border-slate-150 p-4 font-serif leading-relaxed text-sm select-text text-slate-850 shadow-inner">
                      {currentSub.isAudio ? (
                        currentSub.gradedContent ? (
                          isMultiQuestionSpeaking ? (
                            <div className="space-y-6">
                              <span className="block text-[10px] font-black text-indigo-950 uppercase tracking-widest font-sans mb-2">🎙️ CHI TIẾT BẢN GỠ BĂNG & CHỮA LỖI CHI TIẾT CỦA THẦY CÔ:</span>
                              {(() => {
                                let parsedBlocks: { question: string; transcript: string }[] = [];
                                try {
                                  if (currentSub.gradedContent.trim().startsWith("[")) {
                                    parsedBlocks = JSON.parse(currentSub.gradedContent);
                                  }
                                } catch (e) {}

                                if (parsedBlocks.length === 0) {
                                  return (
                                    <div className="whitespace-pre-wrap leading-relaxed select-text font-serif text-slate-800 selection:bg-blue-200">
                                      {renderGradedEssay(currentSub.gradedContent)}
                                    </div>
                                  );
                                }

                                return (
                                  <div className="space-y-4 font-sans select-text">
                                    {parsedBlocks.map((block, bIdx) => (
                                      <div key={bIdx} className="p-3 bg-purple-50/10 border border-purple-100 rounded-xl space-y-2">
                                        <div className="flex items-center gap-1.5 border-b pb-1">
                                          <span className="w-4 h-4 rounded-full bg-purple-600 text-white flex items-center justify-center font-black text-[9px]">
                                            {bIdx + 1}
                                          </span>
                                          <span className="text-[9.5px] font-black text-purple-900 uppercase">
                                            {block.question}
                                          </span>
                                        </div>
                                        <div className="font-serif leading-relaxed text-xs p-2 bg-white border border-slate-100/80 rounded select-text selection:bg-purple-100 whitespace-pre-wrap">
                                          {block.transcript.trim() ? renderGradedEssay(block.transcript) : <span className="italic text-slate-400 font-sans">(Chưa có Transcript cho câu này)</span>}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                );
                              })()}
                            </div>
                          ) : (
                            <div className="space-y-2 whitespace-pre-wrap select-text selection:bg-blue-200">
                              <span className="block text-[10px] font-black text-indigo-950 uppercase tracking-widest font-sans mb-2">✍️ BẢN GỠ BĂNG & CHỮA LỖI PHÁT ÂM CHI TIẾT:</span>
                              {renderGradedEssay(currentSub.gradedContent)}
                            </div>
                          )
                        ) : (
                          <div className="text-center text-slate-400 py-6 text-xs italic font-sans select-none">
                            (Thầy cô không để lại văn bản gỡ băng chi tiết cho bài nói này)
                          </div>
                        )
                      ) : (
                        viewingMode === "graded" && currentSub.gradedContent ? (
                          <div className="space-y-2 whitespace-pre-wrap select-text selection:bg-blue-200">
                            {renderGradedEssay(currentSub.gradedContent)}
                          </div>
                        ) : (
                          <div className="whitespace-pre-wrap leading-relaxed select-text font-serif text-slate-800 selection:bg-blue-200">
                            {currentSub.content}
                          </div>
                        )
                      )}
                    </div>
                  </div>

                  {/* Left panel comments list in read-only visual mode */}
                  {comments.length > 0 && (
                    <div className="md:col-span-4 flex flex-col min-h-0 bg-zinc-50 border border-zinc-200 rounded-xl p-3">
                      <span className="text-[9px] font-black text-indigo-900 uppercase tracking-widest block mb-2 select-none">💬 CÁC CHÚ THÍCH GHIM SỬA LỖI:</span>
                      <div className="flex-grow overflow-y-auto min-h-0 space-y-2">
                        {comments.map((comment) => (
                          <div key={comment.id} className="p-2.5 bg-white border border-yellow-250 hover:border-yellow-350 rounded-lg shadow-3xs flex flex-col text-[10px] select-text">
                            <span 
                              className="font-extrabold text-[10px] text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded inline-block self-start mb-1 select-none font-sans"
                              title={`Bôi đen ghim lỗi: ${comment.target}`}
                            >
                              📝 Nhận xét
                            </span>
                            <p className="text-slate-700 font-semibold leading-relaxed font-sans">{comment.commentText}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </div>

              </div>
            )}

          </div>

        </div>

        {/* Claim Task warning overlay model */}
        {showClaimModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-[9999] p-4 font-sans select-none animate-fade-in">
            <div className="bg-white rounded-2xl border border-slate-150 shadow-2xl max-w-md w-full p-6 transform transition-all scale-100 animate-scale-up">
              <div className="flex items-center gap-3 text-rose-600 mb-3">
                <span className="p-2 bg-rose-50 rounded-full text-base">⏱️</span>
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-900">Cam kết thời hạn chấm phối hợp</h3>
              </div>
              <p className="text-xs text-slate-600 font-semibold leading-relaxed mb-5">
                Bạn cần phải chấm xong bài trong 48h kể từ lúc nhận chấm, nếu không hệ thống sẽ trả bài về pool.
                <br /><br />
                Thầy Cô có chắc muốn nhận nhiệm vụ chấm bài luận thi của học viên này không?
              </p>
              <div className="flex items-center justify-end gap-2 px-1">
                <button
                  type="button"
                  onClick={() => setShowClaimModal(false)}
                  className="px-4 py-2 hover:bg-slate-100 text-slate-500 font-bold text-[10.5px] rounded-lg transition-colors cursor-pointer uppercase"
                >
                  Đóng (Hủy)
                </button>
                <button
                  type="button"
                  onClick={() => handleClaimGrading(currentSub.id)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-black text-[10.5px] rounded-lg transition-all cursor-pointer uppercase shadow-xs active:scale-95"
                >
                  Chấp Nhận Nhận Chấm
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    );
  }

  // Submission List index page
  return (
    <div id="history-container" className="bg-white rounded-xl shadow-3xs border border-slate-200 h-[calc(100vh-140px)] flex flex-col overflow-hidden font-sans">
      
      {/* Search Header panel */}
      <div id="history-header" className="p-3 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-2 shrink-0">
        <div id="search-box-wrapper" className="relative flex-grow max-w-md">
          <span className="absolute left-3 top-2.5 text-slate-400">
            <Search className="w-3.5 h-3.5 text-slate-400" />
          </span>
          <input
            type="text"
            id="history-search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm kiếm theo Họ tên học sinh, lớp hoặc đề bài luận..."
            className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-205 text-slate-800 text-xs rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-semibold placeholder:text-slate-400 shadow-3xs"
          />
        </div>

        {submissions.length > 0 && isTeacher && (
          <button
            id="btn-delete-all-subs"
            onClick={confirmDeleteAll}
            className="px-3 py-1.5 font-bold text-[10px] border border-rose-250 text-rose-605 bg-white hover:bg-rose-50 hover:text-rose-700 rounded-lg cursor-pointer transition-all flex items-center justify-center gap-0.5 uppercase tracking-wide shrink-0 animate-push"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Xóa Toàn Bộ Cơ Sở Dữ Liệu
          </button>
        )}
      </div>

      {/* Submission table list canvas */}
      <div id="history-body" className="flex-1 overflow-y-auto min-h-0 p-4">
        {submissions.length === 0 ? (
          <div id="history-empty-state" className="h-full flex flex-col justify-center items-center text-center p-8 max-w-sm mx-auto my-12 select-none">
            <div id="empty-icon-circle" className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 border border-slate-200 mb-4 shadow-3xs">
              <FileText className="w-6 h-6 text-slate-350" />
            </div>
            <h3 id="empty-history-title" className="text-slate-700 font-black text-[11px] uppercase tracking-widest">Không có bài thi nộp nào</h3>
            <p id="empty-history-helper" className="text-[11px] text-slate-400 mt-1 lines-snug font-semibold leading-relaxed">
              Các bài làm IELTS Writing/Speaking của học viên lớp này sẽ được tổng hợp tự động vào bảng theo dõi này.
            </p>
          </div>
        ) : filteredSubmissions.length === 0 ? (
          <div id="search-empty-state" className="h-[250px] flex flex-col justify-center items-center text-center p-6 text-slate-400 select-none">
            <Search className="w-6 h-6 mb-2 opacity-50" />
            <p id="search-empty-helper" className="text-xs font-bold uppercase tracking-wider">Không tìm thấy kết quả phù hợp</p>
          </div>
        ) : (
          <div id="submission-items-list" className="space-y-3.5">
            <div id="submission-list-meta" className="text-[10px] text-slate-400 font-bold uppercase tracking-widest px-1 flex justify-between select-none">
              <span>Danh sách ({filteredSubmissions.length} bài viết)</span>
              <span>Bấm nút chọn để xem chấm điểm bài thi</span>
            </div>

            <div id="grid-layout-submissions" className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredSubmissions.map((sub) => (
                <div
                  key={sub.id}
                  id={`sub-item-${sub.id}`}
                  className={`bg-white border rounded-xl p-4 flex flex-col justify-between hover:shadow-2xs transition-colors group relative ${
                    sub.isGraded
                      ? "border-emerald-250 bg-emerald-50/10 hover:border-emerald-405"
                      : "border-slate-205 hover:border-blue-400 bg-white"
                  }`}
                >
                  <div id="sub-item-header">
                    <div id="badge-date-row" className="flex justify-between items-center mb-2.5">
                      <span className="text-[9.5px] font-mono font-bold text-slate-400 flex items-center gap-1 bg-slate-50 border border-slate-150 px-2 py-0.5 rounded-lg select-none">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        {new Date(sub.submittedAt).toLocaleDateString("vi-VN")}{" "}
                        {new Date(sub.submittedAt).toLocaleTimeString("vi-VN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>

                      {sub.isGraded ? (
                        <span className="text-[10px] font-black text-emerald-800 bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 rounded-lg shadow-3xs flex items-center gap-1 uppercase tracking-wide">
                          📊 Điểm: {sub.score}
                        </span>
                      ) : sub.isReturned ? (
                        <span className="text-[10px] font-black text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-lg flex items-center gap-1 uppercase tracking-wide">
                          ↩️ Trả sửa đổi
                        </span>
                      ) : (
                        <span className="text-[10px] font-black text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-lg flex items-center gap-1 uppercase tracking-wide">
                          ⏳ Chờ Chấm
                        </span>
                      )}
                    </div>

                    <h4 id={`sub-name-${sub.id}`} className="text-xs font-bold text-slate-800 flex items-center gap-1.5 flex-wrap">
                      <span className="px-1.5 py-0.5 bg-blue-50 text-blue-750 text-[8.5px] border border-blue-100 rounded-md font-black uppercase select-none">Học viên</span>
                      <span className="text-slate-905 font-black text-xs uppercase tracking-tight">{sub.studentName || "Ẩn danh"}</span>
                      {sub.studentClass && (
                        <span className="text-[10px] font-bold text-slate-500 font-mono">Lớp: {sub.studentClass}</span>
                      )}
                    </h4>

                    {sub.isClaimed && (
                      <div className="mt-1.5 text-[10px] font-bold text-emerald-800 select-none flex items-center gap-1 flex-wrap font-sans">
                        <span>🧑‍🏫 Giáo viên chấm:</span>
                        <span className="bg-emerald-50 text-emerald-700 font-black px-1.5 py-0.5 rounded border border-emerald-200">
                          {sub.claimedBy || "Thầy Cô"}
                        </span>
                      </div>
                    )}

                    <div id={`divider-sub-${sub.id}`} className="my-2 border-t border-slate-100" />

                    <div id="assignment-preview-meta" className="space-y-1">
                      <h3 className="text-xs font-black text-slate-800 uppercase line-clamp-1">
                        {sub.assignmentTitle}
                      </h3>
                      <div className="text-[10px] text-slate-400 font-bold uppercase flex flex-wrap items-center gap-1.5 select-none">
                        {sub.isAudio ? (
                          <>
                            <span className="text-rose-650 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider">SPEAKING AUDIO</span>
                            <span>Thời lượng:</span>
                            <strong className="text-blue-600 font-mono font-extrabold">{Math.floor(sub.wordCount / 60)}p {sub.wordCount % 60}s</strong>
                          </>
                        ) : (
                          <>
                            <span className="text-slate-650 bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider">TỰ LUẬN WRITING</span>
                            <span>Độ dài:</span>
                            <strong className="text-blue-600 font-mono font-extrabold">{sub.wordCount} từ</strong>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions row */}
                  <div id="sub-actions-row" className="flex items-center justify-end gap-1.5 mt-4 pt-2 border-t border-slate-100 select-none">
                    <button
                      onClick={() => handleDownload(sub)}
                      className="px-2 py-1 hover:bg-slate-50 hover:text-blue-600 text-slate-500 transition-colors border border-slate-200 rounded-lg flex items-center gap-1 text-[10px] font-bold cursor-pointer font-sans"
                      title="Tải bài viết về máy tính"
                    >
                      <Download className="w-3 h-3" />
                      <span>Tải về</span>
                    </button>
                    {isTeacher && (
                      <button
                        onClick={() => {
                          if (window.confirm("Bạn có muốn xóa vĩnh viễn bài nộp này khỏi hệ thống?")) {
                            onDeleteSubmission(sub.id);
                          }
                        }}
                        className="p-1 hover:bg-rose-50 rounded-lg text-slate-450 hover:text-rose-600 transition-colors border border-slate-200 cursor-pointer"
                        title="Xóa bài nộp"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      onClick={() => setSelectedSubmission(sub)}
                      className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-wide rounded-lg flex items-center gap-1 cursor-pointer shadow-3xs hover:shadow-2xs transition-all border ${
                        sub.isGraded
                          ? "bg-white border-emerald-300 hover:bg-emerald-50 text-emerald-800"
                          : "bg-blue-600 hover:bg-blue-700 text-white border-blue-700"
                      }`}
                    >
                      {sub.isGraded ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Xem kết quả</span>
                        </>
                      ) : (
                        <>
                          <Edit2 className="w-3 h-3" />
                          <span>{isTeacher ? "Chấm điểm" : "Xem bài làm"}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
