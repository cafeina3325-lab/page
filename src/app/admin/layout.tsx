import AdminSidebar from "@/components/admin/AdminSidebar";

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex h-screen bg-[#1C1310] font-sans selection:bg-white/10 selection:text-white overflow-hidden">
            {/* Admin 전용 사이드바 */}
            <AdminSidebar />

            {/* 메인 콘텐츠 영역 */}
            <main className="flex-1 overflow-y-auto bg-black/20 relative">
                {/* 상단 블러 효과 */}
                <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-[#1C1310] to-transparent pointer-events-none z-10" />

                <div className="p-8 lg:p-12 relative z-0">
                    {children}
                </div>
            </main>
        </div>
    );
}
