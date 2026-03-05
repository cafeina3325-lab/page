"use client";

import React from "react";

interface BarChartProps {
    data: number[];
    labels: string[];
    title: string;
    color?: string;
    onBarClick?: (index: number, label: string) => void;
}

export default function SimpleBarChart({ data, labels, title, color = "#3b82f6", onBarClick }: BarChartProps) {
    if (data.length === 0) return (
        <div className="bg-[#140D0B] border border-white/5 rounded-3xl p-10 text-center text-gray-500">
            데이터가 없습니다.
        </div>
    );

    const maxVal = Math.max(...data, 1);
    const chartHeight = 250;
    const barWidth = data.length > 25 ? 25 : data.length > 15 ? 40 : 60;
    const gap = data.length > 25 ? 12 : data.length > 15 ? 20 : 35;
    const svgWidth = (barWidth + gap) * data.length + gap;

    return (
        <div className="bg-[#140D0B] border border-white/5 rounded-3xl px-2 md:px-4 py-6 shadow-xl animate-in fade-in slide-in-from-bottom-2 duration-700">
            <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }}></span>
                {title}
            </h3>

            <div className="overflow-x-auto pb-4 scrollbar-hide">
                <svg width={Math.max(svgWidth, 300)} height={chartHeight + 40} className="mx-auto overflow-visible">
                    {data.map((val, i) => {
                        const h = (val / maxVal) * chartHeight;
                        const x = gap + i * (barWidth + gap);
                        const y = chartHeight - h;

                        return (
                            <g
                                key={i}
                                className={`group ${onBarClick ? 'cursor-pointer' : ''}`}
                                onClick={() => onBarClick?.(i, labels[i])}
                            >
                                {/* Bar with animation */}
                                <rect
                                    x={x}
                                    y={y}
                                    width={barWidth}
                                    height={h}
                                    fill={color}
                                    rx={data.length > 20 ? 2 : 6}
                                    className="transition-all duration-500 ease-out origin-bottom group-hover:filter group-hover:brightness-125"
                                    style={{
                                        animation: `bar-grow 0.8s ease-out forwards ${i * (1 / data.length)}s`,
                                        transform: 'scaleY(0)',
                                        transformOrigin: 'bottom'
                                    }}
                                />

                                {/* Value Text */}
                                <text
                                    x={x + barWidth / 2}
                                    y={y - 8}
                                    textAnchor="middle"
                                    fill="white"
                                    fontSize="10"
                                    className={`${data.length > 15 ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'} transition-opacity duration-300 font-medium`}
                                >
                                    {val.toLocaleString()}
                                </text>

                                {/* Label Text */}
                                <text
                                    x={x + barWidth / 2}
                                    y={chartHeight + 24}
                                    textAnchor="middle"
                                    fill="#9ca3af"
                                    fontSize={data.length > 15 ? "9" : "11"}
                                    className="font-medium"
                                >
                                    {labels[i]}
                                </text>
                            </g>
                        );
                    })}
                </svg>
            </div>

            <style jsx>{`
                @keyframes bar-grow {
                    from { transform: scaleY(0); }
                    to { transform: scaleY(1); }
                }
                .scrollbar-hide::-webkit-scrollbar {
                    display: none;
                }
                .scrollbar-hide {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}</style>
        </div>
    );
}
