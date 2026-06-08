import React, { useState, useEffect, useRef } from "react";
import { Assignment } from "../types";
import { User, CheckCircle2, Trash2, Copy, Sparkles, Bold, Italic, Underline, Mic, Square, Play, Pause, RefreshCw, Volume2 } from "lucide-react";

interface WritingWorkspaceProps {
  assignment: Assignment;
  onSubmitEssay: (content: string, wordCount: number) => void;
  draftText: string;
  onChangeDraft: (val: string) => void;
  onStartWriting: () => void;
  disabled?: boolean;
}

export default function WritingWorkspace({
  assignment,
  onSubmitEssay,
  draftText,
  onChangeDraft,
  onStartWriting,
  disabled = false,
}: WritingWorkspaceProps) {
  const [wordCount, setWordCount] = useState(0);

  // Load question answers from draftText as JSON, or fallback if it's plaintext
  const [answers, setAnswers] = useState<Record<string, string>>(() => {
    try {
      if (draftText && draftText.trim().startsWith("{")) {
        return JSON.parse(draftText);
      }
    } catch (e) {}
    return {};
  });

  // Keep answers state in sync with changes in assignment or draftText
  useEffect(() => {
    try {
      if (draftText && draftText.trim().startsWith("{")) {
        setAnswers(JSON.parse(draftText));
      } else {
        setAnswers({});
      }
    } catch (e) {
      setAnswers({});
    }
  }, [assignment.id, draftText]);

  const handleAnswerChange = (questionId: string, value: string) => {
    const updatedAnswers = { ...answers, [questionId]: value };
    setAnswers(updatedAnswers);
    onChangeDraft(JSON.stringify(updatedAnswers));
    onStartWriting();
  };

  const handleGrammarSubmit = () => {
    const totalQuestions = assignment.grammarTasks?.sections.reduce(
      (acc, sec) => acc + sec.questions.length,
      0
    ) || 0;
    
    const answeredCount = assignment.grammarTasks?.sections.reduce(
      (acc, sec) => acc + sec.questions.filter((q) => (answers[q.id] || "").trim() !== "").length,
      0
    ) || 0;

    if (answeredCount === 0) {
      alert("Vui lòng điền câu trả lời của bạn trước khi nộp!");
      return;
    }

    if (answeredCount < totalQuestions) {
      if (!window.confirm(`Bạn mới trả lời ${answeredCount}/${totalQuestions} câu hỏi. Bạn có chắc chắn muốn nộp bài đi không?`)) {
        return;
      }
    }

    // Build a beautiful formatted reading report
    let formattedText = `BÀI LÀM: GRAMMAR & WRITING - ${assignment.title}\n\n`;
    assignment.grammarTasks?.sections.forEach((section) => {
      formattedText += `== ${section.title} ==\n`;
      if (section.subtitle) formattedText += `(${section.subtitle})\n`;
      formattedText += `\n`;
      section.questions.forEach((q) => {
        const studentAnswer = answers[q.id] || "";
        formattedText += `${q.label}\n`;
        formattedText += `==> Trả lời: ${studentAnswer || "(Chưa trả lời)"}\n\n`;
      });
      formattedText += `\n`;
    });

    const allAnswersText = Object.values(answers).join(" ");
    const wc = calculateWordCount(allAnswersText);
    onSubmitEssay(formattedText, wc);
  };
  
  // Re-record attempts state (maximum 2 deletions/re-rec)
  const [reRecordAttemptsLeft, setReRecordAttemptsLeft] = useState<number>(() => {
    const saved = localStorage.getItem(`rerecord_attempts_for_${assignment.id}`);
    return saved !== null ? parseInt(saved, 10) : 2;
  });

  // Track and load of attempts on prompt change
  useEffect(() => {
    const saved = localStorage.getItem(`rerecord_attempts_for_${assignment.id}`);
    setReRecordAttemptsLeft(saved !== null ? parseInt(saved, 10) : 2);
  }, [assignment.id]);

  const handleSubmissionAndReset = (content: string, secs: number) => {
    onSubmitEssay(content, secs);
    // After submission, reset attempt counter back to 2 so they can practice again if desired
    localStorage.setItem(`rerecord_attempts_for_${assignment.id}`, "2");
    setReRecordAttemptsLeft(2);
  };

  // Speaking test audio states
  const [isRecording, setIsRecording] = useState(false);
  const [recPaused, setRecPaused] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState("");
  const [audioBase64, setAudioBase64] = useState("");
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Stop and cleanup recording on assignment selection change
  useEffect(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      try {
        mediaRecorderRef.current.stop();
      } catch (err) {
        console.error("Clean up stop recording error", err);
      }
    }
    if (recordingIntervalRef.current) {
      clearInterval(recordingIntervalRef.current);
    }
    setIsRecording(false);
    setRecPaused(false);
    setRecordingSeconds(0);
    setAudioUrl("");
    setAudioBase64("");
  }, [assignment.id]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      
      let recorder: MediaRecorder;
      try {
        recorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      } catch (e) {
        recorder = new MediaRecorder(stream);
      }

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);

        // Convert blob to base64 for persistent submission content
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === "string") {
            setAudioBase64(reader.result);
          }
        };
        reader.readAsDataURL(audioBlob);

        // Turn off mic tracks
        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start(250);
      setIsRecording(true);
      setRecPaused(false);
      setRecordingSeconds(0);
      setAudioUrl("");
      setAudioBase64("");
      onStartWriting(); // Activate exam timer!

      if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
      recordingIntervalRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);

    } catch (err) {
      console.error("Microphone device error:", err);
      alert("⚠️ Không thể khởi động Microphone! Vui lòng cho phép quyền truy cập micro trong trình duyệt.");
    }
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current && isRecording && !recPaused) {
      mediaRecorderRef.current.pause();
      setRecPaused(true);
      if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
    }
  };

  const resumeRecording = () => {
    if (mediaRecorderRef.current && isRecording && recPaused) {
      mediaRecorderRef.current.resume();
      setRecPaused(false);
      recordingIntervalRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setRecPaused(false);
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
    }
  };

  // Auto-stop recording if time runs up
  useEffect(() => {
    if (disabled && isRecording) {
      stopRecording();
    }
  }, [disabled, isRecording]);

  const resetRecording = () => {
    if (reRecordAttemptsLeft <= 0) {
      alert("⚠️ Bạn đã dùng hết số lần xóa và ghi âm lại tối đa (chỉ được phép tối đa 2 lần làm lại)!");
      return;
    }
    if (window.confirm(`Bạn có chắc chắn muốn xóa bản ghi hiện tại để làm bài nói lại? Bạn còn ${reRecordAttemptsLeft} lần làm lại cho đề bài này.`)) {
      setRecordingSeconds(0);
      setAudioUrl("");
      setAudioBase64("");
      setIsRecording(false);
      setRecPaused(false);
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
      const nextVal = reRecordAttemptsLeft - 1;
      setReRecordAttemptsLeft(nextVal);
      localStorage.setItem(`rerecord_attempts_for_${assignment.id}`, String(nextVal));
    }
  };

  const formatRecordedTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${String(mins).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
  };
  const [charCount, setCharCount] = useState(0);
  const [isCopied, setIsCopied] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"clean" | "saving" | "saved">("saved");
  const [lastSavedTime, setLastSavedTime] = useState("");

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Function to calculate exact word count (safe for EN and VI)
  const calculateWordCount = (text: string): number => {
    if (!text) return 0;
    const cleanText = text.trim();
    if (cleanText === "") return 0;
    return cleanText.split(/\s+/).filter((word) => word.length > 0).length;
  };

  // Triggers word calculations and local-auto saving mock status
  useEffect(() => {
    const wc = calculateWordCount(draftText);
    setWordCount(wc);
    setCharCount(draftText.length);

    setSaveStatus("saving");
    const saveTimer = setTimeout(() => {
      setSaveStatus("saved");
      const now = new Date();
      setLastSavedTime(
        now.toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    }, 500);

    return () => clearTimeout(saveTimer);
  }, [draftText]);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChangeDraft(e.target.value);
    onStartWriting();
  };

  const handleCopyText = () => {
    navigator.clipboard.writeText(draftText);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleClearText = () => {
    if (window.confirm("Bạn có chắc chắn muốn xóa toàn bộ nội dung đã viết để làm lại từ đầu?")) {
      onChangeDraft("");
    }
  };

  const applyFormatTag = (type: "bold" | "italic" | "underline") => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selectedText = text.substring(start, end);

    let replacement = "";
    if (type === "bold") {
      replacement = `**${selectedText || "chữ đậm"}**`;
    } else if (type === "italic") {
      replacement = `*${selectedText || "chữ nghiêng"}*`;
    } else if (type === "underline") {
      replacement = `<u>${selectedText || "gạch dưới"}</u>`;
    }

    const newText = text.substring(0, start) + replacement + text.substring(end);
    onChangeDraft(newText);

    // Set focus back and select the inserted text wrapping tags
    setTimeout(() => {
      textarea.focus();
      const tagLen = type === "bold" ? 2 : type === "italic" ? 1 : 3;
      textarea.setSelectionRange(
        start + tagLen,
        start + tagLen + (selectedText ? selectedText.length : (type === "bold" ? 7 : type === "italic" ? 11 : 9))
      );
    }, 50);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (draftText.trim().length === 0) {
      alert("Vui lòng nhập bài viết của bạn trước khi nộp!");
      return;
    }
    onSubmitEssay(draftText, wordCount);
  };

  // Evaluate word count completion percentage
  const targetCompletedRatio = assignment.minWords > 0 
    ? Math.min((wordCount / assignment.minWords) * 100, 100) 
    : 100;

  // Visual text color helper for word requirements status
  let wordCountTheme = {
    color: "text-rose-600",
    bg: "bg-rose-50",
    border: "border-rose-100",
    progress: "bg-rose-500",
    statusText: `Cần tối thiểu ${assignment.minWords} từ`,
  };

  if (wordCount >= assignment.minWords) {
    wordCountTheme = {
      color: "text-blue-700",
      bg: "bg-blue-50",
      border: "border-blue-100",
      progress: "bg-blue-600",
      statusText: "Đã đạt yêu cầu tối thiểu!",
    };
  } else if (wordCount >= assignment.minWords * 0.6) {
    wordCountTheme = {
      color: "text-amber-700",
      bg: "bg-amber-50",
      border: "border-amber-100",
      progress: "bg-amber-500",
      statusText: `Đã viết ${(targetCompletedRatio).toFixed(0)}%`,
    };
  }

  if (assignment.category === "Grammar & Writing") {
    const totalQuestions = assignment.grammarTasks?.sections.reduce(
      (acc, sec) => acc + sec.questions.length,
      0
    ) || 0;

    const answeredQuestionsCount = assignment.grammarTasks?.sections.reduce(
      (acc, sec) => acc + sec.questions.filter((q) => (answers[q.id] || "").trim() !== "").length,
      0
    ) || 0;

    const completionRate = totalQuestions > 0 ? (answeredQuestionsCount / totalQuestions) * 100 : 0;

    return (
      <div id="grammar-workspace" className="bg-white rounded-xl border border-slate-200 h-full flex flex-col overflow-hidden shadow-xs">
        {/* Header strip */}
        <div className="bg-slate-50 border-b border-slate-200 px-5 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 shrink-0 animate-fade-in">
          <div>
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5 font-sans">
              <span>✍️ Phiếu bài tập: {assignment.title}</span>
            </h3>
            <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5 font-mono">
              ⏱️ Thời gian nên làm: {assignment.suggestedTime} phút | Yêu cầu viết: {assignment.minWords}-{assignment.maxWords} từ
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] bg-indigo-50 text-indigo-700 font-extrabold px-2.5 py-1 rounded-full border border-indigo-150 uppercase tracking-wider font-mono">
              Tiến trình: {answeredQuestionsCount}/{totalQuestions} câu ({completionRate.toFixed(0)}%)
            </span>
            <button
              onClick={() => {
                if (window.confirm("Bạn có chắc chắn muốn xóa tất cả câu trả lời để làm lại?")) {
                  setAnswers({});
                  onChangeDraft("");
                }
              }}
              disabled={disabled}
              className="text-rose-600 hover:text-rose-800 disabled:opacity-40 text-[10px] font-bold flex items-center gap-1 transition-all"
              title="Làm lại từ đầu"
            >
              <Trash2 className="w-3" /> Làm lại
            </button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-slate-100 h-1.5 shrink-0">
          <div 
            className="bg-indigo-600 h-full transition-all duration-300"
            style={{ width: `${completionRate}%` }}
          />
        </div>

        {/* Worksheet Scroll area */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 md:p-8 space-y-6 scroll-smooth bg-slate-50/50">
          {/* Main assignments details prompt paragraph */}
          <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-4 text-xs font-medium text-slate-700 leading-relaxed max-w-4xl mx-auto shadow-3xs">
            <h4 className="text-[11px] font-black text-amber-800 uppercase tracking-wider mb-1">Hướng dẫn làm bài:</h4>
            <span>Học sinh điền trực tiếp nội dung trả lời cho từng câu hỏi vào ô trống bên dưới mỗi câu. Hệ thống sẽ tự động lưu bài viết của bạn. Hãy đảm bảo trả lời đầy đủ trước khi click nút nộp bài. Phần thi có thời gian quy định {assignment.suggestedTime} phút. Đoạn văn yêu cầu tối thiểu {assignment.minWords}-{assignment.maxWords} từ.</span>
          </div>

          <div className="max-w-4xl mx-auto space-y-6">
            {assignment.grammarTasks?.sections.map((section, idx) => (
              <div key={idx} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
                {/* Section Title */}
                <div className="bg-slate-50 border-b border-slate-150 px-4 py-3">
                  <h4 className="text-xs sm:text-sm font-black text-slate-800 uppercase tracking-wider">
                    {section.title}
                  </h4>
                  {section.subtitle && (
                    <p className="text-[11px] text-slate-500 font-bold italic mt-0.5">
                      {section.subtitle}
                    </p>
                  )}
                </div>

                {/* Exclusive 2-Column Matching Table helper for Assignment 4, Bài 1 */}
                {assignment.id === "phase1-grammar-writing-assignment4" && idx === 0 && (
                  <div className="mx-4 mt-4 bg-indigo-50/40 p-4 rounded-xl border border-indigo-150/70 grid grid-cols-1 md:grid-cols-2 gap-5 text-xs sm:text-[13px] font-semibold text-slate-850">
                    {/* Left Column values */}
                    <div className="space-y-2 md:border-r border-slate-200 md:pr-4">
                      <h5 className="text-[10px] font-black text-indigo-800 uppercase tracking-widest mb-1.5 flex items-center gap-1 bg-indigo-100/50 px-2.5 py-1 rounded w-fit">
                        <span>⬅ Vế Độc Lập / Điều Kiện (Cột Trái)</span>
                      </h5>
                      <ul className="space-y-1.5 font-sans leading-relaxed text-slate-700">
                        <li className="bg-white p-2 rounded-lg border border-slate-150/70 shadow-3xs flex items-start gap-1.5"><span className="text-slate-400 font-bold select-none shrink-0">1.</span> <span>If poor families face severe financial difficulties,</span></li>
                        <li className="bg-white p-2 rounded-lg border border-slate-150/70 shadow-3xs flex items-start gap-1.5"><span className="text-slate-400 font-bold select-none shrink-0">2.</span> <span>If the government provides free or low-cost education,</span></li>
                        <li className="bg-white p-2 rounded-lg border border-slate-150/70 shadow-3xs flex items-start gap-1.5"><span className="text-slate-400 font-bold select-none shrink-0">3.</span> <span>If we don't introduce fair economic policies soon,</span></li>
                        <li className="bg-white p-2 rounded-lg border border-slate-150/70 shadow-3xs flex items-start gap-1.5"><span className="text-slate-400 font-bold select-none shrink-0">4.</span> <span>If local authorities invest heavily in infrastructure,</span></li>
                        <li className="bg-white p-2 rounded-lg border border-slate-150/70 shadow-3xs flex items-start gap-1.5"><span className="text-slate-400 font-bold select-none shrink-0">5.</span> <span>If we successfully raise public awareness about equality,</span></li>
                      </ul>
                    </div>
                    
                    {/* Right Column values */}
                    <div className="space-y-2 md:pl-2">
                      <h5 className="text-[10px] font-black text-emerald-800 uppercase tracking-widest mb-1.5 flex items-center gap-1 bg-emerald-100/50 px-2.5 py-1 rounded w-fit">
                        <span>➡ Vế Kết Quả (Cột Phải)</span>
                      </h5>
                      <ul className="space-y-1.5 font-sans leading-relaxed text-slate-700">
                        <li className="bg-white p-2 rounded-lg border border-slate-150/70 shadow-3xs flex items-start gap-1.5"><span className="text-emerald-600 font-black select-none shrink-0">A.</span> <span>the growing gap between rich and poor will widen.</span></li>
                        <li className="bg-white p-2 rounded-lg border border-slate-150/70 shadow-3xs flex items-start gap-1.5"><span className="text-emerald-600 font-black select-none shrink-0">B.</span> <span>they always struggle to find stable jobs in the city.</span></li>
                        <li className="bg-white p-2 rounded-lg border border-slate-150/70 shadow-3xs flex items-start gap-1.5"><span className="text-emerald-600 font-black select-none shrink-0">C.</span> <span>more children in rural areas will have better careers.</span></li>
                        <li className="bg-white p-2 rounded-lg border border-slate-150/70 shadow-3xs flex items-start gap-1.5"><span className="text-emerald-600 font-black select-none shrink-0">D.</span> <span>social discrimination against minorities will decrease.</span></li>
                        <li className="bg-white p-2 rounded-lg border border-slate-150/70 shadow-3xs flex items-start gap-1.5"><span className="text-emerald-600 font-black select-none shrink-0">E.</span> <span>poor living conditions in urban areas always improve.</span></li>
                      </ul>
                    </div>
                  </div>
                )}

                {/* Questions */}
                <div className="p-4 sm:p-5 space-y-5">
                  {section.questions.map((q) => (
                    <div key={q.id} className="space-y-2">
                      <div className="flex items-start gap-2">
                        <span className="text-slate-400 select-none mt-0.5 text-xs">📝</span>
                        <p className="text-xs sm:text-sm font-bold text-slate-800 leading-relaxed whitespace-pre-wrap select-text font-sans">
                          {q.label}
                        </p>
                      </div>

                      {q.type === "textarea" ? (
                        <div className="pl-6">
                          <textarea
                            disabled={disabled}
                            value={answers[q.id] || ""}
                            onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                            placeholder={q.placeholder || "Bắt đầu viết đoạn văn của bạn ở đây..."}
                            className="w-full text-slate-800 text-sm border border-slate-200/80 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 h-36 leading-relaxed bg-white font-serif shadow-3xs resize-none"
                          />
                        </div>
                      ) : (
                        <div className="pl-6">
                          <input
                            type="text"
                            disabled={disabled}
                            value={answers[q.id] || ""}
                            onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                            placeholder={q.placeholder || "Điền câu trả lời của bạn vào đây..."}
                            className="w-full bg-white border border-slate-200 text-slate-800 rounded-lg px-3 py-2 text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 border-l-4 border-l-indigo-500 shadow-3xs"
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer sticky bar */}
        <div className="bg-white border-t border-slate-200 px-5 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3.5 shrink-0 shadow-md">
          <div className="flex items-center gap-3 text-[11px] font-bold text-slate-500">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              Đã làm: <strong className="text-slate-800 font-extrabold">{answeredQuestionsCount}</strong> / {totalQuestions} câu
            </span>
            <span className="text-slate-300">|</span>
            <span className="flex items-center gap-1">
              <span className={`w-2 h-2 rounded-full ${saveStatus === "saving" ? "bg-amber-400 animate-ping" : "bg-green-500"}`}></span>
              Tự động lưu: {lastSavedTime ? `lúc ${lastSavedTime}` : "đầu kì"}
            </span>
          </div>

          <button
            onClick={handleGrammarSubmit}
            disabled={disabled}
            className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white font-bold text-xs px-5 py-2.5 rounded transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Nộp bài thi trực tiếp
          </button>
        </div>
      </div>
    );
  }

  if (assignment.category === "IELTS Speaking") {
    return (
      <div id="speaking-workspace" className="bg-slate-900 rounded-lg border border-slate-950 h-full flex flex-col overflow-hidden text-slate-100">
        <style>{`
          @keyframes wave-height {
            0%, 100% { transform: scaleY(0.3); }
            50% { transform: scaleY(1.1); }
          }
          .animate-wave {
            animation: wave-height 0.8s ease-in-out infinite;
            transform-origin: bottom;
          }
        `}</style>
        {/* Header toolbar */}
        <div id="speaking-header-bar" className="h-10 bg-slate-950 border-b border-slate-800 flex items-center justify-between px-4 shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
            <span className="text-[10px] text-slate-300 font-extrabold uppercase tracking-widest font-mono">IELTS SPEAKING TEST CONSOLE</span>
          </div>
          {isRecording && (
            <div className="flex items-center gap-1.5 text-[10px] text-red-400 font-bold bg-red-500/10 px-2 py-0.5 rounded border border-red-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping"></span>
              <span>LIVE RECORDING</span>
            </div>
          )}
          {recPaused && (
            <div className="flex items-center gap-1.5 text-[10px] text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
              <span>RECORDING PAUSED</span>
            </div>
          )}
        </div>

        {/* Recording Main Panel */}
        <div className="flex-1 flex flex-col items-center justify-center p-6 bg-slate-900 relative">
          
          {/* Pulsing Circle Micro Indicator */}
          <div className="relative flex items-center justify-center mb-6">
            {isRecording && !recPaused && (
              <>
                <div className="absolute w-36 h-36 rounded-full bg-blue-500/10 animate-ping duration-1000"></div>
                <div className="absolute w-28 h-28 rounded-full bg-blue-500/20 animate-pulse"></div>
              </>
            )}
            {recPaused && (
              <div className="absolute w-28 h-28 rounded-full bg-amber-500/20 animate-pulse"></div>
            )}
            
            <div className={`w-20 h-20 rounded-full flex items-center justify-center border-2 shadow-inner transition-all duration-300 ${
              isRecording && !recPaused 
                ? "bg-red-600 border-red-400 text-white scale-110" 
                : recPaused 
                ? "bg-amber-600 border-amber-400 text-white" 
                : "bg-slate-800 border-slate-700 text-slate-400"
            }`}>
              <Mic className={`w-8 h-8 ${isRecording && !recPaused ? "animate-bounce" : ""}`} />
            </div>
          </div>

          {/* Time Counter display */}
          <div className="text-3xl font-extrabold font-mono tracking-wider mb-2 text-slate-100 selection:bg-transparent">
            {formatRecordedTime(recordingSeconds)}
          </div>
          <div className="text-xs text-slate-400 font-semibold mb-6 uppercase tracking-wide text-center max-w-xs selection:bg-transparent leading-relaxed text-balance">
            {isRecording && !recPaused 
              ? "Đang thu âm bài thi Speaking..." 
              : recPaused 
              ? "Tạm dừng thu âm..." 
              : audioUrl 
              ? "Nhấp nút Nộp bài thi nói trực tiếp ở góc dưới để hoàn thành" 
              : "Sẵn sàng làm bài thi IELTS Speaking"}
          </div>

          {/* Animated visual audio equalizer wave when recording */}
          {isRecording && !recPaused && (
            <div className="flex items-end justify-center gap-1 h-8 mb-6 w-full max-w-xs">
              {[0.4, 0.9, 0.3, 0.7, 0.5, 0.8, 0.6, 0.4, 0.8, 0.5, 0.9, 0.3, 0.7].map((height, i) => (
                <div
                  key={i}
                  className="w-1.5 bg-blue-500 rounded-full animate-wave"
                  style={{
                    height: `${height * 100}%`,
                    animationDelay: `${i * 0.08}s`,
                    animationDuration: "0.6s"
                  }}
                />
              ))}
            </div>
          )}

          {/* Locked timer alert */}
          {disabled && (
            <div className="mb-4 px-4 py-2 bg-rose-950/40 border border-rose-800 rounded-lg text-rose-300 text-xs font-semibold leading-relaxed text-center max-w-sm">
              🔒 Hết giờ thi! Hãy bấm nút Nộp bài nói trực tiếp bên dưới.
            </div>
          )}

          {/* Recording actions controls */}
          <div className="flex items-center justify-center gap-4">
            {!isRecording && !audioUrl && !disabled && (
              <button
                type="button"
                onClick={startRecording}
                className="bg-blue-600 hover:bg-blue-500 hover:scale-105 active:scale-95 text-white font-semibold text-xs px-6 py-2.5 rounded-full flex items-center gap-2 transition-all cursor-pointer shadow-md outline-none"
              >
                <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></div> Bắt đầu ghi âm bài nói
              </button>
            )}

            {isRecording && (
              <>
                {recPaused ? (
                  <button
                    type="button"
                    onClick={resumeRecording}
                    className="bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer"
                    title="Tiếp tục ghi âm"
                  >
                    <Play className="w-4 h-4 ml-0.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={pauseRecording}
                    className="bg-slate-700 hover:bg-slate-650 text-white font-bold text-xs w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer"
                    title="Tạm dừng ghi âm"
                  >
                    <Pause className="w-4 h-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={stopRecording}
                  className="bg-rose-600 hover:bg-rose-500 hover:scale-105 active:scale-95 text-white font-bold text-xs px-5 py-2 rounded-full flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
                >
                  <Square className="w-3 h-3 fill-white stroke-none" /> Dừng ghi âm
                </button>
              </>
            )}
          </div>

          {/* Review Recorded Audio Playback Layer */}
          {audioUrl && (
            <div id="record-review" className="w-full max-w-sm mt-5 p-3.5 bg-slate-950 rounded-lg border border-slate-800 flex flex-col gap-2 shadow-xl">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
                <Volume2 className="w-4 h-4 text-emerald-400" />
                <span>Nghe lại câu trả bài của bạn:</span>
              </div>
              <audio src={audioUrl} controls className="w-full h-8 outline-none filter invert contrast-200" />
              {!disabled && (
                <div className="flex flex-col gap-1.5 mt-1.5 pt-2 border-t border-slate-800/60">
                  <div className="flex items-center justify-between col-span-2 w-full">
                    <button
                      type="button"
                      onClick={resetRecording}
                      disabled={reRecordAttemptsLeft <= 0}
                      className={`text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                        reRecordAttemptsLeft > 0 
                          ? "text-rose-400 hover:text-rose-350" 
                          : "text-slate-500 cursor-not-allowed opacity-50"
                      }`}
                    >
                      <RefreshCw className="w-2.5 h-2.5 animate-spin-slow" /> Xóa bản ghi & Ghi âm lại từ đầu
                    </button>
                    <span className="text-[10px] text-slate-400 font-medium">
                      Lượt làm lại còn: <strong className={reRecordAttemptsLeft > 0 ? "text-amber-400 font-black" : "text-rose-500 font-extrabold"}>{reRecordAttemptsLeft}/2</strong>
                    </span>
                  </div>
                  {reRecordAttemptsLeft === 0 && (
                    <p className="text-[9.5px] text-rose-400 font-medium leading-tight">
                      ⚠️ Bạn đã sử dụng hết tối đa 2 lần xóa và thu âm lại của đề bài này.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

        </div>

        {/* Submitting Footer Panel */}
        <div id="speaking-footer" className="p-3.5 bg-slate-950 border-t border-slate-800 flex items-center justify-between shrink-0">
          <div className="text-[11px] font-bold text-slate-400 font-mono">
            Thời lượng: <span className="text-sm font-black text-blue-400">{formatRecordedTime(recordingSeconds)}</span>
          </div>
          <button
            onClick={() => handleSubmissionAndReset(audioBase64, recordingSeconds)}
            disabled={!audioBase64}
            className="disabled:opacity-40 disabled:cursor-not-allowed bg-blue-600 hover:bg-blue-500 disabled:hover:bg-blue-600 text-white font-bold text-xs px-5 py-2.5 rounded-md transition-all flex items-center gap-1.5 cursor-pointer shadow"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Nộp bài nói trực tiếp
          </button>
        </div>
      </div>
    );
  }

  return (
    <div id="writing-workspace" className="bg-slate-50 rounded-lg border border-slate-200 h-full flex flex-col overflow-hidden">
      {/* Code Textarea Editor Canvas */}
      <div id="editor-body" className="flex-1 flex flex-col bg-slate-50 p-3 min-h-0">
        {/* Editor Utility Actions Toolbar - Matches High Density editor header */}
        <div id="editor-utility-bar" className="h-9 bg-white border-x border-t border-slate-200 rounded-t flex items-center justify-between px-3 shrink-0">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => applyFormatTag("bold")}
              disabled={disabled}
              type="button"
              className="p-1 hover:bg-slate-100 rounded text-xs font-bold text-slate-700 w-6 h-6 flex items-center justify-center transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
              title="Định dạng Đậm (**)"
            >
              <Bold className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
            <button
              onClick={() => applyFormatTag("italic")}
              disabled={disabled}
              type="button"
              className="p-1 hover:bg-slate-100 rounded text-xs italic text-slate-700 w-6 h-6 flex items-center justify-center transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
              title="Định dạng Nghiêng (*)"
            >
              <Italic className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => applyFormatTag("underline")}
              disabled={disabled}
              type="button"
              className="p-1 hover:bg-slate-100 rounded text-xs underline text-slate-700 w-6 h-6 flex items-center justify-center transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
              title="Định dạng Gạch chân (<u>)"
            >
              <Underline className="w-3.5 h-3.5" />
            </button>
            <div className="w-px h-3.5 bg-slate-200 mx-1"></div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Khu vực soạn thảo bài thi</span>
          </div>

          <div id="control-tools" className="flex items-center gap-1">
            <button
              type="button"
              id="btn-copy-essay"
              onClick={handleCopyText}
              disabled={!draftText}
              className="px-2 py-0.5 rounded text-[10px] font-bold text-slate-500 hover:bg-slate-100 disabled:opacity-40 flex items-center gap-1 transition-all"
              title="Sao chép toàn bộ bài viết"
            >
              <Copy className="w-3 h-3" />
              {isCopied ? "Đã copy" : "Sao chép"}
            </button>
            <button
              type="button"
              id="btn-clear-essay"
              onClick={handleClearText}
              disabled={disabled || !draftText}
              className="px-2 py-0.5 rounded text-[10px] font-bold text-rose-600 hover:bg-rose-50 disabled:opacity-40 flex items-center gap-1 transition-all"
              title="Khởi động lại bài làm"
            >
              <Trash2 className="w-3 h-3" />
              Làm lại
            </button>
          </div>
        </div>

        {disabled && (
          <div id="timeout-lock-warning" className="p-3 bg-rose-50 border-x border-b border-rose-200 text-rose-700 text-xs font-bold leading-relaxed flex items-center gap-2 animate-pulse shrink-0">
            <span>🔒</span>
            <span><strong>HẾT GIỜ LÀM BÀI!</strong> Khu vực soạn thảo đã khóa. Bạn vui lòng bấm nút "Nộp bài thi trực tiếp" để hoàn tất gửi nộp bài làm của mình.</span>
          </div>
        )}

        {/* Text Area Input with elegant serif styling from theme */}
        <textarea
          ref={textareaRef}
          id="student-writing-textarea"
          value={draftText}
          onChange={handleTextChange}
          onFocus={onStartWriting}
          onClick={onStartWriting}
          disabled={disabled}
          placeholder={disabled ? "Hết giờ làm bài thi tự luận!" : "Bắt đầu viết bài của bạn tại đây... Thầy cô có thể đọc, quản lý và tải bài viết sau khi bạn nộp."}
          className="flex-1 w-full p-5 text-slate-800 text-[15px] sm:text-base border-x border-b border-slate-200 rounded-b bg-white focus:outline-none focus:ring-0 resize-none leading-relaxed font-serif placeholder:text-slate-400 placeholder:italic select-text disabled:bg-slate-100/70 disabled:text-slate-500 disabled:cursor-not-allowed"
        />
      </div>

      {/* Editor word-count footer panel */}
      <div id="editor-footer" className="p-3 bg-white border-t border-slate-200 flex flex-col gap-2 shrink-0">
        {/* Progress Bar towards minimum limits */}
        <div id="word-progress-container" className="space-y-1">
          <div id="word-progress-meta" className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wide">
            <span id="label-target-wc" className="text-slate-400">
              Yêu cầu bài viết: <strong className="text-slate-700 font-extrabold">{assignment.minWords} từ</strong>
            </span>
            <span id="progress-val-text" className={`px-2 py-0.5 rounded text-[9px] font-bold ${wordCountTheme.bg} ${wordCountTheme.color} border border-slate-200/40`}>
              {wordCountTheme.statusText}
            </span>
          </div>

          <div id="parent-bar" className="w-full bg-slate-100 h-1 rounded overflow-hidden">
            <div
              id="child-progress"
              className={`h-full transition-all duration-300 ${wordCountTheme.progress}`}
              style={{ width: `${targetCompletedRatio}%` }}
            />
          </div>
        </div>

        {/* Overall Submitting layout with statistics - High Density styling */}
        <div id="submission-footer-bar" className="flex flex-col sm:flex-row gap-2 justify-between items-stretch sm:items-center">
          <div id="stats-numbers" className="flex items-center gap-3 text-[11px] font-bold text-slate-500">
            <div id="stat-words" className="bg-slate-50 px-2.5 py-1 rounded border border-slate-200">
              Số chữ: <span id="stat-word-count-num" className="text-sm font-bold text-blue-600 font-mono">{wordCount}</span> / <span className="text-[10px] text-slate-400">{assignment.maxWords}</span>
            </div>
            
            <div className="flex items-center gap-1 text-[10px] text-slate-400">
              <span className={`w-1.5 h-1.5 rounded-full ${saveStatus === "saving" ? "bg-amber-400 animate-ping" : "bg-green-500"}`}></span>
              <span>Đã lưu {lastSavedTime ? `(${lastSavedTime})` : "đầu kì"}</span>
            </div>
          </div>

          <button
            onClick={handleSubmit}
            id="btn-final-submit"
            className="bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-bold text-xs px-4 py-1.5 rounded transition-all flex items-center justify-center gap-1 shrink-0 cursor-pointer shadow-xs"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Nộp bài thi trực tiếp
          </button>
        </div>
      </div>
    </div>
  );
}
