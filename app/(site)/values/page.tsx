"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
const boardMembers = [
  {
    id: 1,
    name: "Hoài bão",
    role: "CTV trở thành thương hiệu hàng đầu Việt Nam",
    
  },
  {
    id: 2,
    name: "Tầm nhìn",
    role: "Số 1 về chất lượng dịch vụ trong kinh doanh hóa dầu ( trục chính là xăng dầu & nhớt) và kinh doanh môi giới bất đông sản & vận tải.",

  },
  {
    id: 3,
    name: "",
    role: "",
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
                                Giá trị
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
                     <span className="font-medium">{member.role}</span>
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
