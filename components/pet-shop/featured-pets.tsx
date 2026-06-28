"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, Cat, Dog, Rabbit, Fish } from "lucide-react";
import { useState } from "react";

const pets = [
  {
    id: 1,
    name: "มิลค์กี้",
    breed: "แมวเปอร์เซีย",
    age: "3 เดือน",
    price: 4500,
    icon: Cat,
    color: "bg-primary/20",
    iconColor: "text-primary",
    tag: "ยอดนิยม",
    tagColor: "bg-primary text-primary-foreground",
  },
  {
    id: 2,
    name: "โคโค่",
    breed: "ชิวาวา",
    age: "2 เดือน",
    price: 3800,
    icon: Dog,
    color: "bg-secondary",
    iconColor: "text-secondary-foreground",
    tag: "น่ารักมาก",
    tagColor: "bg-accent text-accent-foreground",
  },
  {
    id: 3,
    name: "บันนี่",
    breed: "กระต่ายฮอลแลนด์ลอป",
    age: "4 เดือน",
    price: 2500,
    icon: Rabbit,
    color: "bg-chart-5/30",
    iconColor: "text-chart-5",
    tag: "ใหม่",
    tagColor: "bg-chart-4 text-card",
  },
  {
    id: 4,
    name: "โกลดี้",
    breed: "ปลาทอง",
    age: "6 เดือน",
    price: 150,
    icon: Fish,
    color: "bg-accent",
    iconColor: "text-accent-foreground",
    tag: null,
    tagColor: "",
  },
  {
    id: 5,
    name: "มาร์ชเมลโล่",
    breed: "แมวสก็อตติชโฟลด์",
    age: "2 เดือน",
    price: 12000,
    icon: Cat,
    color: "bg-primary/20",
    iconColor: "text-primary",
    tag: "หายาก",
    tagColor: "bg-chart-5 text-card",
  },
  {
    id: 6,
    name: "ป๊อปปี้",
    breed: "ปอมเมอเรเนียน",
    age: "3 เดือน",
    price: 8500,
    icon: Dog,
    color: "bg-secondary",
    iconColor: "text-secondary-foreground",
    tag: "ยอดนิยม",
    tagColor: "bg-primary text-primary-foreground",
  },
];

export function FeaturedPets() {
  const [favorites, setFavorites] = useState<number[]>([]);

  const toggleFavorite = (id: number) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((fav) => fav !== id) : [...prev, id]
    );
  };

  return (
    <section className="py-16 md:py-24 bg-card/50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4 text-balance">
            เพื่อนน่ารักแนะนำ
          </h2>
          <p className="text-muted-foreground max-w-lg mx-auto text-pretty">
            สัตว์เลี้ยงสุดน่ารักที่รอเจ้าของใหม่อยู่ ทุกตัวมีใบรับรองสุขภาพ
            พร้อมวัคซีนครบ
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {pets.map((pet) => (
            <Card
              key={pet.id}
              className="group overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border-border/50 bg-card"
            >
              <CardContent className="p-0">
                {/* Pet Image Area */}
                <div className="relative p-6 pb-0">
                  <div
                    className={`w-full h-40 ${pet.color} rounded-2xl flex items-center justify-center relative overflow-hidden`}
                  >
                    <pet.icon className={`w-20 h-20 ${pet.iconColor}`} />

                    {/* Favorite Button */}
                    <button
                      onClick={() => toggleFavorite(pet.id)}
                      className="absolute top-3 right-3 w-8 h-8 bg-card rounded-full flex items-center justify-center shadow-md hover:scale-110 transition-transform"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          favorites.includes(pet.id)
                            ? "fill-primary text-primary"
                            : "text-muted-foreground"
                        }`}
                      />
                    </button>

                    {/* Tag */}
                    {pet.tag && (
                      <Badge
                        className={`absolute top-3 left-3 ${pet.tagColor} text-xs font-medium`}
                      >
                        {pet.tag}
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Pet Info */}
                <div className="p-6 pt-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-lg text-foreground">
                        {pet.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {pet.breed}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                      {pet.age}
                    </span>
                  </div>

                  <div className="flex items-center justify-between mt-4">
                    <p className="text-xl font-bold text-primary">
                      ฿{pet.price.toLocaleString()}
                    </p>
                    <Button
                      size="sm"
                      className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground"
                    >
                      รายละเอียด
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center mt-10">
          <Button
            variant="outline"
            size="lg"
            className="rounded-full px-8 border-primary/30 hover:bg-primary/10"
          >
            ดูสัตว์เลี้ยงทั้งหมด
          </Button>
        </div>
      </div>
    </section>
  );
}
