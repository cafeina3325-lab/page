export default function StatCard({ title, value, trend, icon, onClick, onReset, active }: {
    title: string;
    value: string;
    trend?: string;
    icon: string;
    onClick?: () => void;
    onReset?: () => void;
    active?: boolean;
}) {
    const isPositive = trend ? trend.startsWith('+') : true;

    return (
        <div
            onClick={onClick}
            className={`p-6 rounded-2xl shadow-xl transition-all group border relative ${onClick ? 'cursor-pointer' : ''
                } ${active
                    ? 'bg-white/10 border-white/20 scale-[1.02]'
                    : 'bg-[#1C1310] border-white/5 hover:border-white/20'
                }`}
        >
            <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-xl transition-all ${active ? 'bg-white/20 scale-110' : 'bg-white/5 group-hover:scale-110'}`}>
                    <span className="text-2xl">{icon}</span>
                </div>
                <div className="flex items-center gap-3">
                    {onReset && (
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onReset();
                            }}
                            className="bg-white/5 hover:bg-red-500/20 text-gray-500 hover:text-red-400 text-[10px] font-bold px-2 py-1 rounded-lg border border-white/5 hover:border-red-500/20 transition-all uppercase tracking-tighter"
                        >
                            초기화
                        </button>
                    )}
                    {trend && (
                        <span className={`text-xs font-bold px-2 py-1 rounded-full ${isPositive ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                            }`}>
                            {trend}
                        </span>
                    )}
                </div>
            </div>
            <h3 className={`text-sm font-medium transition-colors ${active ? 'text-white' : 'text-gray-400'}`}>{title}</h3>
            <p className="text-2xl font-bold text-white mt-1">{value}</p>
        </div>
    );
}

