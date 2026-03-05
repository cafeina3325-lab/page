// PrismaClient 싱글턴 인스턴스
// 개발 모드에서 Hot Reload 시 다중 인스턴스 생성을 방지합니다.

import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
    prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
