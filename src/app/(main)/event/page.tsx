"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

// 파일 요약: 현재 진행 중이거나 예정된 이벤트(전시 등)를 안내하는 페이지 컴포넌트입니다.

// 함수 요약: 이벤트 페이지의 UI를 렌더링하는 메인 컴포넌트입니다.
// 역할: 진행 중인 이벤트가 없음을 알리는 안내 메시지 및 아이콘을 표시합니다.
export default function EventPage() {
    const [events, setEvents] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedEvent, setSelectedEvent] = useState<any | null>(null);

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const res = await fetch("/api/event");
                if (res.ok) {
                    const data = await res.json();
                    setEvents(data.items || []);
                }
            } catch (error) {
                console.error("Failed to load events", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchEvents();
    }, []);

    return (
        <main className="pt-[240px] min-h-screen bg-[#1C1310] text-[#F3EBE1] pb-20">
            <div className="container mx-auto px-6">
                <h1 className="text-4xl md:text-5xl font-bold mb-12 text-center text-white font-serif tracking-tight">Event</h1>

                {!isLoading && (
                    <>
                        {events.length === 0 ? (
                            <div className="animate-fade-in">
                                <div className="flex flex-col items-center justify-center py-24 glass-panel rounded-3xl border border-white/5 border-dashed bg-white/[0.02]">
                                    <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-8 text-gray-600">
                                        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                        </svg>
                                    </div>
                                    <h3 className="text-2xl font-bold text-white mb-3">진행 중인 이벤트가 없습니다</h3>
                                    <p className="text-gray-500 text-center max-w-md text-sm leading-relaxed px-6">
                                        현재 예정된 이벤트나 전시 소식이 없습니다.<br />
                                        새로운 소식이 있으면 가장 먼저 이곳에 업데이트하겠습니다.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 animate-fade-in">
                                {events.map((event) => (
                                    <div
                                        key={event.id}
                                        onClick={() => setSelectedEvent(event)}
                                        className="group relative aspect-[4/5] w-full rounded-2xl border border-white/10 overflow-hidden bg-black cursor-pointer hover:border-white/30 transition-all duration-500 shadow-2xl"
                                    >
                                        {/* 배경 이미지 */}
                                        {event.imageUrl ? (
                                            <Image
                                                src={event.imageUrl}
                                                alt={event.title}
                                                fill
                                                className="object-cover group-hover:scale-110 transition-transform duration-700 opacity-80 group-hover:opacity-100"
                                            />
                                        ) : (
                                            <div className="absolute inset-0 bg-white/5 flex items-center justify-center">
                                                <span className="text-gray-600 italic">No Image</span>
                                            </div>
                                        )}

                                        {/* 단순화된 오버레이 - 클릭 유도만 남김 */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-500"></div>

                                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                                            <div className="px-6 py-2 bg-white/10 backdrop-blur-md rounded-full border border-white/20 text-white font-bold text-xs uppercase tracking-widest shadow-2xl">
                                                View Details
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Event Detail Modal */}
            <EventDetailModal
                event={selectedEvent}
                onClose={() => setSelectedEvent(null)}
            />
        </main>
    );
}

import EventDetailModal from "@/components/modals/EventDetailModal";
