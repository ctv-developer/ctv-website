"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
const CONFIG_KEY = "post_approval_enabled";

interface SystemConfig {
  key: string;
  value: string;
}

export default function PostApprovalControl() {
  const [isApprovalEnabled, setIsApprovalEnabled] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadStatus = async () => {
      try {
        const response = await fetch(`${API_URL}/public/configs`, {
          cache: "no-store",
          headers: {
            "Cache-Control": "no-cache",
            "ngrok-skip-browser-warning": "true",
          },
        });
        if (!response.ok) throw new Error("Không thể đọc cấu hình");

        const configs = (await response.json()) as SystemConfig[];
        const approvalConfig = configs.find((config) => config.key === CONFIG_KEY);
        setIsApprovalEnabled(approvalConfig?.value !== "false");
      } catch {
        toast.error("Không thể tải trạng thái duyệt bài");
      } finally {
        setIsLoading(false);
      }
    };

    void loadStatus();
  }, []);

  const toggleApproval = async () => {
    const nextValue = !isApprovalEnabled;
    const confirmed = window.confirm(
      nextValue
        ? "Bật lại quy trình duyệt? Bài mới sẽ phải chọn người duyệt."
        : "Tạm tắt duyệt bài? Bài viết sẽ được đăng trực tiếp sau khi bấm lưu."
    );
    if (!confirmed) return;

    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Phiên đăng nhập đã hết hạn");
      return;
    }

    setIsLoading(true);
    const toastId = toast.loading("Đang cập nhật quy trình duyệt...");

    try {
      const response = await fetch(`${API_URL}/admin/configs/${CONFIG_KEY}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "ngrok-skip-browser-warning": "true",
        },
        body: JSON.stringify({ value: String(nextValue) }),
      });
      if (!response.ok) throw new Error(await response.text());

      setIsApprovalEnabled(nextValue);
      toast.success(
        nextValue
          ? "Đã bật lại quy trình duyệt bài"
          : "Đã tạm tắt duyệt bài; bài viết sẽ được đăng trực tiếp",
        { id: toastId }
      );
    } catch {
      toast.error("Không thể cập nhật quy trình duyệt bài", { id: toastId });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className={`rounded-2xl border-2 p-6 transition-colors ${
        isApprovalEnabled
          ? "border-blue-100 bg-white"
          : "border-amber-200 bg-amber-50"
      }`}
    >
      <div className="flex items-center justify-between gap-5">
        <div className="flex items-start gap-4">
          <div
            className={`rounded-full p-3 ${
              isApprovalEnabled
                ? "bg-blue-100 text-blue-700"
                : "bg-amber-100 text-amber-700"
            }`}
          >
            {isApprovalEnabled ? (
              <ShieldCheck className="h-6 w-6" />
            ) : (
              <CheckCircle2 className="h-6 w-6" />
            )}
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">
              Quy trình duyệt bài viết
            </h3>
            <p className="mt-1 max-w-xl text-sm text-slate-500">
              {isApprovalEnabled
                ? "Đang bật: bài viết phải chọn người duyệt và chờ phê duyệt trước khi xuất bản."
                : "Đang tạm tắt: nút lưu trong quản lý bài viết sẽ đăng trực tiếp lên website."}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void toggleApproval()}
          disabled={isLoading}
          aria-label={isApprovalEnabled ? "Tắt duyệt bài" : "Bật duyệt bài"}
          aria-pressed={isApprovalEnabled}
          className={`relative inline-flex h-8 w-16 shrink-0 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 ${
            isApprovalEnabled
              ? "bg-blue-600 focus:ring-blue-600"
              : "bg-amber-500 focus:ring-amber-500"
          }`}
        >
          {isLoading ? (
            <Loader2 className="mx-auto h-4 w-4 animate-spin text-white" />
          ) : (
            <span
              className={`inline-block h-6 w-6 rounded-full bg-white shadow-sm transition-transform ${
                isApprovalEnabled ? "translate-x-9" : "translate-x-1"
              }`}
            />
          )}
        </button>
      </div>
    </div>
  );
}
