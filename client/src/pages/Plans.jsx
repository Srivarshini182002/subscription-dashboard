import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getPlans, reset, getMySubscription } from '../store/subscriptionSlice';
import api from '../api/axios';
import { Check, Loader2, Star, Zap, Shield, Crown } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const Plans = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { plans, activeSubscription, isLoading, isError, message } = useSelector((state) => state.subscription);
    const { user } = useSelector((state) => state.auth);
    const [hoveredPlan, setHoveredPlan] = useState(null);

    useEffect(() => {
        dispatch(getPlans());
        if (user) {
            dispatch(getMySubscription());
        }
        return () => {
            dispatch(reset());
        };
    }, [dispatch, user]);

    const handleSubscribe = async (planId) => {
        if (!user) {
            navigate('/login');
            return;
        }

        // Prevent subscribing to current plan
        if (activeSubscription && activeSubscription.plan && activeSubscription.plan._id === planId) {
            return;
        }

        try {
            const response = await api.post('/subscriptions/create-checkout-session', { planId });
            if (response.data && response.data.url) {
                window.location.href = response.data.url;
            } else {
                toast.error('Failed to initiate checkout');
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || 'Something went wrong');
        }
    };

    // ... (keep animation variants)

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

    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-[60vh]">
                <Loader2 className="animate-spin h-10 w-10 text-primary" />
            </div>
        );
    }

    // ... (keep error state)
    if (isError) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
                <div className="p-4 bg-destructive/10 rounded-full mb-4 text-destructive">
                    <Shield size={32} />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">Unavailable</h3>
                <p className="text-muted-foreground max-w-md">{message || 'Something went wrong loading plans.'}</p>
                <button
                    onClick={() => dispatch(getPlans())}
                    className="mt-6 px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                >
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="relative py-20 overflow-hidden bg-background text-foreground transition-colors duration-300">
            {/* ... (keep background decorations and header) */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-3xl mix-blend-multiply opacity-70 animate-blob" />
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-violet-500/10 rounded-full blur-3xl mix-blend-multiply opacity-70 animate-blob animation-delay-2000" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative z-10 text-center max-w-3xl mx-auto mb-20 px-4"
            >
                <div className="inline-block px-4 py-1.5 mb-4 rounded-full bg-primary/10 border border-primary/20">
                    <span className="text-sm font-semibold text-primary tracking-wide uppercase">
                        Pricing Plans
                    </span>
                </div>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-foreground mb-6 tracking-tight">
                    Choose your <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-violet-500">perfect</span> fit
                </h1>
                <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                    Unlock the full potential of your workflow with our flexible pricing options.
                    Simple, transparent, and built for scale.
                </p>
            </motion.div>

            <motion.div
                variants={container}
                initial="hidden"
                animate="show"
                className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl mx-auto px-4 lg:px-8"
            >
                {plans.length === 0 ? (
                    <div className="col-span-3 text-center text-muted-foreground">
                        <p className="text-xl">No plans available at the moment.</p>
                    </div>
                ) : (
                    plans.map((plan, index) => {
                        const isPopular = plan.recommended;
                        const IconComponent = index === 0 ? Zap : index === 1 ? Star : Crown;
                        const isHovered = hoveredPlan === plan._id;

                        // Active Plan Logic
                        const isCurrentPlan = activeSubscription && activeSubscription.plan && activeSubscription.plan._id === plan._id;
                        const currentPrice = activeSubscription && activeSubscription.plan ? activeSubscription.plan.price : 0;
                        const isUpgrade = activeSubscription && plan.price > currentPrice;
                        const isDowngrade = activeSubscription && plan.price < currentPrice;

                        return (
                            <motion.div
                                key={plan._id}
                                variants={item}
                                onMouseEnter={() => setHoveredPlan(plan._id)}
                                onMouseLeave={() => setHoveredPlan(null)}
                                className={`
                                relative flex flex-col p-8 rounded-[2rem] border transition-all duration-500
                                ${isPopular
                                        ? 'bg-card border-primary/50 shadow-2xl shadow-primary/20 md:-mt-8 md:mb-8 z-10'
                                        : 'bg-card/50 backdrop-blur-sm border-border hover:border-primary/50'
                                    }
                                ${isHovered && !isPopular ? 'transform -translate-y-2' : ''}
                                ${isCurrentPlan ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : ''}
                            `}
                            >
                                {isPopular && !isCurrentPlan && (
                                    <div className="absolute -top-5 left-0 right-0 flex justify-center">
                                        <div className="bg-gradient-to-r from-primary to-violet-600 text-primary-foreground px-6 py-1.5 rounded-full text-sm font-bold shadow-lg shadow-primary/40 tracking-wide uppercase">
                                            Most Popular
                                        </div>
                                    </div>
                                )}

                                {isCurrentPlan && (
                                    <div className="absolute -top-5 left-0 right-0 flex justify-center">
                                        <div className="bg-green-500 text-white px-6 py-1.5 rounded-full text-sm font-bold shadow-lg shadow-green-500/40 tracking-wide uppercase flex items-center gap-2">
                                            <Check size={16} strokeWidth={3} /> Current Plan
                                        </div>
                                    </div>
                                )}

                                <div className="mb-8">
                                    <div className={`
                                    w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-colors duration-300
                                    ${isPopular || isCurrentPlan
                                            ? 'bg-primary/20 text-primary border border-primary/10'
                                            : 'bg-secondary text-foreground'
                                        }
                                `}>
                                        <IconComponent size={28} />
                                    </div>

                                    <h3 className="text-2xl font-bold mb-2 text-foreground">
                                        {plan.name}
                                    </h3>
                                    <div className="flex items-baseline gap-1">
                                        <span className="text-5xl font-extrabold tracking-tight text-foreground">
                                            ${plan.price}
                                        </span>
                                        <span className="text-base font-medium text-muted-foreground">
                                            /month
                                        </span>
                                    </div>
                                    <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                                        {plan.description}
                                    </p>
                                </div>

                                <div className="flex-grow mb-8">
                                    <div className="h-px w-full mb-8 bg-border" />
                                    <ul className="space-y-4">
                                        {(plan.features || []).map((feature, i) => (
                                            <li key={i} className="flex items-start group">
                                                <div className={`
                                                mr-3 mt-0.5 flex-shrink-0 rounded-full p-0.5
                                                ${isPopular || isCurrentPlan ? 'bg-primary/20 text-primary' : 'bg-primary/10 text-primary'}
                                            `}>
                                                    <Check size={14} strokeWidth={3} />
                                                </div>
                                                <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                                                    {feature}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <button
                                    onClick={() => handleSubscribe(plan._id)}
                                    disabled={isCurrentPlan}
                                    className={`
                                    w-full py-4 rounded-xl font-bold transition-all duration-300 shadow-lg flex items-center justify-center gap-2
                                    ${isCurrentPlan
                                            ? 'bg-secondary text-muted-foreground cursor-not-allowed opacity-80'
                                            : isPopular
                                                ? 'bg-gradient-to-r from-primary to-violet-600 hover:from-primary/90 hover:to-violet-500 text-primary-foreground shadow-primary/20 transform hover:-translate-y-1'
                                                : 'bg-background text-foreground border border-input hover:border-primary hover:text-primary hover:shadow-xl'
                                        }
                                `}
                                >
                                    {isCurrentPlan ? (
                                        <>Current Plan</>
                                    ) : user ? (
                                        isUpgrade ? <>Upgrade to {plan.name}</> :
                                            isDowngrade ? <>Downgrade to {plan.name}</> :
                                                <>Switch to {plan.name}</>
                                    ) : (
                                        <>Get Started</>
                                    )}
                                </button>
                            </motion.div>
                        );
                    }))}
            </motion.div>

            {/* Trust Section */}
            <div className="mt-32 text-center px-4">
                <p className="text-muted-foreground uppercase tracking-widest text-xs font-bold mb-10">
                    Trusted by forward-thinking teams
                </p>
                <div className="flex flex-wrap justify-center items-center gap-12 md:gap-20 opacity-40 grayscale hover:grayscale-0 transition-all duration-500">
                    <div className="flex items-center gap-2 text-xl font-bold text-foreground">
                        <Shield className="text-primary" size={28} />
                        <span>SecureCorp</span>
                    </div>
                    <div className="flex items-center gap-2 text-xl font-bold text-foreground">
                        <Zap className="text-yellow-500" size={28} />
                        <span>FlashSystems</span>
                    </div>
                    <div className="flex items-center gap-2 text-xl font-bold text-foreground">
                        <Star className="text-indigo-500" size={28} />
                        <span>NorthStar</span>
                    </div>
                    <div className="flex items-center gap-2 text-xl font-bold text-foreground">
                        <Crown className="text-pink-500" size={28} />
                        <span>Kingston</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Plans;
