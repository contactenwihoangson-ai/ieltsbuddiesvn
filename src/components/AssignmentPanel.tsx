import React, { useState, useEffect } from "react";
import { Assignment, Submission } from "../types";
import { BookOpen, HelpCircle, Plus, Clock, FileText, ChevronRight, Edit, Trash2, RefreshCw } from "lucide-react";
import { forceSeedClassAssignments } from "../firebase";

interface AssignmentPanelProps {
  assignments: Assignment[];
  selectedAssignment: Assignment | undefined;
  onSelectAssignment: (assignment: Assignment) => void;
  onAddCustomAssignment: (newAssignment: Assignment) => void;
  onEditAssignment: (updatedAssignment: Assignment) => void;
  onDeleteAssignment: (id: string) => void;
  isTeacher: boolean;
  classCode: string;
  submissions?: Submission[];
  studentName?: string;
}

export default function AssignmentPanel({
  assignments,
  selectedAssignment,
  onSelectAssignment,
  onAddCustomAssignment,
  onEditAssignment,
  onDeleteAssignment,
  isTeacher,
  classCode,
  submissions = [],
  studentName = "",
}: AssignmentPanelProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("IELTS Writing Task 2");
  const [isCreatingCustom, setIsCreatingCustom] = useState(false);
  const [customTitle, setCustomTitle] = useState("");
  const [customPrompt, setCustomPrompt] = useState("");
  const [customMinWords, setCustomMinWords] = useState(150);
  const [customMaxWords, setCustomMaxWords] = useState(500);
  const [customSuggestedTime, setCustomSuggestedTime] = useState(30);

  // Edit current prompt states
  const [isEditingCurrent, setIsEditingCurrent] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editCategory, setEditCategory] = useState("IELTS Writing Task 2");
  const [editPrompt, setEditPrompt] = useState("");
  const [editMinWords, setEditMinWords] = useState(150);
  const [editMaxWords, setEditMaxWords] = useState(500);
  const [editSuggestedTime, setEditSuggestedTime] = useState(30);

  // New Image states for IELTS Task 1 support
  const [customImage, setCustomImage] = useState("");
  const [editImage, setEditImage] = useState("");

  const [customDeadline, setCustomDeadline] = useState("");
  const [editDeadline, setEditDeadline] = useState("");

  const [customStartDate, setCustomStartDate] = useState("");
  const [customEndDate, setCustomEndDate] = useState("");
  const [editStartDate, setEditStartDate] = useState("");
  const [editEndDate, setEditEndDate] = useState("");
  const [customIsClosed, setCustomIsClosed] = useState(false);
  const [editIsClosed, setEditIsClosed] = useState(false);

  const [studentTab, setStudentTab] = useState<"prompt" | "list">("prompt");

  // Synchronize category selection when classCode changes
  useEffect(() => {
    if (classCode === "NTQPB2") {
      if (selectedCategory !== "Grammar & Writing" && selectedCategory !== "IELTS Speaking") {
        setSelectedCategory("Grammar & Writing");
      }
    } else {
      if (selectedCategory === "Grammar & Writing") {
        setSelectedCategory("IELTS Writing Task 2");
      }
    }
  }, [classCode, selectedCategory]);

  // Load selection details into edit states whenever the selected assignment changes or mode is entered
  useEffect(() => {
    if (selectedAssignment) {
      setEditTitle(selectedAssignment.title);
      setEditCategory(selectedAssignment.category);
      setEditPrompt(selectedAssignment.prompt);
      setEditMinWords(selectedAssignment.minWords);
      setEditMaxWords(selectedAssignment.maxWords);
      setEditSuggestedTime(selectedAssignment.suggestedTime);
      setEditImage(selectedAssignment.image || "");
      setEditDeadline(selectedAssignment.deadline || "");
      setEditStartDate(selectedAssignment.startDate || "");
      setEditEndDate(selectedAssignment.endDate || "");
      setEditIsClosed(selectedAssignment.isClosed || false);
    }
  }, [selectedAssignment, isEditingCurrent]);

  const studentSubmissions = (submissions || []).filter(
    (s) => s.studentName.trim().toLowerCase() === studentName.trim().toLowerCase()
  );
  const completedIds = new Set(studentSubmissions.map((s) => s.assignmentId));
  const totalCount = assignments.length;
  const completedCount = assignments.filter((a) => completedIds.has(a.id)).length;
  const pendingCount = totalCount - completedCount;

  // Handle teacher mode toggle behavior
  useEffect(() => {
    if (!isTeacher) {
      setIsCreatingCustom(false);
      setIsEditingCurrent(false);
    } else {
      setCustomImage("");
    }
  }, [isTeacher]);

  // Pre-set default values for creation form based on selected Category when dialog opens
  useEffect(() => {
    if (isCreatingCustom) {
      if (selectedCategory === "IELTS Writing Task 1") {
        setCustomMinWords(150);
        setCustomMaxWords(250);
        setCustomSuggestedTime(20);
      } else if (selectedCategory === "IELTS Speaking") {
        setCustomMinWords(60);
        setCustomMaxWords(150);
        setCustomSuggestedTime(2);
      } else {
        setCustomMinWords(250);
        setCustomMaxWords(400);
        setCustomSuggestedTime(40);
      }
    }
  }, [isCreatingCustom, selectedCategory]);

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>, isEditMode: boolean) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("Kích thước tệp quá lớn! Vui lòng chọn ảnh nhỏ hơn 2MB để tránh vượt quy định bộ nhớ trình duyệt.");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          if (isEditMode) {
            setEditImage(reader.result);
          } else {
            setCustomImage(reader.result);
          }
        }
      };
      reader.onerror = () => {
        alert("Lỗi đọc tệp tin hình ảnh!");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim() || !customPrompt.trim()) return;

    const newAssignment: Assignment = {
      id: `custom-${Date.now()}`,
      title: customTitle.trim(),
      category: selectedCategory,
      prompt: customPrompt.trim(),
      minWords: Number(customMinWords) || 100,
      maxWords: Number(customMaxWords) || 1000,
      suggestedTime: Number(customSuggestedTime) || 30,
      image: customImage || undefined,
      deadline: customDeadline || undefined,
      startDate: customStartDate || undefined,
      endDate: customEndDate || undefined,
      isClosed: customIsClosed,
    };

    onAddCustomAssignment(newAssignment);
    setIsCreatingCustom(false);
    // Reset form
    setCustomTitle("");
    setCustomPrompt("");
    setCustomMinWords(150);
    setCustomMaxWords(500);
    setCustomSuggestedTime(30);
    setCustomImage("");
    setCustomDeadline("");
    setCustomStartDate("");
    setCustomEndDate("");
    setCustomIsClosed(false);
  };

  const handleUpdateEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTitle.trim() || !editPrompt.trim()) return;

    if (selectedAssignment) {
      onEditAssignment({
        ...selectedAssignment,
        title: editTitle.trim(),
        category: editCategory,
        prompt: editPrompt.trim(),
        minWords: Number(editMinWords) || 100,
        maxWords: Number(editMaxWords) || 1000,
        suggestedTime: Number(editSuggestedTime) || 30,
        image: editImage || undefined,
        deadline: editDeadline || undefined,
        startDate: editStartDate || undefined,
        endDate: editEndDate || undefined,
        isClosed: editIsClosed,
      });
    }
    setIsEditingCurrent(false);
  };

  // Helper to parse double linebreaks and basic mock markdown styling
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
          <h4 key={index} id={`heading-${index}`} className="text-xs font-bold uppercase text-slate-400 mt-2 mb-2 tracking-wider flex items-center gap-1.5 first:mt-0">
            <span className="w-1.5 h-3 bg-blue-600 rounded-xs"></span>
            {trimmed.replace(/\*\*/g, "")}
          </h4>
        );
      }
      if (trimmed.startsWith("-")) {
        return (
          <li key={index} id={`bullet-${index}`} className="ml-4 list-disc text-slate-700 mb-1 leading-relaxed text-xs md:text-sm font-medium">
            {trimmed.substring(1).trim().replace(/\*(.*?)\*/g, "$1")}
          </li>
        );
      }
      return (
        <p key={index} id={`paragraph-${index}`} className="text-slate-700 leading-relaxed mb-3 text-xs md:text-sm font-medium whitespace-pre-wrap">
          {trimmed.replace(/\*/g, "")}
        </p>
      );
    });
  };

  // Filter out forbidden assignments (The Importance of Lifelong Learning and Cảm nhận về hình tượng người lái đò)
  const allowedAssignments = assignments.filter(item => {
    const t = (item.title || "").toLowerCase();
    const p = (item.prompt || "").toLowerCase();
    const isForbidden = t.includes("lifelong") || t.includes("lái đò") || t.includes("sông đà") ||
                        p.includes("lifelong") || p.includes("lái đò") || p.includes("sông đà");
    return !isForbidden;
  });

  // Filter assignments by the active tab category
  const filteredAssignments = allowedAssignments.filter((a) => a.category === selectedCategory);

  const translateCategoryLabel = (cat: string) => {
    if (cat === "IELTS Writing Task 1") return "IELTS Writing Task 1";
    if (cat === "IELTS Writing Task 2") return "IELTS Writing Task 2";
    if (cat === "IELTS Speaking") return "Speaking";
    return cat;
  };

  const getClassNameFromCode = (code: string) => {
    if (code === "NTQPB2") return "Lớp Phase 1 - NTQPB2";
    if (code === "EPORP2") return "Lớp Phase 2 - EPORP2";
    if (code === "EPORP3") return "Lớp Phase 2 - EPORP3";
    if (code === "BKNWS1") return "Lớp Phase 3 - BKNWS1";
    return `Lớp Custom - ${code}`;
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

  const getAssignmentStatus = (a: Assignment) => {
    if (isTeacher) {
      if (a.isClosed) {
        return {
          open: false,
          badge: (
            <span className="bg-rose-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded uppercase font-mono shadow-3xs">
              ĐÃ ĐÓNG THỦ CÔNG 🔒
            </span>
          )
        };
      }
      return { open: true, badge: null };
    }
    if (a.isClosed) {
      return {
        open: false,
        badge: (
          <span className="bg-rose-600 text-white border border-rose-700 text-[8px] font-black px-1.5 py-0.5 rounded uppercase font-mono">
            ĐÃ KHÓA 🔒 (GIÁO VIÊN ĐÓNG)
          </span>
        )
      };
    }
    const now = new Date();
    if (a.startDate) {
      const start = new Date(a.startDate);
      if (now < start) {
        return { 
          open: false, 
          badge: (
            <span className="bg-amber-100 text-amber-900 border border-amber-200 text-[8px] font-black px-1.5 py-0.5 rounded uppercase font-mono animate-pulse">
              Chưa mở (Mở lúc: {formatDeadline(a.startDate)})
            </span>
          ) 
        };
      }
    }
    if (a.endDate) {
      const end = new Date(a.endDate);
      if (now > end) {
        return { 
          open: false, 
          badge: (
            <span className="bg-slate-100 text-slate-500 border border-slate-200 text-[8px] font-black px-1.5 py-0.5 rounded uppercase font-mono">
              Đã khóa ({formatDeadline(a.endDate)})
            </span>
          ) 
        };
      }
    }
    return { open: true, badge: null };
  };

  return (
    <div id="assignment-panel" className="bg-white rounded-xl border border-slate-200 h-full flex flex-col overflow-hidden">
      {/* Teacher Mode control panel: Chọn dạng bài và quản lý danh sách đề */}
      {isTeacher ? (
        <div id="assignment-selector-strip" className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-col gap-2 shrink-0">
          <div className="flex items-center justify-between">
            <label id="assignment-select-label" className="text-[10px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-blue-600" />
              <span>Chọn dạng bài (Giáo viên - {getClassNameFromCode(classCode)})</span>
            </label>
            <span className="text-[10px] bg-blue-100 text-blue-800 font-extrabold px-1.5 py-0.5 rounded uppercase font-mono">{classCode}</span>
          </div>
          
           {/* Segmented control for choosing "Dạng bài" (Categories) */}
          <div className={`grid ${classCode === "NTQPB2" ? "grid-cols-2" : "grid-cols-3"} gap-1 bg-slate-100 p-1 rounded-lg border border-slate-250/60 shadow-inner`}>
            {(classCode === "NTQPB2"
              ? [
                  { value: "Grammar & Writing", label: "Grammar & Writing" },
                  { value: "IELTS Speaking", label: "Speaking" },
                ]
              : [
                  { value: "IELTS Writing Task 2", label: "Task 2" },
                  { value: "IELTS Writing Task 1", label: "Task 1" },
                  { value: "IELTS Speaking", label: "Speaking" },
                ]
            ).map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => {
                  setSelectedCategory(t.value);
                  setIsCreatingCustom(false);
                  setIsEditingCurrent(false);
                }}
                className={`py-1.5 rounded-md text-[11px] font-extrabold text-center transition-all cursor-pointer ${
                  selectedCategory === t.value
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-550 hover:bg-slate-200/50 hover:text-slate-800"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* List of custom assets added under this selected category, highlighting which one is designated active */}
          <div className="mt-1">
            <div className="flex justify-between items-center mb-1.5">
              <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Danh sách đề thi lớp ({filteredAssignments.length})</h4>
              <button
                type="button"
                onClick={async () => {
                  if (window.confirm(`Bạn có chắc chắn muốn nạp toàn bộ các Đề Bài Mẫu chuẩn của lớp (${classCode}) vào hệ thống?`)) {
                    await forceSeedClassAssignments(classCode);
                    alert("✅ Đã nạp thành công bộ Đề Bài Mẫu chuẩn vào hệ thống.");
                    window.location.reload();
                  }
                }}
                className="text-[9px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer hover:underline"
              >
                🔄 Nạp Đề Mẫu
              </button>
            </div>
            <div className="max-h-[140px] overflow-y-auto space-y-1.5 pr-1.5 min-h-[40px] flex flex-col justify-start">
              {filteredAssignments.length === 0 ? (
                <div className="text-center py-4 bg-white border border-dashed border-slate-200 rounded-lg">
                  <p className="text-[11px] text-amber-600 font-bold bg-amber-50/50 py-1.5 rounded">Chưa có đề nào! Bấm "Tạo đề" để thêm.</p>
                </div>
              ) : (
                filteredAssignments.map((a) => {
                  const isActive = selectedAssignment?.id === a.id;
                  return (
                    <div
                      key={a.id}
                      className={`p-2 rounded-lg border flex items-center justify-between gap-2.5 transition-all ${
                        isActive
                          ? "bg-blue-50/70 border-blue-200 shadow-3xs"
                          : "bg-white border-slate-200 hover:border-slate-350"
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <h5 className="text-[11px] font-bold text-slate-800 truncate" title={a.title}>{a.title}</h5>
                        <div className="flex items-center gap-1.5 text-[9px] text-slate-400 font-bold font-mono mt-0.5 uppercase">
                          <span>⏱️ {a.suggestedTime}m</span>
                          <span>•</span>
                          <span>{a.minWords}-{a.maxWords} từ</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {isActive ? (
                          <span className="px-1.5 py-0.5 bg-emerald-500 text-white rounded-[4px] text-[8px] font-black uppercase shadow-3xs">Active</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              onSelectAssignment(a);
                            }}
                            className="px-1.5 py-0.5 bg-slate-100 hover:bg-blue-600 hover:text-white border border-slate-200 hover:border-blue-600 text-slate-600 rounded-[4px] text-[8px] font-bold uppercase transition-all cursor-pointer"
                          >
                            Dùng đề
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            onSelectAssignment(a);
                            setIsEditingCurrent(true);
                            setIsCreatingCustom(false);
                          }}
                          className="p-1 text-slate-500 hover:bg-slate-100 rounded transition-colors"
                          title="Sửa đề"
                        >
                          <Edit className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Bạn có chắc muốn xóa đề: "${a.title}" không?`)) {
                              onDeleteAssignment(a.id);
                            }
                          }}
                          className="p-1 text-rose-500 hover:bg-rose-50 rounded transition-colors"
                          title="Xóa đề"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Student view top banner showing which category and details of assignment */
        <div id="student-assignment-banner" className="px-5 py-3.5 bg-gradient-to-r from-blue-50/80 to-indigo-50/30 border-b border-slate-200 flex flex-col gap-2 shrink-0">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-black uppercase tracking-widest text-blue-600 flex items-center gap-1.5 select-none">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse"></span>
              Lớp Học: {getClassNameFromCode(classCode)}
            </span>
            <span className="text-[10px] bg-slate-100 border border-slate-200 font-extrabold text-slate-600 px-2 py-0.5 rounded uppercase font-mono">{classCode}</span>
          </div>

          {/* Student Sub-Tabs for Prompt vs Progress List */}
          <div className="grid grid-cols-2 gap-1 bg-white p-1 rounded-lg border border-slate-200/80 shadow-3xs max-w-sm">
            <button
              type="button"
              onClick={() => setStudentTab("prompt")}
              className={`py-1 rounded text-[11px] font-bold text-center transition-all cursor-pointer ${
                studentTab === "prompt"
                  ? "bg-blue-600 text-white shadow-3xs"
                  : "text-slate-650 hover:bg-slate-50 hover:text-slate-950"
              }`}
            >
              📝 Đề đang làm
            </button>
            <button
              type="button"
              onClick={() => setStudentTab("list")}
              className={`py-1 rounded text-[11px] font-bold text-center transition-all relative cursor-pointer ${
                studentTab === "list"
                  ? "bg-blue-600 text-white shadow-3xs"
                  : "text-slate-650 hover:bg-slate-50 hover:text-slate-950"
              }`}
            >
              📊 Đề đã phát ({totalCount})
              {pendingCount > 0 && (
                <span className="absolute -top-1 right-2 bg-amber-500 text-slate-950 font-black text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center ring-2 ring-white">
                  {pendingCount}
                </span>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Teacher Action Utility Bar */}
      {isTeacher && (
        <div id="teacher-action-bar" className="px-4 py-2 bg-amber-500/10 border-b border-amber-200/40 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse"></span>
            <span className="text-[10px] font-black uppercase text-amber-800 tracking-wider">Thao tác đề bài</span>
          </div>
          <div className="flex gap-2">
            <button
              id="btn-toggle-custom-form"
              type="button"
              onClick={() => {
                setIsCreatingCustom(true);
                setIsEditingCurrent(false);
              }}
              className="px-2 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded flex items-center gap-1 text-[10.5px] font-bold cursor-pointer transition-colors shadow-xs"
              title="Thêm đề bài mới"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tạo đề mới ({translateCategoryLabel(selectedCategory)})</span>
            </button>
          </div>
        </div>
      )}

      {isCreatingCustom ? (
        /* Create Custom Prompt Form */
        <form id="custom-assignment-form" onSubmit={handleSubmitCustom} className="p-4 flex-1 overflow-y-auto space-y-3 bg-white">
          <div id="custom-form-header" className="border-b border-slate-200 pb-2 flex justify-between items-center">
            <h3 id="custom-form-title" className="text-xs font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wide">
              <Plus className="w-3.5 h-3.5 text-blue-600" />
              Tạo đề {translateCategoryLabel(selectedCategory)} mới
            </h3>
            <button
              type="button"
              id="btn-cancel-custom"
              onClick={() => setIsCreatingCustom(false)}
              className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded hover:bg-slate-200 transition-colors font-medium cursor-pointer"
            >
              Hủy
            </button>
          </div>

          <div id="input-group-title" className="space-y-1">
            <label id="lbl-custom-title" className="text-[10px] font-bold uppercase text-slate-400">Tiêu đề bài kiểm tra</label>
            <input
              type="text"
              id="custom-title-input"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="Ví dụ: Write about the advantages and disadvantages of online study..."
              required
              className="w-full bg-white border border-slate-200 text-slate-800 rounded-md px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium"
            />
          </div>

          <div id="input-row-details" className="grid grid-cols-2 gap-2">
            <div id="input-group-category" className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400">Dạng bài</label>
              <input
                type="text"
                readOnly
                value={translateCategoryLabel(selectedCategory)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-500 rounded-md px-2.5 py-1.5 text-xs focus:outline-none outline-none font-bold"
              />
            </div>

            <div id="input-group-time" className="space-y-1">
              <label id="lbl-custom-time" className="text-[10px] font-bold uppercase text-slate-400">Sát giờ (phút)</label>
              <input
                type="number"
                id="custom-time-input"
                min="1"
                max="180"
                value={customSuggestedTime}
                onChange={(e) => setCustomSuggestedTime(Number(e.target.value))}
                className="w-full bg-white border border-slate-200 text-slate-800 rounded-md px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium"
              />
            </div>
          </div>

          {selectedCategory === "IELTS Writing Task 1" && (
            <div id="custom-image-upload-wrapper" className="space-y-1 p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
              <label className="text-[10px] font-bold uppercase text-slate-500 block">📁 Minh họa biểu đồ / hình ảnh (Task 1)</label>
              <div className="flex flex-col gap-2">
                <input
                  type="file"
                  id="custom-img-uploader"
                  accept="image/*"
                  onChange={(e) => handleImageFileChange(e, false)}
                  className="hidden"
                />
                <label
                  htmlFor="custom-img-uploader"
                  className="bg-white hover:bg-slate-55 border border-slate-200 text-slate-700 rounded px-2.5 py-1.5 text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer border-dashed border-2"
                >
                  <span>🖼️ Chọn ảnh tải từ máy của bạn</span>
                </label>
                <input
                  type="text"
                  placeholder="Hoặc dán Link ảnh trực tiếp (https://...)"
                  value={customImage}
                  onChange={(e) => setCustomImage(e.target.value)}
                  className="w-full bg-white border border-slate-200 text-slate-800 rounded px-2.5 py-1 text-[11px] focus:outline-none placeholder:text-slate-400 font-medium"
                />
              </div>
              {customImage && (
                <div className="mt-2 relative rounded overflow-hidden border border-slate-200 bg-white h-24 flex items-center justify-center">
                  <img src={customImage} className="max-h-full max-w-full object-contain" alt="Preview" />
                  <button
                    type="button"
                    onClick={() => setCustomImage("")}
                    className="absolute top-1 right-1 bg-rose-500 hover:bg-rose-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-black cursor-pointer shadow"
                  >
                    ×
                  </button>
                </div>
              )}
            </div>
          )}

          <div id="input-row-range" className="grid grid-cols-2 gap-2">
            <div id="input-group-min-words" className="space-y-1">
              <label id="lbl-custom-min" className="text-[10px] font-bold uppercase text-slate-400">Yêu cầu từ tối thiểu</label>
              <input
                type="number"
                id="custom-min-input"
                min="5"
                max="2000"
                value={customMinWords}
                onChange={(e) => setCustomMinWords(Number(e.target.value))}
                className="w-full bg-white border border-slate-200 text-slate-800 rounded-md px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium"
              />
            </div>

            <div id="input-group-max-words" className="space-y-1">
              <label id="lbl-custom-max" className="text-[10px] font-bold uppercase text-slate-400">Yêu cầu từ tối đa</label>
              <input
                type="number"
                id="custom-max-input"
                min="10"
                max="5000"
                value={customMaxWords}
                onChange={(e) => setCustomMaxWords(Number(e.target.value))}
                className="w-full bg-white border border-slate-200 text-slate-800 rounded-md px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div id="input-group-startdate" className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400 block">📅 Thời gian mở bài (Start Date)</label>
              <input
                type="datetime-local"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                className="w-full bg-white border border-slate-200 text-slate-800 rounded-md px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium"
              />
            </div>
            <div id="input-group-enddate" className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400 block">🛑 Thời gian khóa bài (End Date)</label>
              <input
                type="datetime-local"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="w-full bg-white border border-slate-200 text-slate-800 rounded-md px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 py-2 bg-rose-50 border border-rose-200 rounded-lg px-2.5">
            <input
              type="checkbox"
              id="custom-isclosed-checkbox"
              checked={customIsClosed}
              onChange={(e) => setCustomIsClosed(e.target.checked)}
              className="w-4 h-4 text-blue-600 border-slate-305 rounded focus:ring-blue-550"
            />
            <label htmlFor="custom-isclosed-checkbox" className="text-[10px] font-extrabold text-rose-700 uppercase cursor-pointer select-none leading-tight">
              🔒 ĐÓNG / KHÓA ĐỀ BÀI THỦ CÔNG NGAY LẬP TỨC (Học sinh sẽ không vào làm bài hay xem đề được)
            </label>
          </div>

          <div id="input-group-deadline" className="space-y-1">
            <label id="lbl-custom-deadline" className="text-[10px] font-bold uppercase text-slate-400 block">Hạn chót hiển thị cho học sinh (Deadline)</label>
            <input
              type="datetime-local"
              id="custom-deadline-input"
              value={customDeadline}
              onChange={(e) => setCustomDeadline(e.target.value)}
              className="w-full bg-white border border-slate-200 text-slate-800 rounded-md px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium"
            />
          </div>

          <div id="input-group-prompt" className="space-y-1">
            <label id="lbl-custom-prompt" className="text-[10px] font-bold uppercase text-slate-400">Yêu cầu & nội dung đề bài cụ thể</label>
            <textarea
              id="custom-prompt-textarea"
              rows={5}
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="Nhập nội dung đề thi, các gợi ý hoặc yêu cầu..."
              required
              className="w-full bg-white border border-slate-200 text-slate-800 rounded-md px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-sans"
            />
          </div>

          <button
            type="submit"
            id="btn-submit-custom"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2 px-3 rounded-md shadow-sm transition-all flex items-center justify-center gap-1 mt-2 cursor-pointer"
          >
            Lưu đề bài thi bổ sung
          </button>
        </form>
      ) : isEditingCurrent ? (
        /* Edit Prompt Form */
        <form id="edit-assignment-form" onSubmit={handleUpdateEdit} className="p-4 flex-1 overflow-y-auto space-y-3 bg-white">
          <div id="edit-form-header" className="border-b border-slate-200 pb-2 flex justify-between items-center">
            <h3 id="edit-form-title" className="text-xs font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wide">
              <Edit className="w-3.5 h-3.5 text-blue-600" />
              Sửa nội dung đề bài
            </h3>
            <button
              type="button"
              id="btn-cancel-edit"
              onClick={() => setIsEditingCurrent(false)}
              className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded hover:bg-slate-200 transition-colors font-medium cursor-pointer"
            >
              Hủy
            </button>
          </div>

          <div id="edit-group-title" className="space-y-1">
            <label id="lbl-edit-title" className="text-[10px] font-bold uppercase text-slate-400">Tiêu đề bài viết</label>
            <input
              type="text"
              id="edit-title-input"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              required
              className="w-full bg-white border border-slate-200 text-slate-800 rounded-md px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium"
            />
          </div>

          <div id="edit-row-details" className="grid grid-cols-2 gap-2">
            <div id="edit-group-category" className="space-y-1">
              <label id="lbl-edit-category" className="text-[10px] font-bold uppercase text-slate-400">Dạng bài</label>
              <input
                type="text"
                readOnly
                value={translateCategoryLabel(editCategory)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-500 rounded-md px-2.5 py-1.5 text-xs font-bold"
              />
            </div>

            <div id="edit-group-time" className="space-y-1">
              <label id="lbl-edit-time" className="text-[10px] font-bold uppercase text-slate-400">Sát giờ (phút)</label>
              <input
                type="number"
                id="edit-time-input"
                min="1"
                max="180"
                value={editSuggestedTime}
                onChange={(e) => setEditSuggestedTime(Number(e.target.value))}
                className="w-full bg-white border border-slate-200 text-slate-800 rounded-md px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium"
              />
            </div>
          </div>

          {editCategory === "IELTS Writing Task 1" && (
            <div id="edit-image-upload-wrapper" className="space-y-1 p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
              <label className="text-[10px] font-bold uppercase text-slate-500 block">📁 Minh họa biểu đồ (Task 1)</label>
              <div className="flex flex-col gap-2">
                <input
                  type="file"
                  id="edit-img-uploader"
                  accept="image/*"
                  onChange={(e) => handleImageFileChange(e, true)}
                  className="hidden"
                />
                <label
                  htmlFor="edit-img-uploader"
                  className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded px-2.5 py-1.5 text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer border-dashed border-2"
                >
                  <span>🖼️ Thay đổi ảnh đề bài từ máy</span>
                </label>
                <input
                  type="text"
                  placeholder="Link ảnh trực tuyến (https://...)"
                  value={editImage}
                  onChange={(e) => setEditImage(e.target.value)}
                  className="w-full bg-white border border-slate-200 text-slate-800 rounded px-2.5 py-1 text-[11px] focus:outline-none placeholder:text-slate-400 font-medium"
                />
              </div>
              {editImage && (
                <div className="mt-2 relative rounded overflow-hidden border border-slate-200 bg-white h-24 flex items-center justify-center">
                  <img src={editImage} className="max-h-full max-w-full object-contain" alt="Preview" />
                  <button
                    type="button"
                    onClick={() => setEditImage("")}
                    className="absolute top-1 right-1 bg-rose-500 hover:bg-rose-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-black cursor-pointer shadow"
                  >
                    ×
                  </button>
                </div>
              )}
            </div>
          )}

          <div id="edit-row-range" className="grid grid-cols-2 gap-2">
            <div id="edit-group-min-words" className="space-y-1">
              <label id="lbl-edit-min" className="text-[10px] font-bold uppercase text-slate-400">Từ tối thiểu</label>
              <input
                type="number"
                id="edit-min-input"
                min="5"
                max="2000"
                value={editMinWords}
                onChange={(e) => setEditMinWords(Number(e.target.value))}
                className="w-full bg-white border border-slate-200 text-slate-800 rounded-md px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium"
              />
            </div>

            <div id="edit-group-max-words" className="space-y-1">
              <label id="lbl-edit-max" className="text-[10px] font-bold uppercase text-slate-400">Từ tối đa</label>
              <input
                type="number"
                id="edit-max-input"
                min="10"
                max="5000"
                value={editMaxWords}
                onChange={(e) => setEditMaxWords(Number(e.target.value))}
                className="w-full bg-white border border-slate-200 text-slate-800 rounded-md px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div id="input-group-edit-startdate" className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400 block">📅 Thời gian mở bài (Start Date)</label>
              <input
                type="datetime-local"
                value={editStartDate}
                onChange={(e) => setEditStartDate(e.target.value)}
                className="w-full bg-white border border-slate-200 text-slate-800 rounded-md px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium"
              />
            </div>
            <div id="input-group-edit-enddate" className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400 block">🛑 Thời gian khóa bài (End Date)</label>
              <input
                type="datetime-local"
                value={editEndDate}
                onChange={(e) => setEditEndDate(e.target.value)}
                className="w-full bg-white border border-slate-200 text-slate-800 rounded-md px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 py-2 bg-rose-50 border border-rose-200 rounded-lg px-2.5">
            <input
              type="checkbox"
              id="edit-isclosed-checkbox"
              checked={editIsClosed}
              onChange={(e) => setEditIsClosed(e.target.checked)}
              className="w-4 h-4 text-rose-650 border-slate-305 rounded focus:ring-rose-550"
            />
            <label htmlFor="edit-isclosed-checkbox" className="text-[10px] font-extrabold text-rose-700 uppercase cursor-pointer select-none leading-tight">
              🔒 ĐÓNG / KHÓA ĐỀ BÀI THỦ CÔNG NGAY LẬP TỨC (Học sinh sẽ không vào làm bài hay xem đề được)
            </label>
          </div>

          <div id="edit-group-deadline" className="space-y-1">
            <label id="lbl-edit-deadline" className="text-[10px] font-bold uppercase text-slate-400 block">Hạn chót hiển thị cho học sinh (Deadline)</label>
            <input
              type="datetime-local"
              id="edit-deadline-input"
              value={editDeadline}
              onChange={(e) => setEditDeadline(e.target.value)}
              className="w-full bg-white border border-slate-200 text-slate-800 rounded-md px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium"
            />
          </div>

          <div id="edit-group-prompt" className="space-y-1">
            <label id="lbl-edit-prompt" className="text-[10px] font-bold uppercase text-slate-400">Nội dung đề bài chi tiết</label>
            <textarea
              id="edit-prompt-textarea"
              rows={6}
              value={editPrompt}
              onChange={(e) => setEditPrompt(e.target.value)}
              required
              className="w-full bg-white border border-slate-200 text-slate-800 rounded-md px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-sans"
            />
          </div>

          <button
            type="submit"
            id="btn-submit-edit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2 px-3 rounded-md shadow-sm transition-all flex items-center justify-center gap-1 mt-2 cursor-pointer"
          >
            Cập nhật đề làm bài
          </button>
        </form>
      ) : (
        /* Render student homework progress dashboards or active exam prompt contents based on student tab selection */
        <>
          {!isTeacher && studentTab === "list" ? (
            <div id="student-progress-dashboard" className="flex-1 flex flex-col min-h-0 bg-white">
              <div className="p-4 bg-slate-50/70 border-b border-slate-200/80 shadow-3xs shrink-0">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1">
                    🎯 Tiến độ luyện tập của bạn
                  </span>
                  <span className="text-xs font-black text-blue-700 font-mono">
                    {completedCount}/{totalCount} Bài Đã Nộp
                  </span>
                </div>
                {/* Progress Bar */}
                <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden shadow-inner flex">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-500"
                    style={{ width: `${totalCount > 0 ? (completedCount / totalCount) * 105 : 0}%` }}
                  ></div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {assignments.length === 0 ? (
                  <div className="text-center py-10">
                    <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs text-slate-400 font-bold">Lớp học hiện tại chưa có đề luyện thi nào.</p>
                  </div>
                ) : (
                  assignments.map((a) => {
                    const isDone = completedIds.has(a.id);
                    const isCurrentActive = selectedAssignment?.id === a.id;
                    const status = getAssignmentStatus(a);
                    return (
                      <div
                        key={a.id}
                        className={`p-3 rounded-xl border transition-all flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 ${
                          isCurrentActive
                            ? "bg-blue-50/45 border-blue-300 ring-1 ring-blue-300/40"
                            : isDone
                            ? "bg-emerald-50/20 border-emerald-200 hover:border-emerald-300"
                            : !status.open
                            ? "bg-slate-50 border-slate-200 opacity-75"
                            : "bg-white border-slate-200 hover:border-slate-300 shadow-3xs"
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="px-1.5 py-0.5 rounded text-[8px] font-black bg-slate-100 text-slate-500 border border-slate-200 uppercase">
                              {translateCategoryLabel(a.category)}
                            </span>
                            {status.badge ? (
                              status.badge
                            ) : isDone ? (
                              <span className="bg-emerald-100 text-emerald-850 border border-emerald-200 text-[8px] font-black px-1.5 py-0.5 rounded uppercase font-mono">
                                Đã nộp bài
                              </span>
                            ) : (
                              <span className="bg-rose-100 text-rose-805 border border-rose-200 text-[8px] font-black px-1.5 py-0.5 rounded uppercase font-mono animate-pulse">
                                Chưa làm
                              </span>
                            )}
                          </div>
                          <h4 className="text-xs font-black text-slate-800 mt-1.5 leading-snug tracking-tight">
                            {a.title}
                          </h4>
                          <div className="flex items-center gap-1.5 mt-1.5 text-[10px] text-slate-400 font-bold">
                            <span>⏱️ {a.suggestedTime} phút</span>
                            <span>•</span>
                            <span>Hạn chót:</span>
                            <span className={a.deadline ? "text-slate-600 font-extrabold" : "text-slate-400 font-medium"}>
                              {a.deadline ? formatDeadline(a.deadline) : "Không giới hạn"}
                            </span>
                          </div>
                        </div>

                        <div className="shrink-0 flex items-center justify-end">
                          {isCurrentActive ? (
                            <span className="px-2.5 py-1.5 bg-blue-600 text-white rounded-lg text-[9px] font-black uppercase text-center block shadow-3xs">
                              Đang chọn
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                if (!status.open) {
                                  alert("⚠️ Thầy Cô đã lên lịch hẹn giờ cho bài thi này. " + (a.startDate && new Date() < new Date(a.startDate) ? "Đề bài này chưa đến thời gian mở!" : "Bài này đã quá giờ hạn đóng của lớp!"));
                                  return;
                                }
                                onSelectAssignment(a);
                                setStudentTab("prompt");
                              }}
                              className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wide cursor-pointer transition-all border ${
                                !status.open
                                  ? "bg-slate-200 border-slate-300 text-slate-450 cursor-not-allowed"
                                  : isDone
                                  ? "bg-white border-slate-250 hover:bg-slate-50 text-slate-700"
                                  : "bg-blue-600 border-blue-650 text-white hover:bg-blue-700 shadow-3xs"
                              }`}
                            >
                              Làm đề
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          ) : (
            /* Render Active Assignment Details */
            <div id="assignment-preview-container" className="flex-1 overflow-y-auto p-6 md:p-8 flex flex-col bg-white">
              {selectedAssignment ? (
                <>
                  {/* Prompt Title */}
                  <h2 id="selected-title" className="text-base sm:text-lg font-bold text-slate-900 leading-snug mb-4 pb-3 border-b border-slate-100 uppercase tracking-tight">
                    {selectedAssignment.title}
                  </h2>

                  {/* Scrollable Pure Content */}
                  <div id="formatted-prompt-box" className="flex-grow overflow-y-auto text-slate-800 font-sans">
                    {selectedAssignment.image && (
                      <div id="assignment-diagram-display" className="mb-4 rounded-lg border border-slate-200 overflow-hidden bg-slate-50 flex items-center justify-center p-2.5">
                        <img
                          src={selectedAssignment.image}
                          alt="IELTS Prompt Diagram"
                          className="max-h-72 object-contain rounded shadow-xs"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}
                    {renderPromptContent(selectedAssignment.prompt)}
                  </div>
                </>
              ) : (
                <div className="flex-grow flex flex-col items-center justify-center text-center p-6 bg-slate-50/50 rounded-xl border border-dashed border-slate-250">
                  <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">Chưa chọn đề làm bài</h4>
                  <p className="text-[11px] text-slate-400 font-bold max-w-xs mt-1 leading-snug">
                    {isTeacher
                      ? "Thầy Cô chưa kích hoạt hoặc chưa thêm đề bài nào. Hãy chọn mục chọn và bấm 'Tạo đề mới' ở trên!"
                      : "Vui lòng chọn đề làm bài trong danh sách luyện tập bên tab 'Đề đã phát'!"}
                  </p>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
