"use client";

import { motion } from "framer-motion";
import { Crown, Medal, Award, TrendingUp, Star, Flame } from "lucide-react";
import Image from "next/image";

const topAnime = [
  {
    rank: 1,
    title: "Frieren: Beyond Journey's End",
    titleJp: "葬送のフリーレン",
    score: 9.8,
    votes: "1.2M",
    image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=200&h=300&fit=crop",
    change: "up",
  },
  {
    rank: 2,
    title: "Steins;Gate",
    titleJp: "シュタインズ・ゲート",
    score: 9.6,
    votes: "2.1M",
    image: "https://images.unsplash.com/photo-1534972195531-d756b9bfa9f2?w=200&h=300&fit=crop",
    change: "same",
  },
  {
    rank: 3,
    title: "Fullmetal Alchemist: Brotherhood",
    titleJp: "鋼の錬金術師",
    score: 9.5,
    votes: "3.5M",
    image: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=200&h=300&fit=crop",
    change: "down",
  },
  {
    rank: 4,
    title: "Gintama: The Final",
    titleJp: "銀魂 THE FINAL",
    score: 9.4,
    votes: "890K",
    image: "https://images.unsplash.com/photo-1560807707-8cc77767d783?w=200&h=300&fit=crop",
    change: "up",
  },
  {
    rank: 5,
    title: "Hunter x Hunter",
    titleJp: "ハンター×ハンター",
    score: 9.3,
    votes: "2.8M",
    image: "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=200&h=300&fit=crop",
    change: "same",
  },
];

const getRankIcon = (rank: number) => {
  switch (rank) {
    case 1:
      return <Crown className="w-5 h-5 text-yellow-400" />;
    case 2:
      return <Medal className="w-5 h-5 text-gray-300" />;
    case 3:
      return <Award className="w-5 h-5 text-amber-600" />;
    default:
      return <span className="text-lg font-bold text-muted-foreground">#{rank}</span>;
  }
};

const getRankStyle = (rank: number) => {
  switch (rank) {
    case 1:
      return "bg-gradient-to-r from-yellow-500/20 to-amber-500/20 border-yellow-500/30";
    case 2:
      return "bg-gradient-to-r from-gray-300/10 to-gray-400/10 border-gray-400/30";
    case 3:
      return "bg-gradient-to-r from-amber-600/10 to-orange-600/10 border-amber-600/30";
    default:
      return "bg-card/50 border-border/30";
  }
};

export function Ranking() {
  return (
    <section id="ranking" className="relative py-24 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12">
          {/* Ranking List */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="space-y-4 mb-8"
            >
              <div className="flex items-center gap-2">
                <Flame className="w-6 h-6 text-primary" />
                <h2 className="text-4xl font-bold text-foreground">
                  อันดับอนิเมะ
                </h2>
              </div>
              <p className="text-muted-foreground">
                อนิเมะที่ได้รับคะแนนสูงสุดจากผู้ชมทั่วโลก
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="space-y-3"
            >
              {topAnime.map((anime, i) => (
                <motion.div
                  key={anime.rank}
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ x: 10 }}
                  className={`group flex items-center gap-4 p-4 rounded-xl border ${getRankStyle(
                    anime.rank
                  )} hover:border-primary/50 transition-all cursor-pointer`}
                >
                  {/* Rank */}
                  <div className="w-10 flex items-center justify-center">
                    {getRankIcon(anime.rank)}
                  </div>

                  {/* Image */}
                  <div className="relative w-16 h-20 rounded-lg overflow-hidden shrink-0">
                    <Image
                      src={anime.image}
                      alt={anime.title}
                      fill
                      className="object-cover"
                    />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                      {anime.title}
                    </h3>
                    <p className="text-xs text-primary/70">{anime.titleJp}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                        <span className="text-sm font-medium text-foreground">
                          {anime.score}
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {anime.votes} โหวต
                      </span>
                    </div>
                  </div>

                  {/* Change Indicator */}
                  <div className="shrink-0">
                    {anime.change === "up" && (
                      <TrendingUp className="w-4 h-4 text-green-400" />
                    )}
                    {anime.change === "down" && (
                      <TrendingUp className="w-4 h-4 text-red-400 rotate-180" />
                    )}
                    {anime.change === "same" && (
                      <div className="w-4 h-0.5 bg-muted-foreground" />
                    )}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* Featured Stats */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative"
          >
            <div className="sticky top-24 space-y-6">
              {/* Main Feature Card */}
              <div className="relative rounded-2xl overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/30 via-secondary/20 to-accent/30" />
                <div className="relative p-8 backdrop-blur-sm">
                  <div className="flex items-center gap-2 mb-4">
                    <Crown className="w-8 h-8 text-yellow-400" />
                    <span className="text-sm font-medium text-primary">
                      อันดับ 1 ประจำสัปดาห์
                    </span>
                  </div>
                  <h3 className="text-3xl font-bold text-foreground mb-2">
                    {topAnime[0].title}
                  </h3>
                  <p className="text-lg text-primary mb-6">{topAnime[0].titleJp}</p>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center p-4 rounded-xl bg-background/50">
                      <div className="text-3xl font-bold text-primary">
                        {topAnime[0].score}
                      </div>
                      <div className="text-xs text-muted-foreground">คะแนน</div>
                    </div>
                    <div className="text-center p-4 rounded-xl bg-background/50">
                      <div className="text-3xl font-bold text-accent">
                        {topAnime[0].votes}
                      </div>
                      <div className="text-xs text-muted-foreground">โหวต</div>
                    </div>
                    <div className="text-center p-4 rounded-xl bg-background/50">
                      <div className="text-3xl font-bold text-secondary">#1</div>
                      <div className="text-xs text-muted-foreground">อันดับ</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-6 rounded-xl bg-card/50 border border-border/30">
                  <div className="text-4xl font-bold text-foreground mb-1">28K+</div>
                  <div className="text-sm text-muted-foreground">รีวิวใหม่วันนี้</div>
                </div>
                <div className="p-6 rounded-xl bg-card/50 border border-border/30">
                  <div className="text-4xl font-bold text-foreground mb-1">156</div>
                  <div className="text-sm text-muted-foreground">อนิเมะใหม่เดือนนี้</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
