"use client";

import { motion } from "framer-motion";
import { Play, Star, TrendingUp, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";

const stats = [
  { icon: TrendingUp, value: "10,000+", label: "อนิเมะ" },
  { icon: Users, value: "50K+", label: "ผู้ใช้งาน" },
  { icon: Star, value: "4.9", label: "คะแนน" },
];

const featuredAnime = {
  title: "Demon Slayer",
  titleJp: "鬼滅の刃",
  description: "ทันจิโร่ คามาโดะ เด็กหนุ่มผู้สูญเสียครอบครัวจากปีศาจ และน้องสาวของเขาถูกเปลี่ยนเป็นปีศาจ เขาออกเดินทางเพื่อค้นหาวิธีเปลี่ยนน้องสาวกลับเป็นมนุษย์",
  rating: 9.2,
  episodes: 44,
  year: 2019,
  genres: ["แอคชั่น", "ผจญภัย", "ซูเปอร์เนเชอรัล"],
  image: "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&h=1200&fit=crop",
};

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center pt-16 overflow-hidden">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-primary/10" />
      
      {/* Animated Circles */}
      <motion.div
        className="absolute top-20 right-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-20 left-10 w-96 h-96 bg-secondary/20 rounded-full blur-3xl"
        animate={{
          scale: [1.2, 1, 1.2],
          opacity: [0.2, 0.4, 0.2],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="space-y-8"
          >
            <div className="space-y-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
                </span>
                <span className="text-sm text-primary">อนิเมะยอดนิยมประจำสัปดาห์</span>
              </motion.div>

              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight">
                <span className="text-foreground">ค้นพบโลก</span>
                <br />
                <span className="bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">
                  อนิเมะ
                </span>
                <br />
                <span className="text-foreground">ที่คุณรัก</span>
              </h1>

              <p className="text-lg text-muted-foreground max-w-lg leading-relaxed">
                แหล่งรวมอนิเมะที่ดีที่สุดจากญี่ปุ่น พร้อมรีวิว คะแนน และคำแนะนำส่วนตัวสำหรับคุณ
              </p>
            </div>

            <div className="flex flex-wrap gap-4">
              <Button
                size="lg"
                className="bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-primary-foreground gap-2 px-8"
              >
                <Play className="w-5 h-5" fill="currentColor" />
                เริ่มต้นดูเลย
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-border/50 text-foreground hover:bg-muted/50 px-8"
              >
                ดูอนิเมะทั้งหมด
              </Button>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap gap-8 pt-4">
              {stats.map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + i * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <div className="w-12 h-12 rounded-xl bg-muted/50 flex items-center justify-center">
                    <stat.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                    <div className="text-sm text-muted-foreground">{stat.label}</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Featured Card */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
            className="relative"
          >
            <div className="relative group">
              {/* Glow Effect */}
              <div className="absolute -inset-4 bg-gradient-to-r from-primary/50 via-accent/50 to-secondary/50 rounded-3xl blur-2xl opacity-30 group-hover:opacity-50 transition-opacity" />
              
              {/* Card */}
              <motion.div
                className="relative bg-card/80 backdrop-blur-sm rounded-2xl border border-border/50 overflow-hidden"
                whileHover={{ y: -5 }}
                transition={{ duration: 0.3 }}
              >
                {/* Image */}
                <div className="relative h-80 overflow-hidden">
                  <Image
                    src={featuredAnime.image}
                    alt={featuredAnime.title}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-card via-card/50 to-transparent" />
                  
                  {/* Rating Badge */}
                  <div className="absolute top-4 right-4 flex items-center gap-1 px-3 py-1 rounded-full bg-background/80 backdrop-blur-sm">
                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                    <span className="text-sm font-medium text-foreground">{featuredAnime.rating}</span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 space-y-4">
                  <div>
                    <h3 className="text-2xl font-bold text-foreground">{featuredAnime.title}</h3>
                    <p className="text-sm text-primary">{featuredAnime.titleJp}</p>
                  </div>

                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {featuredAnime.description}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {featuredAnime.genres.map((genre) => (
                      <span
                        key={genre}
                        className="px-3 py-1 text-xs rounded-full bg-muted/50 text-muted-foreground"
                      >
                        {genre}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>{featuredAnime.episodes} ตอน</span>
                    <span>{featuredAnime.year}</span>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
