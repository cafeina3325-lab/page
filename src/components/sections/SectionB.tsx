// 파일 요약: 포트폴리오 이미지를 스크롤하는 가로형 마키(Marquee) 애니메이션 효과를 보여주는 섹션 컴포넌트입니다.

"use client";

import { useEffect, useState, useMemo } from "react";
import Image from "next/image";

// 컴포넌트 요약: 창 크기에 따라 여러 줄의 이미지 마키 애니메이션을 좌우 양방향으로 자동 스크롤하여 렌더링합니다.
export default function SectionB() {
    // 상태 변수: 컴포넌트 마운트 완료 여부 (Hydration 에러 방지용)
    const [mounted, setMounted] = useState(false);
    // 갤러리 원본 데이터 상태
    const [items, setItems] = useState<any[]>([]);

    // Effect: 클라이언트 사이드 마운트 완료 설정 및 갤러리 데이터 패칭
    useEffect(() => {
        setMounted(true);
        const fetchGallery = async () => {
            try {
                const res = await fetch("/api/gallery");
                if (res.ok) {
                    const data = await res.json();
                    setItems(data.items || []);
                }
            } catch (error) {
                console.error("Failed to load gallery:", error);
            }
        };
        fetchGallery();
    }, []);

    // 대체 이미지 맵핑 파일 (public/Section E/ 폴더 기준)
    const FALLBACK_MAP: Record<string, string> = {
        "Irezumi": "irezumi.png",
        "Old School": "oldschool.png",
        "Tribal": "tribal.png",
        "Black & Grey": "black-and-gray.png",
        "Blackwork": "blackwork.png",
        "Oriental Art": "oriental art.png",
        "Watercolor": "watercolor.png",
        "Illustration": "illustration.png",
        "Mandala": "mandala.png",
        "Sak Yant": "sak-yant.png",
        "Lettering": "lettering.png",
        "ETC.": "etc.png",
    };

    // 유틸리티 함수: 장르별 이미지를 가져와 중복을 최소화하여 반환
    const getImagesForGenres = (genreList: string[]) => {
        const realImages = items.filter(item => genreList.includes(item.genre));
        let result = [...realImages];

        const MIN_REQUIRED = 6;

        // 1. 등록된 갤러리 이미지가 부족할 경우 해당 장르의 대체 이미지를 채움
        if (result.length < MIN_REQUIRED) {
            genreList.forEach(genre => {
                const fallbackFilename = FALLBACK_MAP[genre] || "etc.png";
                const fallbackId = `fallback-${genre}`;

                if (!result.find(item => item.id === fallbackId)) {
                    result.push({
                        id: fallbackId,
                        genre: genre,
                        imageUrl: `/Section E/${fallbackFilename}`,
                    });
                }
            });
        }

        // 2. 대체 이미지까지 넣었는데도 모자른 경우에 한하여 묶음 통째 복제 처리 (스크롤 끊김 방지용)
        let displayList = [...result];
        while (displayList.length > 0 && displayList.length < MIN_REQUIRED) {
            displayList = [...displayList, ...result];
        }

        return displayList.sort(() => Math.random() - 0.5);
    };

    // Row definitions based on requirements
    // 화면 크기별 줄 구성 및 각 줄별 노출 장르, 스크롤 속도, 스크롤 방향 설정 캐싱 (Mobile)
    const rowsMobile = useMemo(() => [
        { genres: ["Illustration", "ETC."], speed: "20s", dir: "left" as const },
        { genres: ["Irezumi", "Old School"], speed: "10s", dir: "right" as const },
        { genres: ["Black & Grey", "Blackwork", "Tribal"], speed: "30s", dir: "left" as const },
        { genres: ["Oriental Art", "Watercolor"], speed: "25s", dir: "right" as const },
        { genres: ["Mandala", "Sak Yant", "Lettering"], speed: "15s", dir: "left" as const },
    ], []);

    // 화면 크기별 줄 구성 캐싱 (Tablet)
    const rowsTablet = useMemo(() => [
        { genres: ["Irezumi", "Old School", "Sak Yant", "ETC."], speed: "15s", dir: "left" as const },
        { genres: ["Black & Grey", "Blackwork", "Tribal", "Lettering"], speed: "20s", dir: "right" as const },
        { genres: ["Oriental Art", "Watercolor", "Illustration", "Mandala"], speed: "10s", dir: "left" as const },
    ], []);

    // 화면 크기별 줄 구성 캐싱 (Desktop)
    const rowsDesktop = useMemo(() => [
        { genres: ["Oriental Art", "Watercolor", "Illustration"], speed: "200s", dir: "left" as const },
        { genres: ["Black & Grey", "Blackwork", "Mandala"], speed: "300s", dir: "right" as const },
        { genres: ["Irezumi", "Old School", "Tribal"], speed: "350s", dir: "left" as const },
        { genres: ["Sak Yant", "Lettering", "ETC."], speed: "250s", dir: "right" as const },
    ], []);

    // 서버 사이드 렌더링 시 빈 컨테이너 반환 (Hydration 불일치 방지)
    if (!mounted) return <section id="section-b" className="bg-transparent h-screen w-full" />;

    return (
        <section id="section-b" className="bg-transparent h-screen w-full flex flex-col overflow-hidden pointer-events-none select-none">
            {/* Mobile/sm View (5 rows) */}
            {/* 모바일 화면에서는 5줄 형태의 마키 컴포넌트를 렌더링 */}
            <div className="flex md:hidden flex-col h-full gap-0.5 py-0.5">
                {rowsMobile.map((row, idx) => (
                    <div key={`m-${idx}`} className="flex-1 min-h-0 py-0.5">
                        <MarqueeRow images={getImagesForGenres(row.genres)} speed={row.speed} direction={row.dir} />
                    </div>
                ))}
            </div>

            {/* md/lg View (3 rows) */}
            {/* 태블릿 및 일반 데스크탑(중형) 화면에서는 3줄 형태의 마키 컴포넌트를 렌더링 */}
            <div className="hidden md:flex xl:hidden flex-col h-full gap-1 py-1">
                {rowsTablet.map((row, idx) => (
                    <div key={`t-${idx}`} className="flex-1 min-h-0 py-1">
                        <MarqueeRow images={getImagesForGenres(row.genres)} speed={row.speed} direction={row.dir} />
                    </div>
                ))}
            </div>

            {/* xl/2xl+ View (4 rows) */}
            {/* 대형 데스크탑 화면에서는 4줄 형태의 마키 컴포넌트를 렌더링 */}
            <div className="hidden xl:flex flex-col h-full gap-1.5 py-1.5">
                {rowsDesktop.map((row, idx) => (
                    <div key={`d-${idx}`} className="flex-1 min-h-0 py-1">
                        <MarqueeRow images={getImagesForGenres(row.genres)} speed={row.speed} direction={row.dir} />
                    </div>
                ))}
            </div>
        </section>
    );
}

// 서브 컴포넌트 요약: 무한 반복되는 단일 가로줄 (마키 슬라이드) 역할을 합니다.
function MarqueeRow({ images, speed, direction }: { images: any[], speed: string, direction: 'left' | 'right' }) {
    // 끊김 없는 루프(Seamless Loop) 동작을 보장하기 위해 이미지 세트를 다시 한 번 전체 복제(Double Duplication)
    const displayImages = [...images, ...images];

    return (
        <div className="relative flex whitespace-nowrap overflow-hidden h-full">
            <div
                className={`flex h-full gap-2 md:gap-4 ${direction === 'left' ? 'animate-marquee-left' : 'animate-marquee-right'}`}
                style={{ animationDuration: speed }}
            >
                {/* 복제된 이미지 목록을 돌며 각각 하나씩 Image 태그로 매핑 출력 */}
                {displayImages.map((item, i) => (
                    <div
                        key={`${item.id}-${i}`}
                        // grayscale 효과 및 border를 주어 포트폴리오 이미지의 이질감을 줄이고 무드 통일
                        className="h-full aspect-[4/5] shrink-0 relative rounded-lg overflow-hidden border border-white/10 shadow-2xl grayscale-[0.3]"
                    >
                        <Image
                            src={item.imageUrl}
                            alt={item.genre}
                            fill
                            className="object-cover"
                            sizes="(max-width: 768px) 25vh, 35vh"
                        />
                        {/* 이미지 위에 덮이는 약간의 검은색 반투명 오버레이 */}
                        <div className="absolute inset-0 bg-black/10" />
                    </div>
                ))}
            </div>
        </div>
    );
}