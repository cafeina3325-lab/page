"use client";

import { useState, useRef } from "react";

interface ReviewModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void; // 리뷰 등록 성공 시 부모가 받는 이벤트
}

const GENRES = [
    "Irezumi",
    "Old School",
    "Tribal",
    "Black & Grey",
    "Blackwork",
    "Oriental Art",
    "Watercolor",
    "Illustration",
    "Mandala",
    "Sak Yant",
    "Lettering",
    "ETC.",
];

export default function ReviewModal({ isOpen, onClose, onSuccess }: ReviewModalProps) {
    const [name, setName] = useState("");
    const [isAnonymous, setIsAnonymous] = useState(false);
    const [password, setPassword] = useState("");
    const [phone, setPhone] = useState("");
    const [rating, setRating] = useState(5);
    const [genre, setGenre] = useState("");
    const [content, setContent] = useState("");
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    if (!isOpen) return null;

    // 이름 익명 전환 핸들러 (성만 남기고 나머지 * 마스킹)
    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setName(e.target.value);
    };

    const displayMastedName = (originalName: string) => {
        if (!originalName) return "";
        if (originalName.length === 1) return originalName + "*";
        const firstLetter = originalName.substring(0, 1);
        const maskedLength = originalName.length - 1;
        return firstLetter + "*".repeat(maskedLength);
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        // 최종 전송할 폼 데이터 (실제 API 연동 시 활용 예정)
        const formData = {
            name: isAnonymous ? displayMastedName(name) : name,
            originalName: name, // 관리자 페이지용 원본 이름
            password,
            phone,
            rating,
            genre,
            content,
            image: imagePreview, // base64 형태 그대로 또는 null
        };

        try {
            const res = await fetch("/api/reviews", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                alert("소중한 리뷰가 즉시 게시되었습니다!");

                // 폼 초기화 및 닫기
                setName("");
                setIsAnonymous(false);
                setPassword("");
                setPhone("");
                setRating(5);
                setGenre("");
                setContent("");
                setImagePreview(null);

                onClose();
                if (onSuccess) onSuccess(); // 부모 컴포넌트 목록 강제 리프레시 용도
            } else {
                const err = await res.json();
                alert(`오류: ${err.error || "리뷰 등록을 실패했습니다."}`);
            }
        } catch (error) {
            console.error("Submit Error:", error);
            alert("서버 연결에 실패했습니다.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* 배경 오버레이 (클릭 시 닫힘) */}
            <div
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* 모달 컨텐츠 */}
            <div className="relative w-full max-w-lg bg-[#1a1412] border border-white/10 rounded-2xl shadow-2xl p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-300">
                {/* 닫기 버튼 */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 text-white/50 hover:text-white transition-colors"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>

                <h2 className="text-2xl font-light text-white mb-6 font-libre">
                    Write a Review
                </h2>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* 1. 이름 및 익명 */}
                    <div className="space-y-2">
                        <label className="text-sm text-gray-400">Name <span className="text-red-400">*</span></label>
                        <div className="flex items-center gap-3">
                            <input
                                type="text"
                                required
                                value={name}
                                onChange={handleNameChange}
                                placeholder="Your Name"
                                className="flex-1 px-4 py-3 bg-black/40 border border-white/10 rounded-lg text-white focus:outline-none focus:border-red-900/50 transition-colors"
                            />
                            <div className="flex items-center gap-2 px-3 py-3 bg-black/40 border border-white/10 rounded-lg shrink-0">
                                <input
                                    type="checkbox"
                                    id="anonymous"
                                    checked={isAnonymous}
                                    onChange={(e) => setIsAnonymous(e.target.checked)}
                                    className="w-4 h-4 accent-red-900"
                                />
                                <label htmlFor="anonymous" className="text-sm text-white/80 cursor-pointer select-none">
                                    익명
                                </label>
                            </div>
                        </div>
                        {/* 익명 미리보기 안내 */}
                        {isAnonymous && name && (
                            <p className="text-xs text-red-400/80 pl-1">
                                리뷰에는 &apos;{displayMastedName(name)}&apos; 님으로 표시됩니다.
                            </p>
                        )}
                    </div>

                    {/* 2. 전화번호 (선택) */}
                    <div className="space-y-2">
                        <label className="text-sm text-gray-400 flex items-center justify-between">
                            <span>Phone</span>
                            <span className="text-xs text-gray-500">선택사항 · 관리자 확인 및 수정 시 표시</span>
                        </label>
                        <input
                            type="tel"
                            value={phone}
                            onChange={(e) => {
                                const raw = e.target.value.replace(/[^0-9]/g, "");
                                let formatted = raw;
                                if (raw.length > 3 && raw.length <= 7) {
                                    formatted = `${raw.slice(0, 3)}-${raw.slice(3)}`;
                                } else if (raw.length > 7) {
                                    formatted = `${raw.slice(0, 3)}-${raw.slice(3, 7)}-${raw.slice(7, 11)}`;
                                }
                                setPhone(formatted);
                            }}
                            placeholder="010-0000-0000"
                            maxLength={13}
                            className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-lg text-white focus:outline-none focus:border-red-900/50 transition-colors"
                        />
                    </div>

                    {/* 3. 비밀번호 (필수) */}
                    <div className="space-y-2">
                        <label className="text-sm text-gray-400 flex items-center justify-between">
                            <span>Password <span className="text-red-400">*</span></span>
                            <span className="text-xs text-gray-500">수정 및 삭제 시 보호용</span>
                        </label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="비밀번호 4자리 이상"
                            className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-lg text-white focus:outline-none focus:border-red-900/50 transition-colors"
                        />
                    </div>

                    {/* 4. 이미지 첨부 (선택) */}
                    <div className="space-y-2">
                        <label className="text-sm text-gray-400">Tattoo Photo <span className="text-xs text-gray-500 ml-1">선택사항</span></label>
                        <div
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full h-32 border-2 border-dashed border-white/10 rounded-lg bg-black/20 flex flex-col items-center justify-center cursor-pointer hover:border-red-900/50 transition-colors overflow-hidden group relative"
                        >
                            {imagePreview ? (
                                <>
                                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                        <span className="text-white text-sm">사진 변경</span>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white/40 mb-2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                                    <span className="text-sm text-white/40">클릭하여 이미지 업로드</span>
                                </>
                            )}
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleImageUpload}
                                accept="image/*"
                                className="hidden"
                            />
                        </div>
                    </div>

                    {/* 5. 장르 (선택) */}
                    <div className="space-y-2">
                        <label className="text-sm text-gray-400">Genre <span className="text-xs text-gray-500 ml-1">선택사항</span></label>
                        <select
                            value={genre}
                            onChange={(e) => setGenre(e.target.value)}
                            className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-lg text-white focus:outline-none focus:border-red-900/50 transition-colors"
                        >
                            <option value="" className="bg-[#1a1412] text-white/50">선택하지 않음</option>
                            {GENRES.map(g => (
                                <option key={g} value={g} className="bg-[#1a1412]">{g}</option>
                            ))}
                        </select>
                    </div>

                    {/* 6. 텍스트 내용 (선택) */}
                    <div className="space-y-2">
                        <label className="text-sm text-gray-400">Review <span className="text-xs text-gray-500 ml-1">선택사항</span></label>
                        <textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="멋진 타투 경험을 공유해주세요!"
                            rows={4}
                            className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-lg text-white focus:outline-none focus:border-red-900/50 transition-colors resize-none"
                        />
                    </div>

                    {/* 7. 별점 (필수) */}
                    <div className="space-y-2">
                        <label className="text-sm text-gray-400">Rating <span className="text-red-400">*</span></label>
                        <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRating(star)}
                                    className={`p-1 transition-colors ${star <= rating ? "text-yellow-500" : "text-white/20 hover:text-white/40"
                                        }`}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill={star <= rating ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                                    </svg>
                                </button>
                            ))}
                            <span className="ml-3 text-sm text-yellow-500/90 font-medium">
                                {rating} Points
                            </span>
                        </div>
                    </div>

                    {/* 제출 버튼 */}
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className={`w-full py-4 bg-gradient-to-r from-red-950 to-[#1a0f0c] border border-red-900/30 text-white rounded-lg hover:from-red-900 hover:to-[#2a1814] hover:shadow-[0_0_20px_rgba(153,27,27,0.4)] transition-all font-medium ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        {isSubmitting ? '게시 중...' : 'Submit Review'}
                    </button>
                </form>
            </div>
        </div>
    );
}
