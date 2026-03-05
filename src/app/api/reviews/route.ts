import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";

// 저장 경로 설정
const REVIEWS_FILE_PATH = path.join(process.cwd(), "data", "reviews.json");
const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "reviews");

// 헬퍼: 파일 읽기
function getReviews() {
    if (!fs.existsSync(REVIEWS_FILE_PATH)) {
        return [];
    }
    const data = fs.readFileSync(REVIEWS_FILE_PATH, "utf-8");
    return JSON.parse(data);
}

// 헬퍼: 파일 쓰기
function saveReviews(reviews: any[]) {
    // data 디렉토리가 없으면 생성
    const dataDir = path.dirname(REVIEWS_FILE_PATH);
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(REVIEWS_FILE_PATH, JSON.stringify(reviews, null, 2));
}

export async function GET() {
    try {
        const reviews = getReviews();
        // 최신순 정렬
        reviews.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        return NextResponse.json({ reviews });
    } catch (error) {
        console.error("Failed to read reviews:", error);
        return NextResponse.json({ error: "Failed to read reviews" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { name, originalName, password, rating, genre, content, image } = body;

        let imageUrl = null;

        // base64 이미지가 전달된 경우 파일로 저장
        if (image && image.startsWith("data:image")) {
            if (!fs.existsSync(UPLOAD_DIR)) {
                fs.mkdirSync(UPLOAD_DIR, { recursive: true });
            }

            // base64 파싱
            const matches = image.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
            if (matches && matches.length === 3) {
                const extension = matches[1].split("/")[1] || "png";
                const buffer = Buffer.from(matches[2], "base64");
                const filename = `review-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${extension}`;
                const filepath = path.join(UPLOAD_DIR, filename);

                fs.writeFileSync(filepath, buffer);
                imageUrl = `/uploads/reviews/${filename}`;
            }
        }

        const newReview = {
            id: Date.now().toString(),
            reviewId: `RV-${crypto.randomBytes(3).toString('hex').toUpperCase()}`, // 자동 생성 고유 아이디 (수정 불가)
            name,
            originalName: originalName || name, // 원본 이름 저장 (없으면 name 사용)
            password, // 실제 운영 시 단방향 암호화 권장하지만 현재는 직관성을 위해 평문 저장
            phone: body.phone || "",
            rating,
            genre,
            content,
            imageUrl,
            createdAt: new Date().toISOString(),
        };

        const reviews = getReviews();
        reviews.push(newReview);
        saveReviews(reviews);

        return NextResponse.json({ message: "Review created successfully", review: newReview }, { status: 201 });
    } catch (error) {
        console.error("Failed to create review:", error);
        return NextResponse.json({ error: "Failed to create review" }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get("id");
        if (!id) return NextResponse.json({ error: "No review ID provided" }, { status: 400 });

        const reviews = getReviews();
        const filteredReviews = reviews.filter((r: any) => r.id !== id);

        saveReviews(filteredReviews);
        return NextResponse.json({ message: "Review deleted successfully" }, { status: 200 });
    } catch (error) {
        console.error("Failed to delete review:", error);
        return NextResponse.json({ error: "Failed to delete review" }, { status: 500 });
    }
}

export async function PATCH(req: Request) {
    try {
        const body = await req.json();
        const { id, name, originalName, phone, rating, genre, content, password, image } = body;

        if (!id) return NextResponse.json({ error: "No review ID provided" }, { status: 400 });

        const reviews = getReviews();
        const reviewIndex = reviews.findIndex((r: any) => r.id === id);

        if (reviewIndex === -1) {
            return NextResponse.json({ error: "Review not found" }, { status: 404 });
        }

        // 비밀번호 확인
        if (reviews[reviewIndex].password !== password) {
            return NextResponse.json({ error: "Password mismatch" }, { status: 401 });
        }

        let imageUrl = reviews[reviewIndex].imageUrl;

        // base64 이미지가 전달된 경우 파일로 저장
        if (image && image.startsWith("data:image")) {
            if (!fs.existsSync(UPLOAD_DIR)) {
                fs.mkdirSync(UPLOAD_DIR, { recursive: true });
            }

            const matches = image.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
            if (matches && matches.length === 3) {
                const extension = matches[1].split("/")[1] || "png";
                const buffer = Buffer.from(matches[2], "base64");
                const filename = `review-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${extension}`;
                const filepath = path.join(UPLOAD_DIR, filename);

                fs.writeFileSync(filepath, buffer);
                imageUrl = `/uploads/reviews/${filename}`;
            }
        }

        // 필드 업데이트
        reviews[reviewIndex] = {
            ...reviews[reviewIndex],
            name: name !== undefined ? name : reviews[reviewIndex].name,
            originalName: originalName !== undefined ? originalName : reviews[reviewIndex].originalName,
            phone: phone !== undefined ? phone : reviews[reviewIndex].phone,
            rating: rating !== undefined ? rating : reviews[reviewIndex].rating,
            genre: genre !== undefined ? genre : reviews[reviewIndex].genre,
            content: content !== undefined ? content : reviews[reviewIndex].content,
            imageUrl: imageUrl,
            updatedAt: new Date().toISOString(),
        };

        saveReviews(reviews);
        return NextResponse.json({ message: "Review updated successfully", review: reviews[reviewIndex] }, { status: 200 });
    } catch (error) {
        console.error("Failed to update review:", error);
        return NextResponse.json({ error: "Failed to update review" }, { status: 500 });
    }
}
