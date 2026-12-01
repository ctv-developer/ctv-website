"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";

const newsData = [
    {
        id: 1,
        title: "Sơ đồ tổ chức",
        description: (
            <>
          
 <p className="text-lg text-gray-700 mb-6 text-center">
    
        </p>

        <div className="w-full flex justify-center">
          <Image
            src="/ctvimg/sodotochuc.jpg"
            alt="Sơ đồ tổ chức công ty CTV"
            width={1200}   
            height={800}
            className="rounded-xl shadow-md"
            priority
          />
        </div>
                
            </>
        ),
    },
];



export default function NewsPage() {
    return (
        <div className="min-h-screen bg-gray-100">
            
            <div className="flex justify-center px-4 py-10">
                <Card className="w-full max-w-6xl rounded-2xl shadow-lg">
                    <CardContent className="p-10">
                        <div className="flex justify-font mb-6">
                            <h2 className="text-3xl font-bold border-b-4 border-blue-600 pb-2">
                                {newsData[0].title}
                            </h2>
                        </div>



                        <p className="text-lg leading-relaxed text-gray-700 whitespace-pre-line">
                            {newsData[0].description}
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
