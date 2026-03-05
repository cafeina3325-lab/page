"use client";

import React from "react";

interface ReviewDetailModalProps {
    isOpen: boolean;
    review: Record<string, any> | null;
    onClose: () => void;
    onDeleteSuccess?: () => void; // 삭제 완료 후 목록 갱신용
}

export default function ReviewDetailModal({ isOpen, review, onClose, onDeleteSuccess }: ReviewDetailModalProps) {
    const [isDeleting, setIsDeleting] = React.useState(false);
    const [deletePassword, setDeletePassword] = React.useState("");
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    // 수정 관련 상태
    const [isVerifyingPassword, setIsVerifyingPassword] = React.useState(false);
    const [verifyPassword, setVerifyPassword] = React.useState("");
    const [isEditing, setIsEditing] = React.useState(false);
    const [editContent, setEditContent] = React.useState("");
    const [editRating, setEditRating] = React.useState(5);
    const [editGenre, setEditGenre] = React.useState("");
    const [editPassword, setEditPassword] = React.useState("");
    const [editPhone, setEditPhone] = React.useState("");
    const [editName, setEditName] = React.useState("");
    const [editIsAnonymous, setEditIsAnonymous] = React.useState(false);
    const [editImagePreview, setEditImagePreview] = React.useState<string | null>(null);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    // 익명 마스킹 헬퍼
    const displayMaskedName = (originalName: string) => {
        if (!originalName) return "";
        if (originalName.length === 1) return originalName + "*";
        return originalName.substring(0, 1) + "*".repeat(originalName.length - 1);
    };

    // 모달이 닫히거나 리뷰가 바뀔 때 상태 초기화
    React.useEffect(() => {
        setIsDeleting(false);
        setDeletePassword("");
        setIsSubmitting(false);
        setIsEditing(false);
        setIsVerifyingPassword(false);
        setVerifyPassword("");

        if (review) {
            setEditContent(review.content || "");
            setEditRating(review.rating || 5);
            setEditGenre(review.genre || "");
            setEditPassword("");
            setEditPhone(review.phone || "");
            setEditName(review.originalName || review.name || "");
            setEditIsAnonymous(review.originalName ? review.name !== review.originalName : false);
            setEditImagePreview(review.imageUrl || null);
        }
    }, [isOpen, review]);

    if (!isOpen || !review) return null;

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setEditImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleDelete = async () => {
        if (!deletePassword) {
            alert("삭제용 비밀번호를 입력해주세요.");
            return;
        }

        if (review.password !== deletePassword) {
            alert("비밀번호가 일치하지 않습니다.");
            return;
        }

        if (!window.confirm("정말 이 리뷰를 삭제하시겠습니까?")) return;

        setIsSubmitting(true);
        try {
            const res = await fetch(`/api/reviews?id=${review.id}`, {
                method: "DELETE",
            });

            if (res.ok) {
                alert("리뷰가 정상적으로 삭제되었습니다.");
                onClose();
                if (onDeleteSuccess) onDeleteSuccess();
            } else {
                const err = await res.json();
                alert(`삭제 실패: ${err.error || "알 수 없는 오류"}`);
            }
        } catch (error) {
            console.error("Delete Review Error:", error);
            alert("서버 연결에 실패했습니다.");
        } finally {
            setIsSubmitting(false);
        }
    };

    // 비밀번호 인증 후 수정 모드 진입
    const handleVerifyPassword = () => {
        if (!verifyPassword) {
            alert("비밀번호를 입력해주세요.");
            return;
        }
        if (review.password !== verifyPassword) {
            alert("비밀번호가 일치하지 않습니다.");
            return;
        }
        setEditPassword(verifyPassword);
        setIsVerifyingPassword(false);
        setIsEditing(true);
    };

    const handleUpdate = async () => {
        setIsSubmitting(true);
        const finalName = editIsAnonymous ? displayMaskedName(editName) : editName;
        try {
            const res = await fetch("/api/reviews", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: review.id,
                    name: finalName,
                    originalName: editName,
                    phone: editPhone,
                    content: editContent,
                    rating: editRating,
                    genre: editGenre,
                    password: editPassword,
                    image: editImagePreview !== review.imageUrl ? editImagePreview : undefined
                }),
            });

            if (res.ok) {
                alert("리뷰가 성공적으로 수정되었습니다.");
                setIsEditing(false);
                onClose();
                if (onDeleteSuccess) onDeleteSuccess(); // 목록 갱신 트리거 공유
            } else {
                const err = await res.json();
                alert(`수정 실패: ${err.error || "알 수 없는 오류"}`);
            }
        } catch (error) {
            console.error("Update Review Error:", error);
            alert("서버 연결에 실패했습니다.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            {/* 오버레이 (클릭 시 닫힘) */}
            <div
                className="absolute inset-0 bg-black/80 backdrop-blur-sm cursor-pointer"
                onClick={onClose}
            />

            {/* 모달 창 본체 */}
            <div
                className="relative w-full max-w-2xl bg-[#1a1412] border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]"
                onClick={(e) => e.stopPropagation()}
            >
                {/* 닫기 버튼 */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 z-10 p-2 bg-black/40 rounded-full text-white/50 hover:text-white transition-colors"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>

                {/* 이미지 영역 */}
                {(isEditing || review.imageUrl) && (
                    <div className="w-full h-[40vh] md:h-[50vh] bg-black/50 overflow-hidden flex-shrink-0 relative">
                        {isEditing ? (
                            <div
                                onClick={() => fileInputRef.current?.click()}
                                className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-colors group"
                            >
                                {editImagePreview ? (
                                    <>
                                        <img
                                            src={editImagePreview}
                                            alt="preview"
                                            className="w-full h-full object-contain"
                                        />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                            <span className="text-white text-sm font-bold">이미지 변경</span>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-white/20 mb-2">
                                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                                            <circle cx="8.5" cy="8.5" r="1.5"></circle>
                                            <polyline points="21 15 16 10 5 21"></polyline>
                                        </svg>
                                        <span className="text-white/40 text-sm">클릭하여 이미지 추가</span>
                                    </>
                                )}
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleImageChange}
                                    accept="image/*"
                                    className="hidden"
                                />
                            </div>
                        ) : (
                            <img
                                src={review.imageUrl}
                                alt="review image"
                                className="w-full h-full object-contain"
                            />
                        )}
                    </div>
                )}

                {/* 내용 영역 */}
                <div className="p-6 sm:p-8 overflow-y-auto">
                    {/* 상단 정보 영역 (이름/ID & 장르) */}
                    <div className="flex items-start justify-between mb-6 pb-4 border-b border-white/10">
                        {/* 좌측 상단: 이름 아래 아이디 */}
                        <div>
                            {isEditing ? (
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="text"
                                            value={editName}
                                            onChange={(e) => setEditName(e.target.value)}
                                            className="px-2 py-1 bg-black/40 border border-white/10 rounded text-[#F3EBE1] font-bold text-lg focus:outline-none focus:border-red-900/50 w-32"
                                        />
                                        <div className="flex items-center gap-1 px-2 py-1 bg-black/40 border border-white/10 rounded">
                                            <input
                                                type="checkbox"
                                                id="edit-anonymous"
                                                checked={editIsAnonymous}
                                                onChange={(e) => setEditIsAnonymous(e.target.checked)}
                                                className="w-3 h-3 accent-red-900"
                                            />
                                            <label htmlFor="edit-anonymous" className="text-xs text-white/80 cursor-pointer select-none">익명</label>
                                        </div>
                                    </div>
                                    {editIsAnonymous && editName && (
                                        <p className="text-[10px] text-red-400/80">&apos;{displayMaskedName(editName)}&apos; 님으로 표시</p>
                                    )}
                                    <input
                                        type="tel"
                                        value={editPhone}
                                        onChange={(e) => {
                                            const raw = e.target.value.replace(/[^0-9]/g, "");
                                            let formatted = raw;
                                            if (raw.length > 3 && raw.length <= 7) {
                                                formatted = `${raw.slice(0, 3)}-${raw.slice(3)}`;
                                            } else if (raw.length > 7) {
                                                formatted = `${raw.slice(0, 3)}-${raw.slice(3, 7)}-${raw.slice(7, 11)}`;
                                            }
                                            setEditPhone(formatted);
                                        }}
                                        placeholder="010-0000-0000"
                                        maxLength={13}
                                        className="px-2 py-1 bg-black/40 border border-white/10 rounded text-sm text-white focus:outline-none focus:border-red-900/50 w-40 font-mono"
                                    />
                                </div>
                            ) : (
                                <>
                                    <div className="text-[#F3EBE1] font-bold text-xl mb-1">
                                        {review.name}
                                    </div>
                                    {review.reviewId && (
                                        <button
                                            onClick={() => {
                                                const event = new CustomEvent('openContactOverlay', {
                                                    detail: { reviewId: review.reviewId }
                                                });
                                                window.dispatchEvent(event);
                                                onClose();
                                            }}
                                            className="text-xs text-gray-500 font-mono hover:text-[#E5D9D2] hover:underline transition-colors flex items-center gap-1 group"
                                            title="클릭 시 이 리뷰를 참고하여 예약 폼을 엽니다"
                                        >
                                            <span>ID: {review.reviewId}</span>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-0 group-hover:opacity-100 transition-opacity">
                                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                                            </svg>
                                        </button>
                                    )}
                                </>
                            )}
                        </div>

                        {/* 우측 상단: 장르 */}
                        <div className="text-right">
                            {isEditing ? (
                                <select
                                    value={editGenre}
                                    onChange={(e) => setEditGenre(e.target.value)}
                                    className="bg-black/40 border border-white/10 rounded px-2 py-1 text-sm text-white focus:outline-none focus:border-red-900/50"
                                >
                                    <option value="">장르 선택</option>
                                    <option value="Irezumi">Irezumi</option>
                                    <option value="Old School">Old School</option>
                                    <option value="Tribal">Tribal</option>
                                    <option value="Black & Grey">Black & Grey</option>
                                    <option value="Blackwork">Blackwork</option>
                                    <option value="Oriental Art">Oriental Art</option>
                                    <option value="Watercolor">Watercolor</option>
                                    <option value="Illustration">Illustration</option>
                                    <option value="Mandala">Mandala</option>
                                    <option value="Sak Yant">Sak Yant</option>
                                    <option value="Lettering">Lettering</option>
                                    <option value="ETC.">ETC.</option>
                                </select>
                            ) : (
                                <span className="inline-block px-3 py-1 bg-white/5 border border-white/10 rounded-full text-gray-400 text-xs font-medium tracking-wide">
                                    {review.genre || "비지정 장르"}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* 본문 텍스트 (그대로 유지) */}
                    <div className="mb-10 min-h-[100px]">
                        {isEditing ? (
                            <textarea
                                value={editContent}
                                onChange={(e) => setEditContent(e.target.value)}
                                rows={6}
                                className="w-full bg-black/40 border border-white/10 rounded-lg p-4 text-gray-200 focus:outline-none focus:border-red-900/50 resize-none font-handwriting text-lg"
                            />
                        ) : (
                            <p className="text-gray-200 text-lg sm:text-xl leading-relaxed whitespace-pre-wrap font-handwriting">
                                &ldquo;{review.content}&rdquo;
                            </p>
                        )}
                    </div>

                    {/* 하단 정보 및 작업 버튼 (별점 & 날짜 우측 하단) */}
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between pt-6 border-t border-white/5 gap-6">
                        {/* 작업 버튼 그룹 (좌측 하단 배치) */}
                        <div className="flex items-center gap-2">
                            {isEditing ? (
                                <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-4">
                                    <button
                                        onClick={handleUpdate}
                                        disabled={isSubmitting}
                                        className="px-4 py-2 bg-red-900/80 text-white text-sm rounded hover:bg-red-800 transition-colors disabled:opacity-50"
                                    >
                                        저장
                                    </button>
                                    <button
                                        onClick={() => setIsEditing(false)}
                                        disabled={isSubmitting}
                                        className="px-4 py-2 bg-gray-800 text-white text-sm rounded hover:bg-gray-700 transition-colors"
                                    >
                                        취소
                                    </button>
                                </div>
                            ) : isVerifyingPassword ? (
                                <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-4">
                                    <input
                                        type="password"
                                        placeholder="비밀번호 입력"
                                        value={verifyPassword}
                                        onChange={(e) => setVerifyPassword(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleVerifyPassword()}
                                        className="w-28 sm:w-36 px-3 py-1.5 bg-black/40 border border-white/10 rounded text-sm text-white focus:outline-none focus:border-red-900/50"
                                        autoFocus
                                    />
                                    <button
                                        onClick={handleVerifyPassword}
                                        className="px-4 py-2 bg-red-900/80 text-white text-sm rounded hover:bg-red-800 transition-colors"
                                    >
                                        확인
                                    </button>
                                    <button
                                        onClick={() => { setIsVerifyingPassword(false); setVerifyPassword(""); }}
                                        className="px-4 py-2 bg-gray-800 text-white text-sm rounded hover:bg-gray-700 transition-colors"
                                    >
                                        취소
                                    </button>
                                </div>
                            ) : isDeleting ? (
                                <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-4">
                                    <input
                                        type="password"
                                        placeholder="비밀번호"
                                        value={deletePassword}
                                        onChange={(e) => setDeletePassword(e.target.value)}
                                        className="w-24 sm:w-32 px-3 py-1.5 bg-black/40 border border-red-900/50 rounded text-sm text-white focus:outline-none focus:border-red-500"
                                    />
                                    <button
                                        onClick={handleDelete}
                                        disabled={isSubmitting}
                                        className="px-3 py-1.5 bg-red-900 text-white text-sm rounded hover:bg-red-800 transition-colors disabled:opacity-50"
                                    >
                                        삭제
                                    </button>
                                    <button
                                        onClick={() => setIsDeleting(false)}
                                        disabled={isSubmitting}
                                        className="px-3 py-1.5 bg-gray-800 text-white text-sm rounded hover:bg-gray-700 transition-colors"
                                    >
                                        취소
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <button
                                        onClick={() => setIsVerifyingPassword(true)}
                                        className="px-4 py-2 border border-white/20 text-white/80 rounded hover:bg-white/10 hover:text-white transition-colors text-sm font-medium"
                                    >
                                        수정
                                    </button>
                                    <button
                                        onClick={() => setIsDeleting(true)}
                                        className="px-4 py-2 bg-red-950/40 border border-red-900/40 text-red-200 rounded hover:bg-red-900 hover:text-white transition-colors text-sm font-medium"
                                    >
                                        삭제
                                    </button>
                                </>
                            )}
                        </div>

                        {/* 우측 하단: 별점 아래 작성일시 */}
                        <div className="flex flex-col items-end gap-2">
                            {/* 별점 */}
                            <div className="flex items-center gap-0.5">
                                {Array.from({ length: 5 }).map((_, i) => (
                                    <button
                                        key={i}
                                        type="button"
                                        disabled={!isEditing}
                                        onClick={() => setEditRating(i + 1)}
                                        className={`${isEditing ? "cursor-pointer" : "cursor-default"}`}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill={i < (isEditing ? editRating : review.rating) ? "#eab308" : "none"} stroke={i < (isEditing ? editRating : review.rating) ? "#eab308" : "#4b5563"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                                        </svg>
                                    </button>
                                ))}
                            </div>
                            {/* 작성일시 */}
                            <div className="text-gray-500 text-xs font-medium">
                                {new Date(review.createdAt).toLocaleString('ko-KR', {
                                    year: 'numeric',
                                    month: '2-digit',
                                    day: '2-digit',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
