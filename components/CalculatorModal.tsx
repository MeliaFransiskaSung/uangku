"use client";

import { useState } from "react";
import { Delete, X } from "lucide-react";

interface CalculatorModalProps {
  open: boolean;
  onClose: () => void;
}

const KEYS = [
  ["C", "÷", "×", "⌫"],
  ["7", "8", "9", "-"],
  ["4", "5", "6", "+"],
  ["1", "2", "3", "="],
  ["0", "000", "."],
];

export default function CalculatorModal({ open, onClose }: CalculatorModalProps) {
  const [expression, setExpression] = useState("0");

  if (!open) return null;

  const evaluateExpression = (expr: string): string => {
    try {
      const sanitized = expr.replace(/×/g, "*").replace(/÷/g, "/");
      if (!/^[0-9+\-*/.\s]+$/.test(sanitized)) return "Error";
      const result = Function(`"use strict"; return (${sanitized})`)();
      if (typeof result !== "number" || !Number.isFinite(result)) {
        return "Error";
      }
      return String(Math.round(result * 100) / 100);
    } catch {
      return "Error";
    }
  };

  const handlePress = (key: string) => {
    if (key === "C") {
      setExpression("0");
      return;
    }
    if (key === "⌫") {
      setExpression((prev) => (prev.length <= 1 ? "0" : prev.slice(0, -1)));
      return;
    }
    if (key === "=") {
      setExpression((prev) => evaluateExpression(prev));
      return;
    }

    setExpression((prev) => {
      if (prev === "Error") return key;
      if (prev === "0" && /[0-9]/.test(key)) {
        return key === "000" ? "0" : key;
      }
      return prev + key;
    });
  };

  const formattedDisplay = (() => {
    if (/^[0-9]+$/.test(expression)) {
      return "Rp " + Number(expression).toLocaleString("id-ID");
    }
    return expression;
  })();

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-4">
      <div className="w-full max-w-[390px] bg-white rounded-3xl p-5 shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-base font-bold text-gray-900">
              Kalkulator Cepat
            </h3>
            <p className="text-xs text-gray-500">
              Hitung patungan atau estimasi jajanmu
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup kalkulator"
            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-[#F8F9FA] rounded-2xl p-4 mb-4 text-right border border-gray-100">
          <div className="text-xs text-gray-400 truncate min-h-4">
            {expression}
          </div>
          <div className="text-2xl font-extrabold text-gray-900 mt-1 truncate">
            {formattedDisplay}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2.5">
          {KEYS.flat().map((key) => {
            const isOp = ["÷", "×", "-", "+"].includes(key);
            const isEq = key === "=";
            const isClear = key === "C";

            return (
              <button
                key={key}
                type="button"
                onClick={() => handlePress(key)}
                className={`h-12 rounded-2xl font-bold text-base flex items-center justify-center transition-all active:scale-95 ${
                  isEq
                    ? "bg-[#22C55E] text-white hover:bg-[#16A34A] shadow-sm"
                    : isClear
                    ? "bg-[#FECACA] text-[#EF4444] hover:bg-[#FCA5A5]"
                    : isOp
                    ? "bg-[#DCFCE7] text-green-700 hover:bg-[#A7F3D0]"
                    : "bg-[#F8F9FA] text-gray-800 hover:bg-gray-200"
                }`}
              >
                {key === "⌫" ? <Delete className="w-5 h-5" /> : key}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
