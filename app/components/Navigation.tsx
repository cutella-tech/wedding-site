"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { name: "Home", href: "/" },
  { name: "Schedule", href: "/schedule" },
  { name: "Travel", href: "/travel" },
  { name: "Registry", href: "/registry" },
  { name: "Wedding Party", href: "/wedding-party" },
  { name: "Gallery", href: "/gallery" },
  { name: "Things To Do", href: "/things-to-do" },
  { name: "FAQs", href: "/faq" },
  { name: "RSVP", href: "/rsvp" },
];

export default function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-wrap justify-center gap-4 sm:gap-6 text-center py-4">
      {navItems.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.name}
            href={item.href}
            className={`text-sm font-medium transition-colors ${
              isActive
                ? "text-gray-900 font-semibold"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            {item.name}
          </Link>
        );
      })}
    </nav>
  );
}
