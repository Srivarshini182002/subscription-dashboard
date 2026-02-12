import { useSelector, useDispatch } from 'react-redux';
import { useEffect } from 'react';
import { getDashboardStats } from '../store/subscriptionSlice';
import { motion } from 'framer-motion';
import { CreditCard, TrendingUp, Users, Activity, ArrowUpRight, ArrowDownRight, Clock, Loader2 } from 'lucide-react';

const Dashboard = () => {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { dashboardStats, isLoading } = useSelector((state) => state.subscription);

    useEffect(() => {
        dispatch(getDashboardStats());
    }, [dispatch]);

    // Use dynamic data or fallback to zeros/empty
    const stats = [
        {
            label: 'Active Subscriptions',
            value: dashboardStats?.activeSubsCount || 0,
            change: '0%', // We don't have historical data for change yet
            trend: 'neutral',
            icon: CreditCard,
            color: 'text-blue-600',
            bg: 'bg-blue-100'
        },
        {
            label: 'Total Spent',
            value: `$${dashboardStats?.totalSpent || 0}`,
            change: '0%',
            trend: 'neutral',
            icon: TrendingUp,
            color: 'text-emerald-600',
            bg: 'bg-emerald-100'
        },
        {
            label: 'Recent Payments',
            value: dashboardStats?.recentActivity?.length || 0,
            change: '0%',
            trend: 'neutral',
            icon: Activity,
            color: 'text-amber-600',
            bg: 'bg-amber-100'
        },
    ];

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const item = {
        hidden: { y: 20, opacity: 0 },
        show: { y: 0, opacity: 1 }
    };

    if (isLoading && !dashboardStats) {
        return (
            <div className="flex justify-center items-center min-h-[60vh]">
                <Loader2 className="animate-spin h-12 w-12 text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-between items-end"
            >
                <div>
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-foreground to-muted-foreground">
                        Dashboard
                    </h1>
                    <p className="text-muted-foreground mt-1">Welcome back, {user?.name}</p>
                </div>
                <div className="text-sm text-muted-foreground bg-card px-3 py-1 rounded-full border border-border shadow-sm">
                    Last login: Today, 9:41 AM
                </div>
            </motion.div>

            {/* Stats Grid */}
            <motion.div
                variants={container}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
                {stats.map((stat, index) => (
                    <motion.div
                        key={index}
                        variants={item}
                        className="bg-card p-6 rounded-3xl relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300 border border-border"
                    >
                        {/* Background Glow */}
                        <div className="absolute -right-6 -top-6 w-32 h-32 rounded-full bg-primary/10 blur-3xl group-hover:bg-primary/20 transition-colors" />

                        <div className="flex justify-between items-start mb-4 relative z-10">
                            <div className="p-3 rounded-2xl bg-secondary border border-border text-foreground group-hover:text-primary transition-colors">
                                <stat.icon size={24} />
                            </div>
                            <div className="flex items-center text-xs font-bold px-3 py-1.5 rounded-full border bg-secondary/50 text-muted-foreground border-border">
                                {stat.change}
                            </div>
                        </div>

                        <div className="relative z-10">
                            <h3 className="text-muted-foreground text-sm font-medium">{stat.label}</h3>
                            <p className="text-3xl font-bold text-foreground mt-2 tracking-tight">{stat.value}</p>
                        </div>
                    </motion.div>
                ))}
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content Area - Usage Chart */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 }}
                    className="lg:col-span-2 bg-card p-6 rounded-3xl border border-border"
                >
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h2 className="text-xl font-bold text-foreground">Weekly Usage</h2>
                            <p className="text-sm text-muted-foreground">Your subscription activity over the last 7 days</p>
                        </div>
                        <div className="flex gap-2">
                            <span className="w-3 h-3 rounded-full bg-primary"></span>
                            <span className="text-xs text-muted-foreground">Activity</span>
                        </div>
                    </div>

                    <div className="h-64 flex items-end justify-between space-x-3 px-2">
                        {(dashboardStats?.weeklyUsage || [40, 70, 45, 90, 60, 80, 50]).map((height, i) => (
                            <div key={i} className="w-full flex flex-col justify-end group cursor-pointer">
                                <div className="relative w-full h-full flex items-end">
                                    <motion.div
                                        initial={{ height: 0 }}
                                        animate={{ height: `${height}%` }}
                                        transition={{ duration: 1, delay: i * 0.1, type: "spring" }}
                                        className="w-full bg-slate-200 dark:bg-slate-700/50 rounded-t-xl relative overflow-hidden group-hover:bg-slate-300 dark:group-hover:bg-slate-700 transition-colors"
                                    >
                                        <motion.div
                                            initial={{ height: 0 }}
                                            animate={{ height: '100%' }}
                                            transition={{ duration: 1.2, delay: i * 0.1 + 0.2 }}
                                            className="absolute bottom-0 w-full bg-gradient-to-t from-primary to-violet-500 rounded-t-xl opacity-80 group-hover:opacity-100 transition-opacity shadow-[0_0_15px_rgba(124,58,237,0.3)]"
                                        />
                                    </motion.div>

                                    {/* Tooltip */}
                                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-popover text-popover-foreground text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap border border-border shadow-lg">
                                        {height}% Usage
                                    </div>
                                </div>
                                <span className="text-xs text-muted-foreground text-center mt-3 font-medium">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]}</span>
                            </div>
                        ))}
                    </div>
                </motion.div>

                {/* Recent Activity */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-card p-6 rounded-2xl border border-border"
                >
                    <h2 className="text-lg font-bold text-foreground mb-6">Recent Activity</h2>
                    <div className="space-y-6">
                        {dashboardStats?.recentActivity?.length > 0 ? (
                            dashboardStats.recentActivity.map((payment, i) => (
                                <div key={payment._id || i} className="flex gap-4">
                                    <div className="relative">
                                        <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-muted-foreground border border-border z-10 relative">
                                            <Clock size={16} />
                                        </div>
                                        {i !== dashboardStats.recentActivity.length - 1 && <div className="absolute top-10 left-1/2 -translate-x-1/2 w-0.5 h-full bg-border transform scale-y-125 md:scale-y-150" />}
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-foreground">Plan Subscription</p>
                                        <p className="text-xs text-muted-foreground">{payment.plan?.name || 'Unknown Plan'} • ${payment.amount}</p>
                                        <p className="text-xs text-muted-foreground mt-1">{new Date(payment.createdAt).toLocaleDateString()}</p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-muted-foreground text-sm">No recent activity.</p>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Dashboard;
