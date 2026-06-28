"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Scissors, Stethoscope, Truck, Bath, GraduationCap, Home } from "lucide-react";

const services = [
  {
    name: "อาบน้ำ-ตัดขน",
    description: "บริการสปาและตัดแต่งขนโดยผู้เชี่ยวชาญ ทำให้น้องดูน่ารักเสมอ",
    icon: Bath,
    color: "bg-secondary",
    iconColor: "text-secondary-foreground",
  },
  {
    name: "ตรวจสุขภาพ",
    description: "บริการตรวจสุขภาพประจำปี ฉีดวัคซีน และให้คำปรึกษาจากสัตวแพทย์",
    icon: Stethoscope,
    color: "bg-primary/20",
    iconColor: "text-primary",
  },
  {
    name: "ตัดขน",
    description: "บริการตัดแต่งทรงขนตามสไตล์ที่ต้องการ โดยช่างมืออาชีพ",
    icon: Scissors,
    color: "bg-accent",
    iconColor: "text-accent-foreground",
  },
  {
    name: "ส่งถึงบ้าน",
    description: "บริการจัดส่งสัตว์เลี้ยงและอุปกรณ์ถึงบ้านคุณอย่างปลอดภัย",
    icon: Truck,
    color: "bg-chart-4/30",
    iconColor: "text-chart-4",
  },
  {
    name: "ฝึกอบรม",
    description: "คอร์สฝึกสอนสุนัขและแมว ให้เชื่อฟังและอยู่ร่วมกับคนได้ดี",
    icon: GraduationCap,
    color: "bg-chart-5/30",
    iconColor: "text-chart-5",
  },
  {
    name: "รับฝากเลี้ยง",
    description: "บริการรับฝากเลี้ยงสัตว์เลี้ยงของคุณ ดูแลอย่างใกล้ชิดเหมือนลูก",
    icon: Home,
    color: "bg-muted",
    iconColor: "text-muted-foreground",
  },
];

export function Services() {
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4 text-balance">
            บริการของเรา
          </h2>
          <p className="text-muted-foreground max-w-lg mx-auto text-pretty">
            เราให้บริการครบวงจรเพื่อสัตว์เลี้ยงของคุณ ด้วยทีมงานมืออาชีพที่รักสัตว์
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service) => (
            <Card
              key={service.name}
              className="group cursor-pointer hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-border/50 bg-card"
            >
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div
                    className={`w-14 h-14 shrink-0 rounded-2xl ${service.color} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}
                  >
                    <service.icon className={`w-7 h-7 ${service.iconColor}`} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg text-foreground mb-2">
                      {service.name}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {service.description}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
