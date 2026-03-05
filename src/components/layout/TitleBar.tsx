// 파일 요약: 내비게이션 바 로고 영역(홈으로 이동하는 버튼).

import Link from "next/link";

// 컴포넌트 요약: 모든 페이지의 좌측 상단 최상단 요소로 렌더링되며, 클릭 시 메인 페이지("/")로 반환하는 스튜디오 사명 로고 버튼 역할을 합니다.
export default function TitleBar() {
    return (
        <Link href="/" className="w-[170px] h-[100px] sm:w-[170px] sm:h-[100px] md:w-[325px] md:h-[120px] bg-gray-400 shrink-0 pointer-events-auto flex flex-col items-center justify-center hover:bg-gray-500 transition-colors cursor-pointer">
            <span className="text-white font-bold text-2xl leading-tight">Flying</span>
            <span className="text-white font-bold text-2xl leading-tight">Studio</span>
        </Link>
    );
}
