"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Cat,
  Dog,
  MapPin,
  Phone,
  Mail,
  Clock,
  Facebook,
  Instagram,
} from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-foreground text-card py-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex items-center">
                <Cat className="w-6 h-6 text-primary" />
                <Dog className="w-6 h-6 text-secondary -ml-1" />
              </div>
              <span className="text-xl font-bold text-card">PawPaw</span>
            </div>
            <p className="text-card/70 text-sm leading-relaxed">
              ร้านสัตว์เลี้ยงครบวงจร ด้วยความรักและใส่ใจ เพื่อเพื่อนขนฟูของคุณ
            </p>
            <div className="flex items-center gap-3">
              <Button
                size="icon"
                variant="ghost"
                className="rounded-full bg-card/10 hover:bg-card/20 text-card"
              >
                <Facebook className="w-4 h-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="rounded-full bg-card/10 hover:bg-card/20 text-card"
              >
                <Instagram className="w-4 h-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="rounded-full bg-card/10 hover:bg-card/20 text-card"
              >
                <svg
                  className="w-4 h-4"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z" />
                </svg>
              </Button>
            </div>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="font-semibold text-card">ติดต่อเรา</h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3 text-sm">
                <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <span className="text-card/70">
                  123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กรุงเทพฯ 10110
                </span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Phone className="w-4 h-4 text-primary" />
                <span className="text-card/70">02-123-4567</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Mail className="w-4 h-4 text-primary" />
                <span className="text-card/70">hello@pawpaw.co.th</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Clock className="w-4 h-4 text-primary" />
                <span className="text-card/70">
                  เปิดทุกวัน 10:00 - 20:00 น.
                </span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="font-semibold text-card">ลิงก์ด่วน</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="#"
                  className="text-card/70 hover:text-primary transition-colors"
                >
                  สัตว์เลี้ยงทั้งหมด
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-card/70 hover:text-primary transition-colors"
                >
                  อุปกรณ์และอาหาร
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-card/70 hover:text-primary transition-colors"
                >
                  บริการของเรา
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-card/70 hover:text-primary transition-colors"
                >
                  โปรโมชั่น
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-card/70 hover:text-primary transition-colors"
                >
                  เกี่ยวกับเรา
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="space-y-4">
            <h3 className="font-semibold text-card">รับข่าวสาร</h3>
            <p className="text-card/70 text-sm">
              สมัครรับข่าวสารและโปรโมชั่นพิเศษจากเรา
            </p>
            <div className="flex gap-2">
              <Input
                type="email"
                placeholder="อีเมลของคุณ"
                className="bg-card/10 border-card/20 text-card placeholder:text-card/50 rounded-full"
              />
              <Button className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground px-6">
                ส่ง
              </Button>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-card/10 pt-8 text-center">
          <p className="text-card/50 text-sm">
            © 2024 PawPaw Pet Shop. สงวนลิขสิทธิ์ทั้งหมด
          </p>
        </div>
      </div>
    </footer>
  );
}
