"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

interface EventItem {
    id: string;
    title: string;
    genre: string;
    price: number;
    imageUrl: string;
    createdAt: string;
}

// 컴포넌트 요약: 월간 이벤트 소식을 표시하고 이벤트 응모/작업 시 유의사항(Notion)을 하단에 나열하는 구역입니다.
export default function SectionC() {
    const [events, setEvents] = useState<EventItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const res = await fetch('/api/event');
                if (res.ok) {
                    const data = await res.json();
                    setEvents(data.items || []);
                }
            } catch (error) {
                console.error("이벤트 로딩 실패:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchEvents();
    }, []);

    return (
        <section id="section-c" className="py-20 bg-[#150E0C] w-full overflow-hidden border-t border-white/5">
            <div className="container mx-auto px-6">
                <div className="text-center mb-12">
                    <h2 className="text-3xl font-bold text-[#F3EBE1] mb-2">Event</h2>
                    <p className="text-[#D4C4BD]">이달의 이벤트 매월 새로운 소식을 전합니다</p>
                </div>

                {/* Horizontal Scroll Image Cards */}
                <div className="flex overflow-x-auto pb-8 gap-6 snap-x snap-mandatory scrollbar-hide mb-12 min-h-[320px]">
                    {loading ? (
                        Array.from({ length: 3 }).map((_, i) => (
                            <div key={i} className="flex-shrink-0 w-[280px] md:w-[320px] bg-[#1C1310] rounded-lg overflow-hidden animate-pulse border border-white/5 h-[320px]">
                                <div className="w-full h-full bg-white/5" />
                            </div>
                        ))
                    ) : events.length > 0 ? (
                        events.map((event) => (
                            <div
                                key={event.id}
                                onClick={() => setSelectedEvent(event)}
                                className="flex-shrink-0 w-[280px] md:w-[320px] bg-[#1C1310] rounded-lg overflow-hidden shadow-md snap-center border border-white/5 relative group cursor-pointer"
                            >
                                <div className="h-[320px] relative overflow-hidden">
                                    {event.imageUrl ? (
                                        <img
                                            src={event.imageUrl}
                                            alt={event.title}
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                        />
                                    ) : (
                                        <div className="w-full h-full bg-white/5 flex items-center justify-center text-gray-500 italic">
                                            No Image
                                        </div>
                                    )}
                                    {/* 호버 오버레이 제거됨 */}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="w-full py-20 text-center text-gray-500 italic">
                            진행 중인 이벤트가 없습니다.
                        </div>
                    )}
                </div>

                {/* Information Card (Notion) */}
                <div className="max-w-3xl mx-auto bg-[#1C1310] border border-white/10 rounded-lg p-8">
                    <h3 className="text-xl font-bold text-red-400 mb-4 border-b border-white/10 pb-2 inline-block">Notion</h3>
                    <ul className="space-y-2 text-[#D4C4BD] list-disc list-inside text-sm md:text-base">
                        <li>이달의 이벤트 도안은 한정기간 동안만 진행됩니다.</li>
                        <li>예약 마감 시 조기 종료 될 수 있습니다.</li>
                        <li>갤러리 이미지는 참고용이며 동일한 결과를 보장하지 않습니다.</li>
                        <li>피부상태·부위·에이징에 따라 표현이 달라질 수 있습니다.</li>
                    </ul>
                </div>
            </div>

            {/* Event Detail Modal */}
            <EventDetailModal
                event={selectedEvent}
                onClose={() => setSelectedEvent(null)}
            />
        </section>
    );
}

// EventDetailModal 컴포넌트 임포트 (파일 하단 혹은 상단에 추가 필요)
import EventDetailModal from "@/components/modals/EventDetailModal";
