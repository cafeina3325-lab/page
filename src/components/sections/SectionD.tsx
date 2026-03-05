// 파일 요약: 스튜디오의 핵심 철학(Philosophy)과 강점을 텍스트 및 카드 레이아웃으로 보여주는 섹션입니다.

import Link from "next/link";

// 정적 데이터: 스튜디오만의 3가지 핵심 강점을 요약한 더미 데이터 배열입니다.
const CARDS = [
    {
        title: "Precision",
        desc: "1mm 단위의 섬세한 작업",
    },
    {
        title: "Creativity",
        desc: "다양한 장르의 전문성",
    },
    {
        title: "Trust",
        desc: "1000+ 만족고객",
    },
];

// 컴포넌트 요약: 좌측에는 철학을 담은 소개 문구 및 About 페이지 이동 버튼, 우측에는 3개의 특징 카드가 나열된 영역을 렌더링합니다.
export default function SectionD() {
    return (
        <section className="py-20 bg-[#1C1310] w-full border-t border-white/5">
            <div className="container mx-auto px-6">
                {/* 좌우 나눔 배열인 flex 레이아웃 박스 (모바일에서는 세로로 스택됨) */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-12 mb-16">
                    {/* Text Content */}
                    {/* 좌측(혹은 모바일 상단) 텍스트 소개 영역 */}
                    <div className="md:w-1/2">
                        <h2 className="text-3xl font-bold text-[#F3EBE1] mb-6">Our Philosophy</h2>
                        <h3 className="text-xl font-semibold text-[#D4C4BD] mb-4">우리는 피부위에 예술을 새깁니다.</h3>
                        <p className="text-gray-400 leading-relaxed mb-6 whitespace-pre-line">
                            각 작품은 단순한 그림이 아닌, 당신의 이야기를 담은 영원한 캔버스입니다.
                            정밀함과 창의성의 균형, 그리고 고객과의 깊은 소통을 통해 세상에 단 하나뿐인 작품을 만듭니다.
                        </p>
                        {/* 상세 내용이 담긴 About 페이지로 넘어가는 내비게이션 링크 */}
                        <Link href="/about">
                            <button className="px-6 py-3 bg-[#E5D9D2] text-[#1C1310] font-bold rounded hover:bg-white transition">
                                자세히 →
                            </button>
                        </Link>
                    </div>

                    {/* Cards Grid */}
                    {/* 우측(혹은 모바일 하단) 특징 카드 3개를 그리드 레이아웃으로 정렬 */}
                    <div className="md:w-1/2 grid grid-cols-1 sm:grid-cols-3 gap-6">
                        {CARDS.map((card, index) => (
                            <div
                                key={index}
                                // 호버(마우스 올림) 시 살짝 떠오르는 부유 애니메이션 및 밝아지는 효과가 적용된 카드 컴포넌트
                                className="bg-[#150E0C] p-6 rounded-lg shadow-sm border border-white/5 hover:border-white/20 hover:shadow-md hover:-translate-y-1 transition-all duration-300 text-center"
                            >
                                <h4 className="text-lg font-bold text-[#F3EBE1] mb-2">{card.title}</h4>
                                <p className="text-sm text-[#D4C4BD]">{card.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
