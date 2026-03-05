// 파일 요약: 고객들의 리뷰(이용 후기)를 가로 스크롤 카드(폴라로이드 스타일) 형태로 나열하는 테스트모니얼 섹션입니다.

"use client";

import { useState, useEffect } from "react";
import ReviewModal from "../modals/ReviewModal";
import ReviewDetailModal from "../modals/ReviewDetailModal";

// 컴포넌트 요약: 폴라로이드 사진처럼 살짝 기울어진 리뷰 카드들을 나열하며 스크롤 스냅 뷰를 제공하는 영역입니다.
export default function SectionE() {
    const [isReviewOpen, setIsReviewOpen] = useState(false);
    const [reviews, setReviews] = useState<any[]>([]);

    // 상세 모달 상태
    const [selectedReview, setSelectedReview] = useState<any | null>(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);

    const openDetailModal = (review: any) => {
        setSelectedReview(review);
        setIsDetailOpen(true);
    };

    const fetchReviews = async () => {
        try {
            const res = await fetch("/api/reviews");
            if (res.ok) {
                const data = await res.json();
                setReviews(data.reviews || []);
            }
        } catch (error) {
            console.error("Failed to fetch reviews:", error);
        }
    };

    useEffect(() => {
        fetchReviews();
    }, []);

    return (
        <section className="py-20 bg-[#0A0706] w-full overflow-hidden border-t border-white/5">
            <div className="container mx-auto px-6 mb-12">
                <h2 className="text-3xl font-bold text-center text-[#F3EBE1]">Testimonials</h2>
            </div>

            {/* Horizontal Scroll Container */}
            {/* 가로 방향 끝에서 끝으로 스와이프/스크롤 이동하며 스냅 포인트에 자석처럼 붙는 리스트 레이아웃 */}
            <div className="flex overflow-x-auto pb-10 px-6 gap-8 snap-x snap-mandatory scrollbar-hide">
                {reviews.length > 0 ? reviews.map((item) => (
                    <div
                        key={item.id}
                        onClick={() => openDetailModal(item)}
                        // 기본적으로 카드가 1도 돌아가있어("rotate-1") 폴라로이드처럼 보이며, 마우스 호버 시 똑바로 돌아옴("hover:rotate-0")
                        className="flex-shrink-0 w-[280px] sm:w-[320px] bg-[#150E0C] border border-white/10 p-4 shadow-xl transform rotate-1 hover:rotate-0 transition-all duration-300 snap-center rounded-lg cursor-pointer hover:shadow-2xl hover:border-white/20 flex flex-col"
                    >
                        {/* 1. 이미지 (있을 경우에만 최상단) */}
                        {item.imageUrl && (
                            <div className="w-full h-[200px] mb-4 bg-white/5 rounded overflow-hidden flex-shrink-0">
                                <img src={item.imageUrl} alt="review detail" className="w-full h-full object-cover" />
                            </div>
                        )}

                        {/* 2. 장르 (좌) / 별점 (우) */}
                        <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2">
                            <span className="text-gray-400 font-medium text-sm">
                                {item.genre || "비지정 장르"}
                            </span>
                            <div className="flex items-center gap-1">
                                {Array.from({ length: 5 }).map((_, i) => (
                                    <svg key={i} xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill={i < item.rating ? "#eab308" : "none"} stroke={i < item.rating ? "#eab308" : "#4b5563"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mx-[1px]">
                                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                                    </svg>
                                ))}
                            </div>
                        </div>

                        {/* 3. 본문 내용 */}
                        <div className="mb-4 flex-1">
                            <p className="text-[#F3EBE1] font-handwriting text-lg italic line-clamp-3 word-keep-all leading-relaxed">
                                &ldquo;{item.content}&rdquo;
                            </p>
                        </div>

                        {/* 4. 고객명 (좌) / 작성시간 (우) */}
                        <div className="flex items-center justify-between mt-auto pt-3 border-t border-white/5">
                            <span className="text-[#D4C4BD] font-bold text-sm">{item.name}</span>
                            <span className="text-gray-600 text-xs">
                                {new Date(item.createdAt).toLocaleDateString()}
                            </span>
                        </div>
                    </div>
                )) : (
                    <div className="w-full text-center text-gray-500 py-10">아직 작성된 리뷰가 없습니다. 첫 리뷰를 남겨주세요!</div>
                )}
            </div>

            {/* 리뷰 작성 버튼 */}
            <div className="container mx-auto px-6 flex justify-end mt-4">
                <button
                    onClick={() => setIsReviewOpen(true)}
                    className="px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/10 hover:border-white/30 text-[#F3EBE1] font-bold rounded-lg transition-all backdrop-blur-sm flex items-center gap-2"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                    리뷰 작성
                </button>
            </div>

            <ReviewModal isOpen={isReviewOpen} onClose={() => setIsReviewOpen(false)} onSuccess={fetchReviews} />
            <ReviewDetailModal
                isOpen={isDetailOpen}
                review={selectedReview}
                onClose={() => setIsDetailOpen(false)}
                onDeleteSuccess={fetchReviews}
            />
        </section>
    );
}
