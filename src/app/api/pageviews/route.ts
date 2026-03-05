import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const PAGEVIEWS_FILE_PATH = path.join(process.cwd(), "data", "pageviews.json");

interface PageView {
    timestamp: string;
}

function getPageViews(): PageView[] {
    if (!fs.existsSync(PAGEVIEWS_FILE_PATH)) {
        return [];
    }
    const data = fs.readFileSync(PAGEVIEWS_FILE_PATH, "utf-8");
    return JSON.parse(data);
}

function savePageViews(views: PageView[]) {
    const dataDir = path.dirname(PAGEVIEWS_FILE_PATH);
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(PAGEVIEWS_FILE_PATH, JSON.stringify(views, null, 2));
}

// POST: 페이지 조회 기록
export async function POST() {
    try {
        const views = getPageViews();
        views.push({ timestamp: new Date().toISOString() });
        savePageViews(views);
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: "조회수 기록 실패" }, { status: 500 });
    }
}

// GET: 이번 달 조회수 반환
export async function GET() {
    try {
        const views = getPageViews();
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        const monthlyCount = views.filter(v => new Date(v.timestamp) >= startOfMonth).length;

        return NextResponse.json({
            total: views.length,
            monthly: monthlyCount,
            logs: views // 전체 로그 추가 반환
        });
    } catch (error) {
        return NextResponse.json({ error: "조회수 조회 실패" }, { status: 500 });
    }
}
// DELETE: 페이지 조회 기록 초기화
export async function DELETE() {
    try {
        savePageViews([]);
        return NextResponse.json({ success: true, message: "방문 기록이 초기화되었습니다." });
    } catch (error) {
        return NextResponse.json({ error: "방문 기록 초기화 실패" }, { status: 500 });
    }
}
