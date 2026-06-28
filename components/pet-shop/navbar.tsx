"use client";

import { Button } from "@/components/ui/button";
import { Cat, Dog, Menu, X, ShoppingCart, Heart } from "lucide-react";
import { useState } from "react";

const navLinks = [
  { name: "หน้าแรก", href: "#" },
  { name: "สัตว์เลี้ยง", href: "#" },
  { name: "อุปกรณ์", href: "#" },
  { name: "บริการ", href: "#" },
  { name: "ติดต่อ", href: "#" },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <a href="#" className="flex items-center gap-2">
            <div className="flex items-center">
              <Cat className="w-6 h-6 text-primary" />
              <Dog className="w-6 h-6 text-secondary-foreground -ml-1" />
            </div>
            <span className="text-xl font-bold text-foreground">PawPaw</span>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
              >
                {link.name}
              </a>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full hover:bg-primary/10"
            >
              <Heart className="w-5 h-5 text-muted-foreground" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full hover:bg-primary/10 relative"
            >
              <ShoppingCart className="w-5 h-5 text-muted-foreground" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center">
                3
              </span>
            </Button>
            <Button className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground ml-2">
              เข้าสู่ระบบ
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </Button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden py-4 border-t border-border">
            <nav className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                >
                  {link.name}
                </a>
              ))}
              <div className="flex items-center gap-2 px-4 pt-4 border-t border-border mt-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full hover:bg-primary/10"
                >
                  <Heart className="w-5 h-5 text-muted-foreground" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full hover:bg-primary/10 relative"
                >
                  <ShoppingCart className="w-5 h-5 text-muted-foreground" />
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center">
                    3
                  </span>
                </Button>
                <Button className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground flex-1 ml-2">
                  เข้าสู่ระบบ
                </Button>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
