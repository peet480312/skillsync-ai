"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    name: "คุณสมศรี",
    pet: "เจ้าของน้องมิลค์กี้",
    rating: 5,
    comment:
      "ซื้อน้องแมวมาจากที่นี่ น้องสุขภาพดีมาก สัตว์เลี้ยงทุกตัวได้รับการดูแลอย่างดี ประทับใจมากค่ะ",
    avatar: "ส",
    color: "bg-primary/20",
  },
  {
    name: "คุณวิชัย",
    pet: "เจ้าของน้องโคโค่",
    rating: 5,
    comment:
      "บริการดีมาก พนักงานใจดี แนะนำดี มีความรู้เรื่องสัตว์เลี้ยงมาก จะกลับมาซื้ออีกแน่นอนครับ",
    avatar: "ว",
    color: "bg-secondary",
  },
  {
    name: "คุณนภา",
    pet: "เจ้าของน้องบันนี่",
    rating: 5,
    comment:
      "ร้านน่ารักมาก สะอาด สัตว์เลี้ยงสุขภาพดี มีบริการหลังการขายดีเยี่ยม แนะนำเลยค่ะ",
    avatar: "น",
    color: "bg-accent",
  },
];

export function Testimonials() {
  return (
    <section className="py-16 md:py-24 bg-card/50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4 text-balance">
            รีวิวจากลูกค้า
          </h2>
          <p className="text-muted-foreground max-w-lg mx-auto text-pretty">
            ความประทับใจจากลูกค้าที่ไว้วางใจเลือก PawPaw Pet Shop
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <Card
              key={index}
              className="hover:shadow-lg transition-all duration-300 border-border/50 bg-card"
            >
              <CardContent className="p-6">
                <Quote className="w-8 h-8 text-primary/30 mb-4" />

                <div className="flex items-center gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 fill-accent text-accent"
                    />
                  ))}
                </div>

                <p className="text-muted-foreground mb-6 leading-relaxed">
                  {`"${testimonial.comment}"`}
                </p>

                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-full ${testimonial.color} flex items-center justify-center text-foreground font-semibold`}
                  >
                    {testimonial.avatar}
                  </div>
                  <div>
                    <p className="font-medium text-foreground">
                      {testimonial.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {testimonial.pet}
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
