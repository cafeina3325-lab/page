"use client";

import { useState, useEffect, useMemo } from "react";
import StatCard from "@/components/admin/StatCard";
import SimpleBarChart from "@/components/admin/SimpleBarChart";

interface VisitLog {
    timestamp: string;
}

type DrillDownLevel = "year" | "month" | "day" | "hour";

export default function VisitsPage() {
    const [visitLogs, setVisitLogs] = useState<VisitLog[]>([]);
    const [appointments, setAppointments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // 탐색 상태 관리
    const [activeTab, setActiveTab] = useState<"visit" | "apt" | null>(null);
    const [drillLevel, setDrillLevel] = useState<DrillDownLevel>("year");
    const [selectedYear, setSelectedYear] = useState<number | null>(null);
    const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
    const [selectedDay, setSelectedDay] = useState<number | null>(null);

    const fetchData = async () => {
        try {
            const [pvRes, aptRes] = await Promise.all([
                fetch("/api/pageviews"),
                fetch("/api/appointments")
            ]);

            if (pvRes.ok) {
                const pvData = await pvRes.json();
                setVisitLogs(Array.isArray(pvData) ? pvData : (pvData.logs || []));
            }

            if (aptRes.ok) {
                const aptData = await aptRes.json();
                setAppointments(Array.isArray(aptData) ? aptData : []);
            }
        } catch (err) {
            console.error("데이터 로딩 실패:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // 드릴다운 네비게이션 처리
    const handleDrillDown = (index: number, label: string) => {
        if (drillLevel === "year") {
            setSelectedYear(parseInt(label));
            setDrillLevel("month");
        } else if (drillLevel === "month") {
            setSelectedMonth(parseInt(label.replace("월", "")) - 1);
            setDrillLevel("day");
        } else if (drillLevel === "day") {
            setSelectedDay(parseInt(label.replace("일", "")));
            setDrillLevel("hour");
        }
    };

    const goBack = () => {
        if (drillLevel === "hour") {
            setDrillLevel("day");
            setSelectedDay(null);
        } else if (drillLevel === "day") {
            setDrillLevel("month");
            setSelectedMonth(null);
        } else if (drillLevel === "month") {
            setDrillLevel("year");
            setSelectedYear(null);
        }
    };

    // 공통 데이터 필터링 로직
    const filterData = (source: any[]) => {
        return source.filter(item => {
            const date = new Date(item.timestamp || item.createdAt || item.date);
            if (drillLevel === "year") return true;
            if (date.getFullYear() !== selectedYear) return false;
            if (drillLevel === "month") return true;
            if (date.getMonth() !== selectedMonth) return false;
            if (drillLevel === "day") return true;
            if (date.getDate() !== selectedDay) return false;
            return true;
        });
    };

    // 메인 차트 데이터 집계
    const mainChartData = useMemo(() => {
        const sourceData = activeTab === "visit" ? visitLogs : appointments;
        if (sourceData.length === 0) return null;

        const filtered = filterData(sourceData);
        const counts: Record<string, number> = {};
        let labels: string[] = [];

        if (drillLevel === "year") {
            filtered.forEach(item => {
                const y = new Date(item.timestamp || item.createdAt || item.date).getFullYear();
                counts[y] = (counts[y] || 0) + 1;
            });
            labels = Object.keys(counts).sort();
        } else if (drillLevel === "month") {
            labels = Array.from({ length: 12 }, (_, i) => `${i + 1}월`);
            filtered.forEach(item => {
                const m = new Date(item.timestamp || item.createdAt || item.date).getMonth();
                counts[`${m + 1}월`] = (counts[`${m + 1}월`] || 0) + 1;
            });
        } else if (drillLevel === "day") {
            const lastDay = new Date(selectedYear!, selectedMonth! + 1, 0).getDate();
            labels = Array.from({ length: lastDay }, (_, i) => `${i + 1}일`);
            filtered.forEach(item => {
                const d = new Date(item.timestamp || item.createdAt || item.date).getDate();
                counts[`${d}일`] = (counts[`${d}일`] || 0) + 1;
            });
        } else if (drillLevel === "hour") {
            labels = Array.from({ length: 24 }, (_, i) => `${i}시`);
            filtered.forEach(item => {
                const h = new Date(item.timestamp || item.createdAt || item.date).getHours();
                counts[`${h}시`] = (counts[`${h}시`] || 0) + 1;
            });
        }

        return {
            labels,
            values: labels.map(label => counts[label] || 0),
            title: `${selectedYear ? selectedYear + '년 ' : ''}${selectedMonth !== null ? (selectedMonth + 1) + '월 ' : ''}${selectedDay ? selectedDay + '일 ' : ''}${activeTab === "visit" ? "방문자 수" : "예약 수"}`
        };
    }, [visitLogs, appointments, activeTab, drillLevel, selectedYear, selectedMonth, selectedDay]);

    // 상세 속성 통계 (장르, 부위)
    const detailedAptStats = useMemo(() => {
        if (activeTab !== "apt" || (drillLevel !== "month" && drillLevel !== "day")) return null;

        const filtered = filterData(appointments);
        const genreCounts: Record<string, number> = {};
        const partCounts: Record<string, number> = {};
        const genderCounts: Record<string, number> = {};

        filtered.forEach(apt => {
            if (apt.genre) genreCounts[apt.genre] = (genreCounts[apt.genre] || 0) + 1;
            if (apt.part) partCounts[apt.part] = (partCounts[apt.part] || 0) + 1;
            if (apt.gender) {
                const genderLabel = apt.gender === 'male' ? '남성' : '여성';
                genderCounts[genderLabel] = (genderCounts[genderLabel] || 0) + 1;
            }
        });

        const sortStats = (counts: Record<string, number>) =>
            Object.entries(counts)
                .sort((a, b) => b[1] - a[1])
                .filter(([_, count]) => count > 0);

        return {
            genres: sortStats(genreCounts),
            parts: sortStats(partCounts),
            genders: sortStats(genderCounts)
        };
    }, [appointments, activeTab, drillLevel, selectedYear, selectedMonth, selectedDay]);

    const stats = [
        {
            title: "방문",
            value: visitLogs.length.toLocaleString(),
            icon: "🚶",
            onClick: () => {
                if (activeTab === "visit") setActiveTab(null);
                else {
                    setActiveTab("visit");
                    setDrillLevel("year");
                    setSelectedYear(null);
                    setSelectedMonth(null);
                    setSelectedDay(null);
                }
            },
            onReset: async () => {
                if (window.confirm("모든 방문 기록이 삭제됩니다. 계속하시겠습니까?\n(이 작업은 취소할 수 없습니다.)")) {
                    try {
                        const res = await fetch('/api/pageviews', { method: 'DELETE' });
                        if (res.ok) {
                            alert("방문 기록이 초기화되었습니다.");
                            fetchData(); // 데이터 새로고침
                        }
                    } catch (error) {
                        alert("초기화 실패");
                    }
                }
            },
            active: activeTab === "visit"
        },
        {
            title: "예약",
            value: appointments.length.toLocaleString(),
            icon: "📅",
            onClick: () => {
                if (activeTab === "apt") setActiveTab(null);
                else {
                    setActiveTab("apt");
                    setDrillLevel("year");
                    setSelectedYear(null);
                    setSelectedMonth(null);
                    setSelectedDay(null);
                }
            },
            onReset: async () => {
                if (window.confirm("모든 예약 데이터가 삭제됩니다. 계속하시겠습니까?\n(이 작업은 취소할 수 없습니다.)")) {
                    try {
                        const res = await fetch('/api/appointments?resetAll=true', { method: 'DELETE' });
                        if (res.ok) {
                            alert("모든 예약 데이터가 초기화되었습니다.");
                            fetchData(); // 데이터 새로고침
                        }
                    } catch (error) {
                        alert("초기화 실패");
                    }
                }
            },
            active: activeTab === "apt"
        },
    ];

    return (
        <div className="space-y-10 pt-8">
            <div>
                <h1 className="text-4xl font-bold text-white tracking-tight">방문 관리</h1>
                <p className="text-gray-400 mt-2">수치를 클릭하여 상세 추이를 드릴다운 탐색할 수 있습니다.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl">
                {stats.map((stat) => (
                    <StatCard key={stat.title} {...stat} />
                ))}
            </div>

            {activeTab && mainChartData && (
                <div className="w-full max-w-[1600px] space-y-8 animate-in fade-in duration-500">
                    <div className="flex justify-between items-center px-4">
                        <div className="flex items-center gap-2 text-sm bg-white/5 px-4 py-2 rounded-full border border-white/5">
                            <span className="text-gray-500">탐색 경로:</span>
                            <span className="text-white font-semibold">{drillLevel === "year" ? "가계도(연)" : drillLevel === "month" ? "월간" : drillLevel === "day" ? "일간" : "시간별"}</span>
                            {selectedYear && <span className="text-gray-400">→ {selectedYear}년</span>}
                            {selectedMonth !== null && <span className="text-gray-400">→ {selectedMonth + 1}월</span>}
                            {selectedDay && <span className="text-gray-400">→ {selectedDay}일</span>}
                        </div>
                        {drillLevel !== "year" && (
                            <button
                                onClick={goBack}
                                className="px-4 py-2 text-sm font-semibold bg-[#a855f7]/20 hover:bg-[#a855f7]/30 text-[#a855f7] rounded-xl transition-all border border-[#a855f7]/10 flex items-center gap-2"
                            >
                                <span>←</span> 단계 뒤로
                            </button>
                        )}
                    </div>

                    <div className="grid grid-cols-1 gap-8">
                        <SimpleBarChart
                            title={mainChartData.title}
                            data={mainChartData.values}
                            labels={mainChartData.labels}
                            color={activeTab === "visit" ? "#a855f7" : "#22c55e"}
                            onBarClick={drillLevel !== "hour" ? handleDrillDown : undefined}
                        />

                        {/* 예약 상세 속성 통계 */}
                        {detailedAptStats && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in duration-700 delay-200">
                                {/* 성별 통계 */}
                                <div className="bg-[#140D0B] border border-white/5 rounded-3xl p-6">
                                    <h4 className="text-white font-bold mb-4 flex items-center gap-2">
                                        <span className="w-1 h-4 bg-[#22c55e] rounded-full"></span>
                                        성별 누적 예약
                                    </h4>
                                    <div className="flex flex-wrap gap-2">
                                        {detailedAptStats.genders.length > 0 ? (
                                            detailedAptStats.genders.map(([name, count]) => (
                                                <div key={name} className="bg-white/5 border border-white/10 px-3 py-1.5 rounded-xl flex items-center gap-2">
                                                    <span className="text-gray-300 text-sm font-medium">{name}</span>
                                                    <span className="text-[#22c55e] text-xs font-bold">{count}건</span>
                                                </div>
                                            ))
                                        ) : (
                                            <p className="text-gray-500 text-xs italic">성별 정보가 없습니다.</p>
                                        )}
                                    </div>
                                </div>

                                {/* 장르별 통계 */}
                                <div className="bg-[#140D0B] border border-white/5 rounded-3xl p-6">
                                    <h4 className="text-white font-bold mb-4 flex items-center gap-2">
                                        <span className="w-1 h-4 bg-[#22c55e] rounded-full"></span>
                                        장르별 누적 예약
                                    </h4>
                                    <div className="flex flex-wrap gap-2">
                                        {detailedAptStats.genres.length > 0 ? (
                                            detailedAptStats.genres.map(([name, count]) => (
                                                <div key={name} className="bg-white/5 border border-white/10 px-3 py-1.5 rounded-xl flex items-center gap-2">
                                                    <span className="text-gray-300 text-sm font-medium">{name}</span>
                                                    <span className="text-[#22c55e] text-xs font-bold">{count}건</span>
                                                </div>
                                            ))
                                        ) : (
                                            <p className="text-gray-500 text-xs italic">장르 정보가 없습니다.</p>
                                        )}
                                    </div>
                                </div>

                                {/* 부위별 통계 */}
                                <div className="bg-[#140D0B] border border-white/5 rounded-3xl p-6">
                                    <h4 className="text-white font-bold mb-4 flex items-center gap-2">
                                        <span className="w-1 h-4 bg-[#22c55e] rounded-full"></span>
                                        부위별 누적 예약
                                    </h4>
                                    <div className="flex flex-wrap gap-2">
                                        {detailedAptStats.parts.length > 0 ? (
                                            detailedAptStats.parts.map(([name, count]) => (
                                                <div key={name} className="bg-white/5 border border-white/10 px-3 py-1.5 rounded-xl flex items-center gap-2">
                                                    <span className="text-gray-300 text-sm font-medium">{name}</span>
                                                    <span className="text-[#22c55e] text-xs font-bold">{count}건</span>
                                                </div>
                                            ))
                                        ) : (
                                            <p className="text-gray-500 text-xs italic">부위 정보가 없습니다.</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <p className="text-center text-xs text-gray-500 italic pb-10">
                        {drillLevel !== "hour" ? "⚡ 그래프의 막대를 상세한 데이터가 궁금한 시점을 클릭해 보세요." : "✅ 모든 탐색 단계가 끝났습니다."}
                    </p>
                </div>
            )}
        </div>
    );
}
