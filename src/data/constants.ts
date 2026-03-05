// 파일 요약: 프로젝트 전체에서 공통으로 사용되는 상수 데이터(메뉴, 장르, 부위 등)를 중앙 집중적으로 관리합니다.

// 타입: 메뉴 아이템 구조체
export type MenuItem = {
    name: string;
    path: string;
    subItems?: { name: string; path: string; }[];
};

// 정적 데이터: 내비게이션(Nav) 바 및 푸터(Footer)에 공통으로 표시할 메인 메뉴 목록 배열
export const MENU_ITEMS: MenuItem[] = [
    { name: "소개", path: "/about" },
    { name: "이벤트", path: "/event" },
    { name: "갤러리", path: "/gallery" },
    { name: "진행과정", path: "/process" },
    { name: "FAQ", path: "/faq" },
];

// 정적 데이터: 필터링 및 예약, 포트폴리오 관리에 사용되는 타투 장르 목록 배열
export const GENRES = [
    "Irezumi", "Old School", "Tribal", "Black & Grey", "Blackwork",
    "Oriental Art", "Watercolor", "Illustration", "Mandala", "Sak Yant", "Lettering", "ETC."
];

// 정적 데이터: 필터링 및 예약에 사용되는 신체 부위 목록 배열
export const PARTS = [
    "Head", "Face", "Neck", "Shoulder", "Chest",
    "Belly", "Back", "Arm", "Leg", "Hand", "Foot"
];
