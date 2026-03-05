import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";

// 저장 경로 설정
const EVENTS_FILE_PATH = path.join(process.cwd(), "data", "events.json");
const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "event");

// 데이터 읽기
function getEvents() {
    if (!fs.existsSync(EVENTS_FILE_PATH)) return [];
    try {
        const data = fs.readFileSync(EVENTS_FILE_PATH, "utf-8");
        return JSON.parse(data);
    } catch (e) {
        console.error("Events JSON read error", e);
        return [];
    }
}

// 데이터 쓰기
function saveEvents(items: any[]) {
    const dataDir = path.dirname(EVENTS_FILE_PATH);
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(EVENTS_FILE_PATH, JSON.stringify(items, null, 2));
}

export async function GET() {
    try {
        const items = getEvents();
        // 최신순 정렬
        items.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        return NextResponse.json({ items });
    } catch (error) {
        console.error("Failed to read events:", error);
        return NextResponse.json({ error: "Failed to fetch event items" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { title, genre, price, image } = body;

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
                const filename = `event-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${extension}`;
                const filepath = path.join(UPLOAD_DIR, filename);

                fs.writeFileSync(filepath, buffer);
                imageUrl = `/uploads/event/${filename}`;
            }
        }

        const newItem = {
            id: Date.now().toString(),
            title: title || "무제 이벤트",
            genre: genre || "ETC.",
            price: price || 0,
            imageUrl,
            createdAt: new Date().toISOString(),
        };

        const items = getEvents();
        items.push(newItem);
        saveEvents(items);

        return NextResponse.json({ message: "Event item created", item: newItem }, { status: 201 });
    } catch (error) {
        console.error("Failed to create event item:", error);
        return NextResponse.json({ error: "Failed to save event item" }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get("id");
        if (!id) return NextResponse.json({ error: "No ID provided" }, { status: 400 });

        const items = getEvents();
        const filteredItems = items.filter((item: any) => item.id !== id);

        saveEvents(filteredItems);
        return NextResponse.json({ message: "Event item deleted" }, { status: 200 });
    } catch (error) {
        console.error("Failed to delete event item:", error);
        return NextResponse.json({ error: "Failed to delete item" }, { status: 500 });
    }
}
