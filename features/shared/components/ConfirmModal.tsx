"use client";
import React, { useEffect } from "react";

export type ConfirmModalVariant = "confirm" | "info" | "success" | "error";

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm?: () => void | Promise<void>;
  title?: string;
  message: string;
  subMessage?: string;
  confirmText?: string;
  cancelText?: string;
  isLoading?: boolean;
  variant?: ConfirmModalVariant;
}

const variantConfig: Record<
  ConfirmModalVariant,
  {
    iconBg: string;
    iconStroke: string;
    icon: React.ReactNode;
    confirmBg: string;
    showCancel: boolean;
  }
> = {
  confirm: {
    iconBg: "bg-blue-50",
    iconStroke: "#2563eb",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        height="20"
        width="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    ),
    confirmBg:
      "px-4 py-2 text-[13px] font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-lg transition-all duration-200 disabled:bg-gray-300 shadow-sm shadow-blue-500/10 flex items-center justify-center gap-1.5",
    showCancel: true,
  },
  info: {
    iconBg: "bg-blue-50",
    iconStroke: "#2563eb",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        height="20"
        width="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="16" x2="12" y2="12" />
        <line x1="12" y1="8" x2="12.01" y2="8" />
      </svg>
    ),
    confirmBg:
      "px-4 py-2 text-[13px] font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-lg transition-all duration-200 disabled:bg-gray-300 shadow-sm shadow-blue-500/10 flex items-center justify-center gap-1.5",
    showCancel: false,
  },
  success: {
    iconBg: "bg-green-100",
    iconStroke: "#22c55e",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        height="24"
        width="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    ),
    confirmBg:
      "w-full px-4 py-2.5 text-sm font-medium text-white bg-primary1 hover:bg-primary2 rounded-lg transition-colors",
    showCancel: false,
  },
  error: {
    iconBg: "bg-red-100",
    iconStroke: "#ef4444",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        height="24"
        width="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <line x1="15" y1="9" x2="9" y2="15" />
        <line x1="9" y1="9" x2="15" y2="15" />
      </svg>
    ),
    confirmBg:
      "w-full px-4 py-2.5 text-sm font-medium text-white bg-red-500 hover:bg-red-600 rounded-lg transition-colors",
    showCancel: false,
  },
};

const defaultTitles: Record<ConfirmModalVariant, string> = {
  confirm: "Konfirmasi",
  info: "Informasi",
  success: "Berhasil",
  error: "Gagal",
};

const defaultConfirmTexts: Record<ConfirmModalVariant, string> = {
  confirm: "Ya, Konfirmasi",
  info: "OK",
  success: "OK",
  error: "OK",
};

const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  subMessage,
  confirmText,
  cancelText = "Batal",
  isLoading = false,
  variant = "confirm",
}) => {
  const config = variantConfig[variant];

  // Close the modal when the Escape key is pressed
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleModalClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  const handleConfirm = async () => {
    if (onConfirm) {
      await onConfirm();
    } else {
      // For info/success/error without onConfirm, just close
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/40 flex items-center justify-center p-4 transition-all duration-300"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-[380px] rounded-xl shadow-2xl z-[110] relative overflow-hidden transform transition-all duration-300 p-6 flex flex-col items-center"
        onClick={handleModalClick}
      >
        {/* Icon */}
        <div
          className={`flex items-center justify-center w-11 h-11 mb-3.5 ${config.iconBg} rounded-full`}
          style={{ color: config.iconStroke }}
        >
          {config.icon}
        </div>

        {/* Title */}
        <h3 className="text-base font-bold text-center text-gray-900 mb-2">
          {title ?? defaultTitles[variant]}
        </h3>

        {/* Body */}
        <div className="text-center mb-5 px-1 max-w-full">
          <p className="text-[13px] text-gray-500 leading-relaxed whitespace-pre-wrap break-words">
            {message}{" "}
            {subMessage && (
              <span className="text-amber-600 font-medium ml-1">
                {subMessage}
              </span>
            )}
          </p>
        </div>

        {/* Actions */}
        {config.showCancel ? (
          <div className="flex gap-2.5 justify-center w-full">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 text-[13px] font-semibold text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all duration-200 disabled:opacity-50"
            >
              {cancelText}
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isLoading}
              className={config.confirmBg}
            >
              {isLoading && (
                <svg
                  className="animate-spin h-3.5 w-3.5 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
              )}
              {confirmText ?? defaultConfirmTexts[variant]}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isLoading}
            className={config.confirmBg}
          >
            {confirmText ?? defaultConfirmTexts[variant]}
          </button>
        )}
      </div>
    </div>
  );
};

export default ConfirmModal;