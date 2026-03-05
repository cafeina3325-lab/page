// 메인 페이지 히어로 섹션
// DB에서 활성 영상을 가져와 배경으로 표시합니다.
// 영상이 없으면 기본 배경(bg)이 보입니다.

"use client";

import { useState, useEffect } from "react";

export default function Hero() {
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const [isLoaded, setIsLoaded] = useState(false);
    const [isMuted, setIsMuted] = useState(true);

    useEffect(() => {
        fetch("/api/hero")
            .then((res) => res.json())
            .then((data) => {
                if (data.video?.url) {
                    setVideoUrl(data.video.url);
                }
            })
            .catch(() => {
                // 에러 시 기본 배경 유지
            })
            .finally(() => setIsLoaded(true));
    }, []);

    // YouTube URL에서 embed URL 추출
    const getYouTubeEmbedUrl = (url: string) => {
        const match = url.match(
            /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
        );
        if (match) {
            return `https://www.youtube.com/embed/${match[1]}?autoplay=1&mute=${isMuted ? 1 : 0}&loop=1&controls=0&showinfo=0&modestbranding=1&playlist=${match[1]}`;
        }
        return null;
    };

    const isYouTube = videoUrl ? /(?:youtube\.com|youtu\.be)/.test(videoUrl) : false;
    const embedUrl = videoUrl && isYouTube ? getYouTubeEmbedUrl(videoUrl) : null;

    return (
        <section className="min-h-screen border-b border-white/10 w-full relative overflow-hidden bg-[#1C1310]">
            {/* 영상이 있을 때만 배경 영상 표시 */}
            {isLoaded && videoUrl && (
                <>
                    {isYouTube && embedUrl ? (
                        <iframe
                            src={embedUrl}
                            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                            style={{ border: "none", transform: "scale(1.2)" }}
                            allow="autoplay; encrypted-media"
                            tabIndex={-1}
                        />
                    ) : (
                        <video
                            src={videoUrl}
                            className="absolute inset-0 w-full h-full object-cover"
                            autoPlay
                            muted={isMuted}
                            loop
                            playsInline
                        />
                    )}
                    {/* 영상 위 오버레이 (텍스트 가독성 확보) */}
                    <div className="absolute inset-0 bg-black/40" />

                    {/* 음소거 토글 버튼 */}
                    <button
                        onClick={() => setIsMuted(!isMuted)}
                        className="absolute bottom-8 right-8 z-50 p-3 rounded-full bg-black/40 text-white/80 hover:bg-black/60 hover:text-white transition-all backdrop-blur-md"
                        aria-label={isMuted ? "음소거 해제" : "음소거"}
                    >
                        {isMuted ? (
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                                <line x1="23" y1="9" x2="17" y2="15"></line>
                                <line x1="17" y1="9" x2="23" y2="15"></line>
                            </svg>
                        ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                                <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                                <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
                            </svg>
                        )}
                    </button>
                </>
            )}

            {/* 영상이 없을 때는 기본 bg-[#1C1310] 배경이 그대로 보임 */}
        </section>
    );
}
