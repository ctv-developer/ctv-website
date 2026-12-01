"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
const boardMembers = [
  {
    id: 1,
    name: "Bà: Phan Thị Kim Oanh",
    role: "Chủ tịch Hội đồng quản trị",
    birth: 1973,
  },
  {
    id: 2,
    name: "Ông: Cao Tiến Long",
    role: "Phó Chủ tịch Hội đồng quản trị",
    birth: 1964,
  },
  {
    id: 3,
    name: "Ông: Trịnh Thanh Chương",
    role: "Thành viên Hội đồng quản trị",
    birth: 1969,
  },
];

export default function NewsPage() {
  return (
    <div className="min-h-screen bg-gray-100">
    

      <main className="max-w-5xl mx-auto px-4 py-10">
        <Card className="rounded-2xl shadow-lg">
          <CardContent className="p-8">
             <div className="flex justify-font mb-6">
                            <h2 className="text-3xl font-bold border-b-4 border-blue-600 pb-2">
                                Hội đồng quản trị
                            </h2>
                        </div>

            <div className="space-y-5">
              {boardMembers.map((member) => (
                <div
                  key={member.id}
                  className="border rounded-xl p-5 hover:bg-gray-50 transition"
                >
                  <p className="font-semibold text-lg mb-1">
                    {member.name}
                  </p>
                  <p className="text-gray-700">
                    Chức vụ: <span className="font-medium">{member.role}</span>
                  </p>
                  <p className="text-gray-600">
                    Năm sinh: {member.birth}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
