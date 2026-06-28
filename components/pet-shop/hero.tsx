"use client";

import { Button } from "@/components/ui/button";
import { Cat, Dog, Heart, Sparkles } from "lucide-react";

export function Hero() {
  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-20 left-10 w-32 h-32 bg-primary/20 rounded-full blur-3xl" />
        <div className="absolute top-40 right-20 w-48 h-48 bg-secondary/30 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-1/4 w-40 h-40 bg-accent/20 rounded-full blur-3xl" />
      </div>

      {/* Floating Paw Prints */}
      <div className="absolute inset-0 -z-5 overflow-hidden">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute text-primary/10 animate-bounce"
            style={{
              left: `${15 + i * 15}%`,
              top: `${20 + (i % 3) * 20}%`,
              animationDelay: `${i * 0.3}s`,
              animationDuration: "3s",
            }}
          >
            <PawPrint className="w-8 h-8 md:w-12 md:h-12" />
          </div>
        ))}
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Text Content */}
          <div className="text-center lg:text-left space-y-6">
            <div className="inline-flex items-center gap-2 bg-card px-4 py-2 rounded-full border border-border shadow-sm">
              <Sparkles className="w-4 h-4 text-accent-foreground" />
              <span className="text-sm font-medium text-muted-foreground">
                ยินดีต้อนรับสู่โลกแห่งความน่ารัก
              </span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight text-balance">
              <span className="text-primary">PawPaw</span> Pet Shop
              <br />
              <span className="text-3xl md:text-4xl lg:text-5xl font-medium">
                ร้านสัตว์เลี้ยงแสนน่ารัก
              </span>
            </h1>

            <p className="text-lg text-muted-foreground max-w-md mx-auto lg:mx-0 text-pretty">
              เพื่อนขนฟูที่ดีที่สุดกำลังรอคุณอยู่ พร้อมอุปกรณ์และอาหารคุณภาพดี
              บริการด้วยใจรักสัตว์
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button
                size="lg"
                className="rounded-full px-8 bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                <Heart className="w-5 h-5 mr-2" />
                เลือกเพื่อนใหม่
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="rounded-full px-8 border-primary/30 hover:bg-primary/10"
              >
                ดูสินค้าทั้งหมด
              </Button>
            </div>

            {/* Stats */}
            <div className="flex items-center justify-center lg:justify-start gap-8 pt-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-primary">500+</p>
                <p className="text-sm text-muted-foreground">สัตว์เลี้ยง</p>
              </div>
              <div className="w-px h-10 bg-border" />
              <div className="text-center">
                <p className="text-2xl font-bold text-primary">1,000+</p>
                <p className="text-sm text-muted-foreground">ลูกค้าพึงพอใจ</p>
              </div>
              <div className="w-px h-10 bg-border" />
              <div className="text-center">
                <p className="text-2xl font-bold text-primary">5 ⭐</p>
                <p className="text-sm text-muted-foreground">รีวิว</p>
              </div>
            </div>
          </div>

          {/* Hero Image Area */}
          <div className="relative flex justify-center">
            <div className="relative w-80 h-80 md:w-96 md:h-96">
              {/* Main Circle */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-secondary/30 rounded-full" />

              {/* Pet Icons */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative">
                  <div className="w-48 h-48 md:w-56 md:h-56 bg-card rounded-full shadow-xl flex items-center justify-center border-4 border-primary/20">
                    <div className="text-center">
                      <div className="flex justify-center gap-4 mb-2">
                        <Cat className="w-16 h-16 text-primary" />
                        <Dog className="w-16 h-16 text-secondary-foreground" />
                      </div>
                      <p className="text-sm font-medium text-muted-foreground">
                        เพื่อนน่ารักรอคุณ
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Cards */}
              <div className="absolute -top-4 -right-4 bg-card p-3 rounded-2xl shadow-lg border border-border animate-bounce" style={{ animationDuration: "4s" }}>
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center">
                    <Cat className="w-5 h-5 text-accent-foreground" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-foreground">แมวเปอร์เซีย</p>
                    <p className="text-xs text-primary font-semibold">฿4,500</p>
                  </div>
                </div>
              </div>

              <div className="absolute -bottom-4 -left-4 bg-card p-3 rounded-2xl shadow-lg border border-border animate-bounce" style={{ animationDuration: "5s", animationDelay: "1s" }}>
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center">
                    <Dog className="w-5 h-5 text-secondary-foreground" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-foreground">ชิวาวา</p>
                    <p className="text-xs text-primary font-semibold">฿3,800</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function PawPrint({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <ellipse cx="12" cy="17" rx="4" ry="3.5" />
      <ellipse cx="6" cy="10" rx="2.5" ry="3" />
      <ellipse cx="18" cy="10" rx="2.5" ry="3" />
      <ellipse cx="9" cy="6" rx="2" ry="2.5" />
      <ellipse cx="15" cy="6" rx="2" ry="2.5" />
    </svg>
  );
}
