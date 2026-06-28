"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Play, Heart, Info, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";

const animeList = [
  {
    id: 1,
    title: "Attack on Titan",
    titleJp: "進撃の巨人",
    rating: 9.5,
    episodes: 87,
    status: "จบแล้ว",
    genres: ["แอคชั่น", "ดราม่า", "แฟนตาซี"],
    description: "มนุษย์ต้องต่อสู้กับไททันยักษ์ที่กินมนุษย์ เพื่อความอยู่รอดของเผ่าพันธุ์",
    image: "https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?w=400&h=600&fit=crop",
  },
  {
    id: 2,
    title: "Jujutsu Kaisen",
    titleJp: "呪術廻戦",
    rating: 9.3,
    episodes: 47,
    status: "กำลังฉาย",
    genres: ["แอคชั่น", "ซูเปอร์เนเชอรัล"],
    description: "ยูจิ อิทาโดริ กลืนกินนิ้วของสุคุนะ ราชาคำสาป และเข้าสู่โลกของเวทมนตร์",
    image: "https://images.unsplash.com/photo-1618336753974-aae8e04506aa?w=400&h=600&fit=crop",
  },
  {
    id: 3,
    title: "My Hero Academia",
    titleJp: "僕のヒーローアカデミア",
    rating: 8.9,
    episodes: 138,
    status: "กำลังฉาย",
    genres: ["แอคชั่น", "ซูเปอร์ฮีโร่"],
    description: "อิซุกุ มิโดริยะ เด็กหนุ่มที่เกิดมาไม่มีพลัง แต่ฝันอยากเป็นฮีโร่",
    image: "https://images.unsplash.com/photo-1560807707-8cc77767d783?w=400&h=600&fit=crop",
  },
  {
    id: 4,
    title: "One Piece",
    titleJp: "ワンピース",
    rating: 9.4,
    episodes: 1100,
    status: "กำลังฉาย",
    genres: ["ผจญภัย", "แอคชั่น", "ตลก"],
    description: "ลูฟี่ออกเดินทางเพื่อตามหาสมบัติในตำนาน One Piece และเป็นราชาโจรสลัด",
    image: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=400&h=600&fit=crop",
  },
  {
    id: 5,
    title: "Spy x Family",
    titleJp: "スパイファミリー",
    rating: 9.1,
    episodes: 37,
    status: "กำลังฉาย",
    genres: ["แอคชั่น", "ตลก", "ครอบครัว"],
    description: "สายลับ นักฆ่า และเด็กพลังจิต รวมตัวกันเป็นครอบครัวปลอม",
    image: "https://images.unsplash.com/photo-1535016120720-40c646be5580?w=400&h=600&fit=crop",
  },
  {
    id: 6,
    title: "Chainsaw Man",
    titleJp: "チェンソーマン",
    rating: 9.0,
    episodes: 12,
    status: "รอซีซั่นใหม่",
    genres: ["แอคชั่น", "สยองขวัญ"],
    description: "เดนจิ หนุ่มยากจนที่กลายเป็นปีศาจมนุษย์ผสมเลื่อยโซ่",
    image: "https://images.unsplash.com/photo-1580477667995-2b94f01c9516?w=400&h=600&fit=crop",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5 },
  },
};

export function FeaturedAnime() {
  const [favorites, setFavorites] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 6;
  const totalPages = Math.ceil(animeList.length / itemsPerPage);

  const toggleFavorite = (id: number) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((fid) => fid !== id) : [...prev, id]
    );
  };

  const currentAnime = animeList.slice(
    currentPage * itemsPerPage,
    (currentPage + 1) * itemsPerPage
  );

  return (
    <section id="featured" className="relative py-24 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/20 to-background" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-12"
        >
          <div className="space-y-2">
            <h2 className="text-4xl sm:text-5xl font-bold text-foreground">
              อนิเมะแนะนำ
            </h2>
            <p className="text-lg text-muted-foreground">
              อนิเมะยอดนิยมที่คุณไม่ควรพลาด
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
              disabled={currentPage === 0}
              className="border-border/50"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-sm text-muted-foreground px-2">
              {currentPage + 1} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={currentPage === totalPages - 1}
              className="border-border/50"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </motion.div>

        {/* Anime Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {currentAnime.map((anime) => (
              <motion.div
                key={anime.id}
                variants={cardVariants}
                className="group relative"
              >
                <div className="relative bg-card/50 backdrop-blur-sm rounded-2xl border border-border/30 overflow-hidden hover:border-primary/50 transition-colors">
                  {/* Image */}
                  <div className="relative h-64 overflow-hidden">
                    <Image
                      src={anime.image}
                      alt={anime.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-card via-card/30 to-transparent" />

                    {/* Overlay Actions */}
                    <div className="absolute inset-0 flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity bg-background/40 backdrop-blur-sm">
                      <Button
                        size="icon"
                        className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full w-12 h-12"
                      >
                        <Play className="w-5 h-5" fill="currentColor" />
                      </Button>
                      <Button
                        size="icon"
                        variant="outline"
                        className="border-foreground/30 text-foreground rounded-full w-10 h-10"
                      >
                        <Info className="w-4 h-4" />
                      </Button>
                    </div>

                    {/* Rating Badge */}
                    <div className="absolute top-3 left-3 flex items-center gap-1 px-2 py-1 rounded-full bg-background/80 backdrop-blur-sm">
                      <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                      <span className="text-xs font-medium text-foreground">
                        {anime.rating}
                      </span>
                    </div>

                    {/* Favorite Button */}
                    <button
                      onClick={() => toggleFavorite(anime.id)}
                      className="absolute top-3 right-3 p-2 rounded-full bg-background/80 backdrop-blur-sm hover:bg-background transition-colors"
                    >
                      <Heart
                        className={`w-4 h-4 transition-colors ${
                          favorites.includes(anime.id)
                            ? "text-red-500 fill-red-500"
                            : "text-foreground"
                        }`}
                      />
                    </button>

                    {/* Status Badge */}
                    <div className="absolute bottom-3 left-3">
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${
                          anime.status === "จบแล้ว"
                            ? "bg-green-500/20 text-green-400"
                            : anime.status === "กำลังฉาย"
                            ? "bg-blue-500/20 text-blue-400"
                            : "bg-yellow-500/20 text-yellow-400"
                        }`}
                      >
                        {anime.status}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5 space-y-3">
                    <div>
                      <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors truncate">
                        {anime.title}
                      </h3>
                      <p className="text-sm text-primary/70">{anime.titleJp}</p>
                    </div>

                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {anime.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {anime.genres.slice(0, 3).map((genre) => (
                        <span
                          key={genre}
                          className="px-2 py-0.5 text-xs rounded-full bg-muted/50 text-muted-foreground"
                        >
                          {genre}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border/30">
                      <span>{anime.episodes} ตอน</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-primary hover:text-primary/80 h-auto p-0"
                      >
                        ดูรายละเอียด
                      </Button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>

        {/* View All Button */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mt-12"
        >
          <Button
            size="lg"
            variant="outline"
            className="border-primary/50 text-primary hover:bg-primary/10 px-8"
          >
            ดูอนิเมะทั้งหมด
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
