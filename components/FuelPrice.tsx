"use client";

import { Card, CardContent } from "@/components/ui/card";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

const fuelPrices = [
  { id: 1, name: "Xăng RON 95", price: 23980, change: 120 },
  { id: 2, name: "Xăng E5 RON 92", price: 22940, change: -80 },
  { id: 3, name: "Dầu Diesel", price: 20500, change: 50 },
];

export default function FuelPrice() {
  return (
    <section>
      <h2 className="text-2xl font-bold text-center mb-6">
        Giá Xăng Dầu Hôm Nay
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {fuelPrices.map((fuel) => (
          <Card key={fuel.id} className="rounded-2xl shadow">
            <CardContent className="p-6 space-y-3">
              <h3 className="text-lg font-semibold">{fuel.name}</h3>

              <p className="text-2xl font-bold">
                {fuel.price.toLocaleString("vi-VN")} đ / lít
              </p>

              <div className="flex items-center gap-2">
                {fuel.change >= 0 ? (
                  <ArrowUpRight className="text-green-600" />
                ) : (
                  <ArrowDownRight className="text-red-600" />
                )}
                <span
                  className={
                    fuel.change >= 0
                      ? "text-green-600"
                      : "text-red-600"
                  }
                >
                  {fuel.change >= 0 ? "+" : ""}
                  {fuel.change} đ
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
