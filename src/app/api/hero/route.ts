// Hero 영상 관리 API (로컬 JSON 파일 기반)
// GET: 현재 활성 영상 조회
// POST: 새 영상 로컬 폴더(public/uploads/hero) 업로드
// DELETE: 영상 삭제

import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir, readFile, unlink } from "fs/promises";
import path from "path";

// 영상 메타 정보를 저장할 JSON 파일 경로
const DATA_DIR = path.join(process.cwd(), "data");
const HERO_JSON = path.join(DATA_DIR, "hero.json");

interface HeroVideoData {
    id: number;
    url: string;
    filename: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

// JSON 파일에서 영상 정보 읽기
async function getHeroData(): Promise<HeroVideoData | null> {
    try {
        const raw = await readFile(HERO_JSON, "utf-8");
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

// JSON 파일에 영상 정보 저장
async function saveHeroData(data: HeroVideoData | null): Promise<void> {
    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(HERO_JSON, JSON.stringify(data, null, 2), "utf-8");
}

// GET /api/hero - 활성화된 히어로 영상 조회
export async function GET() {
    try {
        const video = await getHeroData();
        return NextResponse.json({ video: video?.isActive ? video : null });
    } catch (error: any) {
        console.error("Failed to fetch hero video:", error);
        return NextResponse.json({ video: null });
    }
}

// POST /api/hero - 히어로 영상 로컬 업로드
export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const file = formData.get("file") as File;

        if (!file) {
            return NextResponse.json(
                { error: "업로드할 파일이 없습니다." },
                { status: 400 }
            );
        }

        // 1. 파일을 public/uploads/hero에 저장
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
        const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, "");
        const fileName = `${uniqueSuffix}-${safeName}`;

        const uploadDir = path.join(process.cwd(), "public", "uploads", "hero");
        await mkdir(uploadDir, { recursive: true });
        await writeFile(path.join(uploadDir, fileName), buffer);

        const publicUrl = `/uploads/hero/${fileName}`;

        // 2. 기존 영상 데이터와 실제 파일 삭제 (완전 교체)
        const oldData = await getHeroData();
        if (oldData && oldData.url) {
            try {
                // public 폴더 내의 물리적 파일 삭제
                const oldFilePath = path.join(process.cwd(), "public", oldData.url);
                await unlink(oldFilePath);
                console.log("Existing video file deleted:", oldFilePath);
            } catch (unlinkError) {
                console.warn("Could not delete old file (it might not exist):", unlinkError);
            }
        }

        // 3. 새 영상 정보를 JSON에 저장 (기존 데이터가 있더라도 완전히 새로 덮어씀)
        const video: HeroVideoData = {
            id: Date.now(),
            url: publicUrl,
            filename: file.name,
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };

        await saveHeroData(video);

        return NextResponse.json({ video }, { status: 201 });
    } catch (error: any) {
        console.error("Hero video upload error:", error);
        return NextResponse.json(
            { error: `업로드 실패: ${error.message}` },
            { status: 500 }
        );
    }
}

// DELETE /api/hero - 히어로 영상 삭제
export async function DELETE() {
    try {
        const data = await getHeroData();

        // 파일도 삭제
        if (data?.url) {
            try {
                const filePath = path.join(process.cwd(), "public", data.url);
                await unlink(filePath);
            } catch {
                // 파일이 없어도 무시
            }
        }

        await saveHeroData(null);

        return NextResponse.json({ message: "영상이 삭제되었습니다." });
    } catch (error: any) {
        console.error("Failed to delete hero video:", error);
        return NextResponse.json(
            { error: `삭제 실패: ${error.message}` },
            { status: 500 }
        );
    }
}
