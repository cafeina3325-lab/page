import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";

// 갤러리 데이터 및 이미지 저장소 설정
const GALLERY_FILE_PATH = path.join(process.cwd(), "data", "gallery.json");
const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "gallery");

// 데이터 읽기 유틸
function getGalleryItems() {
    if (!fs.existsSync(GALLERY_FILE_PATH)) return [];
    try {
        const data = fs.readFileSync(GALLERY_FILE_PATH, "utf-8");
        return JSON.parse(data);
    } catch (e) {
        console.error("Gallery JSON read error", e);
        return [];
    }
}

// 데이터 쓰기 유틸
function saveGalleryItems(items: any[]) {
    const dataDir = path.dirname(GALLERY_FILE_PATH);
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(GALLERY_FILE_PATH, JSON.stringify(items, null, 2));
}

export async function GET() {
    try {
        const items = getGalleryItems();
        // 최신순 반환
        items.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        return NextResponse.json({ items });
    } catch (error) {
        console.error("Failed to read gallery:", error);
        return NextResponse.json({ error: "Failed to fetch gallery items" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { title, genre, part, image } = body;

        if (!image) {
            return NextResponse.json({ error: "Image is required" }, { status: 400 });
        }

        let imageUrl = null;

        if (image.startsWith("data:image")) {
            if (!fs.existsSync(UPLOAD_DIR)) {
                fs.mkdirSync(UPLOAD_DIR, { recursive: true });
            }

            const matches = image.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
            if (matches && matches.length === 3) {
                const extension = matches[1].split("/")[1] || "jpg";
                const buffer = Buffer.from(matches[2], "base64");
                const filename = `gallery-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${extension}`;
                const filepath = path.join(UPLOAD_DIR, filename);

                fs.writeFileSync(filepath, buffer);
                imageUrl = `/uploads/gallery/${filename}`;
            }
        }

        const newItem = {
            id: Date.now().toString(),
            title: title || "무제",
            genre: genre || "기타",
            part: part || "기타",
            imageUrl,
            createdAt: new Date().toISOString(),
        };

        const items = getGalleryItems();
        items.push(newItem);
        saveGalleryItems(items);

        return NextResponse.json({ message: "Gallery item created", item: newItem }, { status: 201 });
    } catch (error) {
        console.error("Failed to create gallery item:", error);
        return NextResponse.json({ error: "Failed to save gallery item" }, { status: 500 });
    }
}

export async function PUT(req: Request) {
    try {
        const body = await req.json();
        const { id, title, genre, part, image } = body;

        if (!id) {
            return NextResponse.json({ error: "Item ID is required for update" }, { status: 400 });
        }

        const items = getGalleryItems();
        const itemIndex = items.findIndex((i: any) => i.id === id);

        if (itemIndex === -1) {
            return NextResponse.json({ error: "Item not found" }, { status: 404 });
        }

        let imageUrl = items[itemIndex].imageUrl;

        // 이미지가 새로 변경되어 Base64 형식의 문자열이 온 경우
        if (image && image.startsWith("data:image")) {
            if (!fs.existsSync(UPLOAD_DIR)) {
                fs.mkdirSync(UPLOAD_DIR, { recursive: true });
            }

            const matches = image.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
            if (matches && matches.length === 3) {
                const extension = matches[1].split("/")[1] || "jpg";
                const buffer = Buffer.from(matches[2], "base64");
                const filename = `gallery-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${extension}`;
                const filepath = path.join(UPLOAD_DIR, filename);

                fs.writeFileSync(filepath, buffer);
                imageUrl = `/uploads/gallery/${filename}`;
            }
        }

        // 업데이트 할 내용 덮어쓰기
        items[itemIndex] = {
            ...items[itemIndex],
            title: title || items[itemIndex].title,
            genre: genre || items[itemIndex].genre,
            part: part || items[itemIndex].part,
            imageUrl: imageUrl,
            updatedAt: new Date().toISOString() // 업데이트 일자 트리킹
        };

        saveGalleryItems(items);

        return NextResponse.json({ message: "Gallery item updated", item: items[itemIndex] }, { status: 200 });
    } catch (error) {
        console.error("Failed to update gallery item:", error);
        return NextResponse.json({ error: "Failed to update item" }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get("id");
        if (!id) return NextResponse.json({ error: "No ID provided" }, { status: 400 });

        const items = getGalleryItems();
        const filteredItems = items.filter((item: any) => item.id !== id);

        saveGalleryItems(filteredItems);
        return NextResponse.json({ message: "Gallery item deleted" }, { status: 200 });
    } catch (error) {
        console.error("Failed to delete gallery item:", error);
        return NextResponse.json({ error: "Failed to delete item" }, { status: 500 });
    }
}
