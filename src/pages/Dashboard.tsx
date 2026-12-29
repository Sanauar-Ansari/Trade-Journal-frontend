import { useCallback, useEffect, useMemo, useState } from 'react';
import { API_BASE_URL } from '../data/constants';

type AnalyticsData = {
    currency: string | null;
    totalTrades: number;
    openTrades: number;
    closedTrades: number;
    winningTrades: number;
    losingTrades: number;
    breakevenTrades: number;
    winRate: number | null;
    lossRate: number | null;
    breakevenRate: number | null;
    grossProfit: number | null;
    netPnL: number | null;
    totalWinningPnL: number | null;
    totalLosingPnL: number | null;
    totalCommission: number | null;
    totalSwap: number | null;
    totalFees: number | null;
    profitFactor: number | null;
    averageWinningTrade: number | null;
    averageLosingTrade: number | null;
    averageTradePnL: number | null;
    largestWinningTrade: number | null;
    largestLosingTrade: number | null;
    averageWinLossRatio: number | null;
    expectancy: number | null;
    totalTradeQuantity: number | null;
    averageTradeDurationSeconds: number | null;
};

type AnalyticsResponse = {
    success: boolean;
    message?: string;
    data: AnalyticsData;
};

type StoredUser = {
    userId?: string;
    brokerAccountId?: string;
    userName?: string;
    email?: string;
};

type Filters = {
    symbol: string;
    direction: 'All' | 'Buy' | 'Sell';
    startDate: string;
    endDate: string;
};

const getStoredUser = (): StoredUser | null => {
    const rawUser = sessionStorage.getItem('userData') || localStorage.getItem('userData');

    if (!rawUser) return null;

    try {
        return JSON.parse(rawUser) as StoredUser;
    } catch {
        return null;
    }
};

const formatNumber = (value: number | null | undefined, maximumFractionDigits = 2) => {
    if (value === null || value === undefined) return '-';
    return new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits,
    }).format(value);
};

const formatPercent = (value: number | null | undefined) => {
    if (value === null || value === undefined) return '-';
    return `${formatNumber(value)}%`;
};

const formatCurrency = (value: number | null | undefined, currency = 'USD') => {
    if (value === null || value === undefined) return '-';
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value);
};

const formatDuration = (seconds: number | null) => {
    if (seconds === null) return '-';

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    return `${hours}h ${minutes}m ${remainingSeconds}s`;
};

const pnlClass = (value: number | null) => {
    if (value === null) return 'text-slate-300';
    return value < 0 ? 'text-red-400' : value > 0 ? 'text-emerald-400' : 'text-slate-300';
};

const Card = ({ title, children, className = '' }: { title: string; children: React.ReactNode; className?: string }) => (
    <section className={`rounded-lg border border-slate-800 bg-slate-950 p-5 ${className}`}>
        <h2 className="mb-4 text-sm font-semibold text-slate-100">{title}</h2>
        {children}
    </section>
);

const MetricRow = ({ label, value, valueClass = '' }: { label: string; value: string; valueClass?: string }) => (
    <div className="flex items-center justify-between gap-4 border-b border-slate-800 py-2.5 last:border-b-0">
        <span className="text-sm text-sky-400">{label}</span>
        <span className={`text-right text-sm font-semibold text-slate-100 ${valueClass}`}>{value}</span>
    </div>
);

const SummaryCard = ({ label, value, detail, valueClass = '' }: { label: string; value: string; detail: string; valueClass?: string }) => (
    <section className="rounded-lg border border-slate-800 bg-slate-950 p-5">
        <p className="text-sm text-sky-400">{label}</p>
        <p className={`mt-3 text-3xl font-bold ${valueClass}`}>{value}</p>
        <p className="mt-2 text-sm text-sky-400">{detail}</p>
    </section>
);

const Dashboard = () => {
    const storedUser = useMemo(getStoredUser, []);
    const [filters, setFilters] = useState<Filters>({
        symbol: 'All',
        direction: 'All',
        startDate: '',
        endDate: '',
    });
    const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const loadOverview = useCallback(async () => {
        const userId = storedUser?.userId;
        const brokerAccountId = storedUser?.brokerAccountId;

        if (!userId || !brokerAccountId) {
            setAnalytics(null);
            setError('Sign-in data is missing userId or brokerAccountId.');
            return;
        }

        setIsLoading(true);
        setError('');

        try {
            const params = new URLSearchParams({
                brokerAccountId,
                userId,
            });

            if (filters.symbol !== 'All') {
                params.set('symbol', filters.symbol);
            }

            if (filters.direction !== 'All') {
                params.set('direction', filters.direction.toLowerCase());
            }

            if (filters.startDate) params.set('startDate', filters.startDate);
            if (filters.endDate) params.set('endDate', filters.endDate);

            const response = await fetch(`${API_BASE_URL}/analytics/overview?${params.toString()}`, {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' }
            });
            const result = await response.json() as AnalyticsResponse;

            if (!response.ok || !result.success) {
                throw new Error(result.message || 'Unable to fetch trading analytics.');
            }

            setAnalytics(result.data);
        } catch (requestError) {
            setAnalytics(null);
            setError(requestError instanceof Error ? requestError.message : 'Unable to fetch trading analytics.');
        } finally {
            setIsLoading(false);
        }
    }, [filters, storedUser]);

    useEffect(() => {
        void loadOverview();
    }, [loadOverview]);

    const currency = analytics?.currency || 'USD';
    const outcomeTotal = analytics ? analytics.winningTrades + analytics.losingTrades + analytics.breakevenTrades : 0;
    const winningWidth = outcomeTotal ? (analytics?.winningTrades || 0) / outcomeTotal * 100 : 0;
    const losingWidth = outcomeTotal ? (analytics?.losingTrades || 0) / outcomeTotal * 100 : 0;
    const breakevenWidth = outcomeTotal ? (analytics?.breakevenTrades || 0) / outcomeTotal * 100 : 0;

    return (
        <div className="min-h-screen w-full bg-slate-900 text-slate-100">
            <header className="flex w-full items-center justify-between border-b border-slate-800 bg-slate-950 px-6 py-5">
                <div>
                    <h1 className="text-xl font-bold text-slate-100">DASHBOARD</h1>
                    <p className="text-sm text-sky-400">Trading overview</p>
                </div>
                <span className="text-sm text-slate-300">Demo Account</span>
            </header>

            <main className="space-y-5 p-4 md:p-6">
                <section className="flex flex-col gap-4 rounded-lg border border-slate-800 bg-slate-950 p-4 lg:flex-row lg:items-end">
                    <label className="flex-1 text-xs text-sky-400">
                        Symbol
                        <select
                            value={filters.symbol}
                            onChange={(event) => setFilters((current) => ({ ...current, symbol: event.target.value }))}
                            className="mt-2 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none focus:border-sky-500"
                        >
                            <option>All</option>
                            <option>XAUUSD</option>
                            <option>BTCUSD</option>
                            <option>EURUSD</option>
                            <option>US100CASH</option>
                            <option>OILCASH</option>
                            <option>SILVER</option>
                        </select>
                    </label>

                    <label className="flex-1 text-xs text-sky-400">
                        Direction
                        <select
                            value={filters.direction}
                            onChange={(event) => setFilters((current) => ({ ...current, direction: event.target.value as Filters['direction'] }))}
                            className="mt-2 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none focus:border-sky-500"
                        >
                            <option>All</option>
                            <option>Buy</option>
                            <option>Sell</option>
                        </select>
                    </label>

                    <label className="flex-1 text-xs text-sky-400">
                        Start date
                        <input
                            type="date"
                            value={filters.startDate}
                            onChange={(event) => setFilters((current) => ({ ...current, startDate: event.target.value }))}
                            className="mt-2 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none focus:border-sky-500"
                        />
                    </label>

                    <label className="flex-1 text-xs text-sky-400">
                        End date
                        <input
                            type="date"
                            value={filters.endDate}
                            onChange={(event) => setFilters((current) => ({ ...current, endDate: event.target.value }))}
                            className="mt-2 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none focus:border-sky-500"
                        />
                    </label>
                </section>

                {error && (
                    <div className="rounded-md border border-red-900 bg-red-950/40 px-4 py-3 text-sm text-red-300">
                        {error}
                    </div>
                )}

                {isLoading && !analytics && (
                    <div className="rounded-lg border border-slate-800 bg-slate-950 p-10 text-center text-sky-400">Loading trading analytics...</div>
                )}

                {analytics && (
                    <>
                        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            <SummaryCard label="Net P&L" value={formatCurrency(analytics.netPnL, currency)} detail="After commission, swap and fees" valueClass={pnlClass(analytics.netPnL)} />
                            <SummaryCard label="Win rate" value={formatPercent(analytics.winRate)} detail={`${analytics.winningTrades} wins of ${analytics.closedTrades} closed trades`} />
                            <SummaryCard label="Profit factor" value={formatNumber(analytics.profitFactor)} detail="Above 1.00 means profitable" />
                            <SummaryCard label="Expectancy" value={formatCurrency(analytics.expectancy, currency)} detail="Expected result per trade" valueClass={pnlClass(analytics.expectancy)} />
                        </section>

                        <section className="grid gap-4 xl:grid-cols-3">
                            <Card title="Trade outcomes" className="xl:col-span-2">
                                <div className="flex h-3 overflow-hidden rounded-full bg-slate-800">
                                    <div className="bg-emerald-400" style={{ width: `${winningWidth}%` }} />
                                    <div className="bg-red-400" style={{ width: `${losingWidth}%` }} />
                                    <div className="bg-sky-400" style={{ width: `${breakevenWidth}%` }} />
                                </div>
                                <div className="mt-4 grid grid-cols-3 gap-3">
                                    <div><p className="text-xs text-sky-400">Winning</p><p className="mt-1 text-2xl font-bold text-emerald-400">{analytics.winningTrades}</p><p className="text-xs text-sky-400">{formatPercent(analytics.winRate)}</p></div>
                                    <div><p className="text-xs text-sky-400">Losing</p><p className="mt-1 text-2xl font-bold text-red-400">{analytics.losingTrades}</p><p className="text-xs text-sky-400">{formatPercent(analytics.lossRate)}</p></div>
                                    <div><p className="text-xs text-sky-400">Breakeven</p><p className="mt-1 text-2xl font-bold text-sky-300">{analytics.breakevenTrades}</p><p className="text-xs text-sky-400">{formatPercent(analytics.breakevenRate)}</p></div>
                                </div>
                                <p className="mt-5 text-sm text-sky-400">Loss by trade</p>
                                <div className="mt-2 space-y-2">
                                    <div className="grid grid-cols-[90px_1fr_80px] items-center gap-3 text-xs text-sky-400"><span>Largest</span><div className="h-2 rounded-full bg-slate-800"><div className="h-full rounded-full bg-red-400" style={{ width: analytics.largestLosingTrade ? `${Math.min(Math.abs(analytics.largestLosingTrade) / Math.max(Math.abs(analytics.largestLosingTrade), 1) * 100, 100)}%` : '0%' }} /></div><span className="text-right text-red-400">{formatCurrency(analytics.largestLosingTrade, currency)}</span></div>
                                    <div className="grid grid-cols-[90px_1fr_80px] items-center gap-3 text-xs text-sky-400"><span>Average</span><div className="h-2 rounded-full bg-slate-800"><div className="h-full rounded-full bg-red-400" style={{ width: analytics.averageLosingTrade ? '60%' : '0%' }} /></div><span className="text-right text-red-400">{formatCurrency(analytics.averageLosingTrade, currency)}</span></div>
                                </div>
                            </Card>

                            <Card title="P&L breakdown">
                                <MetricRow label="Gross profit" value={formatCurrency(analytics.grossProfit, currency)} valueClass={pnlClass(analytics.grossProfit)} />
                                <MetricRow label="Commission" value={formatCurrency(analytics.totalCommission, currency)} />
                                <MetricRow label="Swap" value={formatCurrency(analytics.totalSwap, currency)} />
                                <MetricRow label="Fees" value={formatCurrency(analytics.totalFees, currency)} />
                                <MetricRow label="Net P&L" value={formatCurrency(analytics.netPnL, currency)} valueClass={pnlClass(analytics.netPnL)} />
                            </Card>
                        </section>

                        <section className="grid gap-4 md:grid-cols-3">
                            <Card title="Averages">
                                <MetricRow label="Average winning trade" value={formatCurrency(analytics.averageWinningTrade, currency)} />
                                <MetricRow label="Average losing trade" value={formatCurrency(analytics.averageLosingTrade, currency)} valueClass={pnlClass(analytics.averageLosingTrade)} />
                                <MetricRow label="Average trade P&L" value={formatCurrency(analytics.averageTradePnL, currency)} valueClass={pnlClass(analytics.averageTradePnL)} />
                                <MetricRow label="Avg win / loss ratio" value={formatNumber(analytics.averageWinLossRatio)} />
                            </Card>
                            <Card title="Extremes">
                                <MetricRow label="Largest winning trade" value={formatCurrency(analytics.largestWinningTrade, currency)} />
                                <MetricRow label="Largest losing trade" value={formatCurrency(analytics.largestLosingTrade, currency)} valueClass={pnlClass(analytics.largestLosingTrade)} />
                                <MetricRow label="Loss rate" value={formatPercent(analytics.lossRate)} />
                                <MetricRow label="Breakeven rate" value={formatPercent(analytics.breakevenRate)} />
                            </Card>
                            <Card title="Activity">
                                <MetricRow label="Total trades" value={String(analytics.totalTrades)} />
                                <MetricRow label="Open / closed" value={`${analytics.openTrades} / ${analytics.closedTrades}`} />
                                <MetricRow label="Total quantity" value={`${formatNumber(analytics.totalTradeQuantity, 4)} lots`} />
                                <MetricRow label="Average duration" value={formatDuration(analytics.averageTradeDurationSeconds)} />
                            </Card>
                        </section>
                    </>
                )}
            </main>
        </div>
    );
};

export default Dashboard;