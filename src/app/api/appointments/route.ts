import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";

// 저장 경로 설정
const APPOINTMENTS_FILE_PATH = path.join(process.cwd(), "data", "appointments.json");

// 헬퍼: 파일 읽기
function getAppointments() {
    if (!fs.existsSync(APPOINTMENTS_FILE_PATH)) {
        return [];
    }
    const data = fs.readFileSync(APPOINTMENTS_FILE_PATH, "utf-8");
    return JSON.parse(data);
}

// 헬퍼: 파일 쓰기
function saveAppointments(appointments: any[]) {
    const dataDir = path.dirname(APPOINTMENTS_FILE_PATH);
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(APPOINTMENTS_FILE_PATH, JSON.stringify(appointments, null, 2));
}

// GET: 전체 예약 목록 조회
export async function GET() {
    try {
        const appointments = getAppointments();
        return NextResponse.json(appointments);
    } catch (error) {
        return NextResponse.json({ error: "예약 목록을 불러오는데 실패했습니다." }, { status: 500 });
    }
}

// POST: 새 예약 생성
export async function POST(request: Request) {
    try {
        const requestBody = await request.json();
        const { name, gender, phone, part, genre, referenceText, referenceReviewId, source, files, date, time } = requestBody;

        if (!name || !phone || !part || !genre || !date || !time) {
            return NextResponse.json({ error: "필수 항목이 누락되었습니다." }, { status: 400 });
        }

        const appointments = getAppointments();

        const appointmentId = "AP-" + crypto.randomBytes(3).toString("hex").toUpperCase();

        const newAppointment = {
            id: appointmentId,
            clientName: name,
            gender: gender || null, // 성별 정보 추가
            contact: phone,
            part,
            genre,
            service: `${genre} ${part}`,
            referenceText: referenceText || "",
            referenceReviewId: referenceReviewId || "",
            source: source || null, // 출처 정보 저장 (event, gallery, etc.)
            files: files || [],
            date,
            time,
            status: "pending" as const,
            createdAt: new Date().toISOString(),
        };

        appointments.unshift(newAppointment);
        saveAppointments(appointments);

        return NextResponse.json(newAppointment, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: "예약 저장에 실패했습니다." }, { status: 500 });
    }
}

// PATCH: 예약 상태 변경 및 복구
export async function PATCH(request: Request) {
    try {
        const body = await request.json();
        const { id, status, isDeleted, isArchived } = body;

        if (!id) {
            return NextResponse.json({ error: "ID를 지정해주세요." }, { status: 400 });
        }

        const appointments = getAppointments();
        const index = appointments.findIndex((a: any) => a.id === id);

        if (index === -1) {
            return NextResponse.json({ error: "예약을 찾을 수 없습니다." }, { status: 404 });
        }

        if (status) appointments[index].status = status;
        if (isDeleted !== undefined) appointments[index].isDeleted = isDeleted;
        if (isArchived !== undefined) appointments[index].isArchived = isArchived;

        saveAppointments(appointments);

        return NextResponse.json(appointments[index]);
    } catch (error) {
        return NextResponse.json({ error: "예약 상태 변경에 실패했습니다." }, { status: 500 });
    }
}

// DELETE: 예약 소프트 삭제 또는 전체 초기화
export async function DELETE(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get("id");
        const hardDelete = searchParams.get("hardDelete") === 'true';
        const resetAll = searchParams.get("resetAll") === 'true';

        // 전체 초기화 처리
        if (resetAll) {
            saveAppointments([]);
            return NextResponse.json({ success: true, message: "모든 예약 데이터가 초기화되었습니다." });
        }

        if (!id) {
            return NextResponse.json({ error: "ID를 지정해주세요." }, { status: 400 });
        }

        const appointments = getAppointments();
        const index = appointments.findIndex((a: any) => a.id === id);

        if (index === -1) {
            return NextResponse.json({ error: "해당 예약을 찾을 수 없습니다." }, { status: 404 });
        }

        if (hardDelete) {
            // 통계까지 삭제하는 완전 삭제
            appointments.splice(index, 1);
        } else {
            // 완전히 지우지 않고 플래그만 추가하여 통계 유지
            appointments[index].isDeleted = true;
        }

        saveAppointments(appointments);

        return NextResponse.json({ success: true, message: hardDelete ? "예약이 완전히 삭제되었습니다." : "예약이 목록에서 삭제되었습니다." });
    } catch (error) {
        return NextResponse.json({ error: "예약 삭제에 실패했습니다." }, { status: 500 });
    }
}
