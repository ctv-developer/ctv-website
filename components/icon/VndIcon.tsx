import React from "react";

interface IconProps {
  size?: number;
  className?: string;
}

export function VndIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Vòng tròn bên ngoài */}
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
      {/* Ký tự đ ở giữa */}
      <text
        x="50%"
        y="50%"
        dominantBaseline="middle"
        textAnchor="middle"
        fill="currentColor"
        fontSize="14"
        fontWeight="bold"
        dy="1" // Căn chỉnh nhỏ trục Y
        className="select-none font-sans"
      >
        ₫
      </text>
    </svg>
  );
}