"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const MENU_ITEMS = [
    { name: "방문관리", path: "/admin/visits", icon: "🚶" },
    { name: "예약관리", path: "/admin/appointments", icon: "📅" },
    { name: "히어로 영상", path: "/admin/hero", icon: "🎥" },
    { name: "이벤트", path: "/admin/event", icon: "🎁" },
    { name: "갤러리", path: "/admin/gallery", icon: "🖼️" },
    { name: "리뷰", path: "/admin/reviews", icon: "📊" },
];

export default function AdminSidebar() {
    const pathname = usePathname();

    return (
        <aside className="w-64 bg-[#140D0B] border-r border-white/5 flex flex-col h-full overflow-y-auto">
            <div className="p-8 border-b border-white/5">
                <Link href="/admin">
                    <h2 className="text-2xl font-bold tracking-tighter text-[#F3EBE1]">ADMIN PANEL</h2>
                </Link>
            </div>
            <nav className="flex-1 p-4 space-y-2 mt-4">
                {MENU_ITEMS.map((item) => (
                    <Link
                        key={item.path}
                        href={item.path}
                        className={`flex items-center space-x-3 p-3 rounded-lg transition-all ${pathname === item.path
                            ? "bg-white/10 text-white shadow-lg"
                            : "text-gray-400 hover:bg-white/5 hover:text-white"
                            }`}
                    >
                        <span className="text-xl">{item.icon}</span>
                        <span className="font-medium">{item.name}</span>
                    </Link>
                ))}
            </nav>
            <div className="p-4 border-t border-white/5 text-xs text-gray-500 text-center">
                &copy; 2026 Flying Studio Admin
            </div>
        </aside>
    );
}
