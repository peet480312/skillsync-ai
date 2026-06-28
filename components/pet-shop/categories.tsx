"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Cat, Dog, Fish, Bird, Rabbit, ShoppingBag } from "lucide-react";

const categories = [
  {
    name: "สุนัข",
    icon: Dog,
    count: "50+ สายพันธุ์",
    color: "bg-secondary",
    iconColor: "text-secondary-foreground",
  },
  {
    name: "แมว",
    icon: Cat,
    count: "40+ สายพันธุ์",
    color: "bg-primary/20",
    iconColor: "text-primary",
  },
  {
    name: "ปลาสวยงาม",
    icon: Fish,
    count: "100+ ชนิด",
    color: "bg-accent",
    iconColor: "text-accent-foreground",
  },
  {
    name: "นก",
    icon: Bird,
    count: "30+ สายพันธุ์",
    color: "bg-chart-4/30",
    iconColor: "text-chart-4",
  },
  {
    name: "กระต่าย",
    icon: Rabbit,
    count: "15+ สายพันธุ์",
    color: "bg-chart-5/30",
    iconColor: "text-chart-5",
  },
  {
    name: "อุปกรณ์",
    icon: ShoppingBag,
    count: "1,000+ ชิ้น",
    color: "bg-muted",
    iconColor: "text-muted-foreground",
  },
];

export function Categories() {
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4 text-balance">
            หมวดหมู่สัตว์เลี้ยง
          </h2>
          <p className="text-muted-foreground max-w-lg mx-auto text-pretty">
            เลือกเพื่อนขนฟูที่ใช่สำหรับคุณ เรามีสัตว์เลี้ยงหลากหลายสายพันธุ์
            พร้อมใบรับรองสุขภาพ
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6">
          {categories.map((category) => (
            <Card
              key={category.name}
              className="group cursor-pointer hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-border/50 bg-card"
            >
              <CardContent className="p-6 text-center">
                <div
                  className={`w-16 h-16 mx-auto mb-4 rounded-2xl ${category.color} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}
                >
                  <category.icon className={`w-8 h-8 ${category.iconColor}`} />
                </div>
                <h3 className="font-semibold text-foreground mb-1">
                  {category.name}
                </h3>
                <p className="text-xs text-muted-foreground">{category.count}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
