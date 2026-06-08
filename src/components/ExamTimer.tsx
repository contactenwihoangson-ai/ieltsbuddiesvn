import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw, Timer, Plus, Minus, Bell } from "lucide-react";

interface ExamTimerProps {
  initialMinutes: number;
  isActive: boolean;
  setIsActive: (active: boolean) => void;
  isTeacher: boolean;
  onTimeOut?: (ended: boolean) => void;
}

export default function ExamTimer({ initialMinutes, isActive, setIsActive, isTeacher, onTimeOut }: ExamTimerProps) {
  const [timeLeft, setTimeLeft] = useState(initialMinutes * 60);
  const [hasWarned, setHasWarned] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Notify parent on timeout state change
  useEffect(() => {
    if (onTimeOut) {
      onTimeOut(timeLeft === 0);
    }
  }, [timeLeft, onTimeOut]);

  // Sync with selected assignment's recommended time
  useEffect(() => {
    setTimeLeft(initialMinutes * 60);
    setIsActive(false);
    setHasWarned(false);
  }, [initialMinutes, setIsActive]);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsActive(false);
            if (timerRef.current) clearInterval(timerRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, timeLeft, setIsActive]);

  // Alert when time is running low (under 1 minute)
  useEffect(() => {
    if (timeLeft > 0 && timeLeft <= 60 && !hasWarned && isActive) {
      setHasWarned(true);
    }
  }, [timeLeft, hasWarned, isActive]);

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(initialMinutes * 60);
    setHasWarned(false);
  };

  const adjustTime = (minutes: number) => {
    setTimeLeft((prev) => Math.max(0, prev + minutes * 60));
  };

  // Format seconds to text hh:mm:ss
  const formatTime = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    const pad = (num: number) => String(num).padStart(2, "0");

    if (hrs > 0) {
      return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
    }
    return `${pad(mins)}:${pad(secs)}`;
  };

  const isTimeEnded = timeLeft === 0;
  const isTimeCritical = timeLeft > 0 && timeLeft <= 120; // 2 minutes

  return (
    <div
      id="exam-timer-widget"
      className={`border rounded flex items-center justify-between p-2.5 transition-all text-xs font-medium shrink-0 h-full ${
        isTimeEnded
          ? "bg-rose-500 text-white border-rose-600 animate-pulse animate-duration-1000"
          : isTimeCritical
          ? "bg-amber-100 text-amber-800 border-amber-300 animate-pulse"
          : "bg-blue-50 text-blue-900 border-blue-200"
      }`}
    >
      <div className="flex items-center gap-2">
        <div
          className={`p-1 rounded-full ${
            isTimeEnded
              ? "bg-rose-600 text-white animate-spin"
              : isTimeCritical
              ? "bg-amber-200 text-amber-900"
              : "bg-blue-100 text-blue-700"
          }`}
        >
          <Timer className="w-3.5 h-3.5" />
        </div>
        <div className="flex flex-col">
          <span className="text-[9px] font-bold uppercase tracking-wider opacity-70 leading-none">
            {isTimeEnded ? "Hết giờ làm bài" : isActive ? "Đang tính giờ thi" : "Đồng hồ tạm dừng"}
          </span>
          <span
            id="countdown-clock"
            className="text-md font-extrabold font-mono leading-tight tracking-wider mt-0.5"
          >
            {formatTime(timeLeft)}
          </span>
        </div>
      </div>

      {isTeacher ? (
        <div className="flex items-center gap-1.5 ml-2.5">
          {/* Adjust time buttons */}
          <div className="flex flex-col gap-0.5">
            <button
              type="button"
              onClick={() => adjustTime(5)}
              className="p-0.5 hover:bg-slate-200/50 rounded text-[9px] font-bold text-slate-800 flex items-center justify-center transition-colors border border-slate-200 bg-white"
              title="Thêm 5 phút"
            >
              <Plus className="w-2.5 h-2.5" />
            </button>
            <button
              type="button"
              onClick={() => adjustTime(-5)}
              className="p-0.5 hover:bg-slate-200/50 rounded text-[9px] font-bold text-slate-800 flex items-center justify-center transition-colors border border-slate-200 bg-white"
              title="Bớt 5 phút"
            >
              <Minus className="w-2.5 h-2.5" />
            </button>
          </div>

          {/* Start/Pause controls */}
          <button
            type="button"
            onClick={toggleTimer}
            className={`h-7 px-2.5 rounded font-bold text-xs flex items-center gap-1 transition-colors border cursor-pointer ${
              isTimeEnded
                ? "bg-rose-600 border-rose-700 hover:bg-rose-700 text-white"
                : isActive
                ? "bg-amber-500 border-amber-600 hover:bg-amber-600 text-white"
                : "bg-blue-600 border-blue-700 hover:bg-blue-700 text-white"
            }`}
            title={isActive ? "Tạm dừng" : "Bắt đầu tính giờ"}
          >
            {isActive ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>{isActive ? "Dừng" : "Bắt đầu"}</span>
          </button>

          {/* Reset timer */}
          <button
            type="button"
            onClick={resetTimer}
            className="p-1 px-1.5 h-7 border border-slate-200 bg-white rounded text-slate-600 hover:bg-slate-50 transition-colors flex items-center justify-center cursor-pointer"
            title="Đặt lại từ đầu"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-1 px-2.5 py-1 bg-black/5 text-slate-600 rounded text-[10px] uppercase font-bold select-none h-7">
          <span>Tự động</span>
        </div>
      )}
    </div>
  );
}
