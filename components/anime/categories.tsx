"use client";

import { motion } from "framer-motion";
import { Swords, Heart, Ghost, Laugh, Sparkles, Rocket } from "lucide-react";

const categories = [
  {
    icon: Swords,
    name: "แอคชั่น",
    nameJp: "アクション",
    count: 1200,
    color: "from-red-500 to-orange-500",
    bgColor: "bg-red-500/10",
  },
  {
    icon: Heart,
    name: "โรแมนซ์",
    nameJp: "ロマンス",
    count: 890,
    color: "from-pink-500 to-rose-500",
    bgColor: "bg-pink-500/10",
  },
  {
    icon: Ghost,
    name: "สยองขวัญ",
    nameJp: "ホラー",
    count: 340,
    color: "from-purple-500 to-violet-500",
    bgColor: "bg-purple-500/10",
  },
  {
    icon: Laugh,
    name: "ตลก",
    nameJp: "コメディ",
    count: 780,
    color: "from-yellow-500 to-amber-500",
    bgColor: "bg-yellow-500/10",
  },
  {
    icon: Sparkles,
    name: "แฟนตาซี",
    nameJp: "ファンタジー",
    count: 1500,
    color: "from-cyan-500 to-blue-500",
    bgColor: "bg-cyan-500/10",
  },
  {
    icon: Rocket,
    name: "ไซไฟ",
    nameJp: "SF",
    count: 650,
    color: "from-emerald-500 to-teal-500",
    bgColor: "bg-emerald-500/10",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5 },
  },
};

export function Categories() {
  return (
    <section id="categories" className="relative py-24 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center space-y-4 mb-16"
        >
          <h2 className="text-4xl sm:text-5xl font-bold text-foreground">
            หมวดหมู่อนิเมะ
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            เลือกดูอนิเมะตามแนวที่คุณชื่นชอบ ไม่ว่าจะเป็นแอคชั่น โรแมนซ์ หรือแฟนตาซี
          </p>
        </motion.div>

        {/* Categories Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4"
        >
          {categories.map((category) => (
            <motion.a
              key={category.name}
              href="#"
              variants={itemVariants}
              whileHover={{ scale: 1.05, y: -5 }}
              whileTap={{ scale: 0.95 }}
              className={`group relative p-6 rounded-2xl ${category.bgColor} border border-border/30 hover:border-border/50 transition-colors cursor-pointer`}
            >
              {/* Icon */}
              <div
                className={`w-14 h-14 rounded-xl bg-gradient-to-br ${category.color} flex items-center justify-center mb-4 shadow-lg group-hover:shadow-xl transition-shadow`}
              >
                <category.icon className="w-7 h-7 text-white" />
              </div>

              {/* Content */}
              <div className="space-y-1">
                <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                  {category.name}
                </h3>
                <p className="text-xs text-muted-foreground">{category.nameJp}</p>
                <p className="text-sm text-muted-foreground pt-2">
                  {category.count.toLocaleString()} เรื่อง
                </p>
              </div>

              {/* Hover Glow */}
              <div
                className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${category.color} opacity-0 group-hover:opacity-10 transition-opacity`}
              />
            </motion.a>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
