"use client";

import { motion } from "framer-motion";
import { Send, Sparkles, Twitter, Instagram, Youtube, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const footerLinks = {
  browse: [
    { name: "อนิเมะยอดนิยม", href: "#" },
    { name: "อนิเมะใหม่", href: "#" },
    { name: "อนิเมะจบแล้ว", href: "#" },
    { name: "อนิเมะกำลังฉาย", href: "#" },
  ],
  categories: [
    { name: "แอคชั่น", href: "#" },
    { name: "โรแมนซ์", href: "#" },
    { name: "แฟนตาซี", href: "#" },
    { name: "ตลก", href: "#" },
  ],
  support: [
    { name: "ศูนย์ช่วยเหลือ", href: "#" },
    { name: "ติดต่อเรา", href: "#" },
    { name: "แจ้งปัญหา", href: "#" },
    { name: "คำถามที่พบบ่อย", href: "#" },
  ],
  legal: [
    { name: "ข้อกำหนดการใช้งาน", href: "#" },
    { name: "นโยบายความเป็นส่วนตัว", href: "#" },
    { name: "นโยบายคุกกี้", href: "#" },
  ],
};

const socialLinks = [
  { icon: Twitter, href: "#", label: "Twitter" },
  { icon: Instagram, href: "#", label: "Instagram" },
  { icon: Youtube, href: "#", label: "YouTube" },
  { icon: MessageCircle, href: "#", label: "Discord" },
];

export function Footer() {
  return (
    <footer className="relative pt-24 pb-8 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-t from-muted/50 via-background to-background" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Newsletter Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative mb-16"
        >
          <div className="relative p-8 sm:p-12 rounded-3xl border border-border/30 bg-gradient-to-br from-primary/10 via-secondary/5 to-accent/10 overflow-hidden">
            {/* Glow Effects */}
            <div className="absolute top-0 left-1/4 w-64 h-64 bg-primary/20 rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-secondary/20 rounded-full blur-3xl" />

            <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                  <Sparkles className="w-5 h-5 text-primary" />
                  <span className="text-sm font-medium text-primary">
                    รับข่าวสารอนิเมะ
                  </span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
                  ไม่พลาดอนิเมะใหม่
                </h3>
                <p className="text-muted-foreground">
                  สมัครรับข่าวสารเพื่อรับการแจ้งเตือนอนิเมะใหม่และรีวิว
                </p>
              </div>

              <div className="flex w-full md:w-auto gap-2">
                <Input
                  type="email"
                  placeholder="อีเมลของคุณ"
                  className="flex-1 md:w-64 h-12 bg-background/50 border-border/50"
                />
                <Button
                  size="lg"
                  className="h-12 bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-primary-foreground"
                >
                  <Send className="w-4 h-4 mr-2" />
                  สมัคร
                </Button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Footer Links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            <h4 className="text-lg font-semibold text-foreground mb-4">เรียกดู</h4>
            <ul className="space-y-3">
              {footerLinks.browse.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    className="text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <h4 className="text-lg font-semibold text-foreground mb-4">หมวดหมู่</h4>
            <ul className="space-y-3">
              {footerLinks.categories.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    className="text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            <h4 className="text-lg font-semibold text-foreground mb-4">ช่วยเหลือ</h4>
            <ul className="space-y-3">
              {footerLinks.support.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    className="text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
          >
            <h4 className="text-lg font-semibold text-foreground mb-4">กฎหมาย</h4>
            <ul className="space-y-3">
              {footerLinks.legal.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    className="text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* Bottom */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="pt-8 border-t border-border/30"
        >
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-primary-foreground" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold text-foreground">AniVerse</span>
                <span className="text-[10px] text-muted-foreground -mt-1">
                  アニバース
                </span>
              </div>
            </div>

            {/* Social Links */}
            <div className="flex items-center gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="w-10 h-10 rounded-full bg-muted/50 flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                >
                  <social.icon className="w-5 h-5" />
                </a>
              ))}
            </div>

            {/* Copyright */}
            <p className="text-sm text-muted-foreground">
              &copy; 2024 AniVerse. All rights reserved.
            </p>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}
