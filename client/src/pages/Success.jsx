import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { CheckCircle, Loader2, XCircle } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { getMySubscription } from '../store/subscriptionSlice';

const Success = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const sessionId = searchParams.get('session_id');
    const planId = searchParams.get('planId');
    const [status, setStatus] = useState('loading'); // loading, success, error

    useEffect(() => {
        const verifyPayment = async () => {
            if (!sessionId || !planId) {
                setStatus('error');
                return;
            }

            try {
                await api.post('/subscriptions/verify-payment', { sessionId, planId });
                setStatus('success');
                // Refresh subscription state
                dispatch(getMySubscription());
                setTimeout(() => {
                    navigate('/dashboard');
                }, 3000);
            } catch (error) {
                console.error(error);
                setStatus('error');
            }
        };

        verifyPayment();
    }, [sessionId, planId, navigate, dispatch]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
            <div className="max-w-md w-full bg-card border border-border rounded-2xl p-8 text-center shadow-2xl">
                {status === 'loading' && (
                    <div className="flex flex-col items-center">
                        <Loader2 className="h-16 w-16 text-primary animate-spin mb-4" />
                        <h2 className="text-2xl font-bold text-foreground">Verifying Payment...</h2>
                        <p className="text-muted-foreground mt-2">Please wait while we confirm your subscription.</p>
                    </div>
                )}

                {status === 'success' && (
                    <div className="flex flex-col items-center">
                        <div className="h-16 w-16 bg-green-500/10 rounded-full flex items-center justify-center mb-4">
                            <CheckCircle className="h-10 w-10 text-green-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-foreground">Payment Successful!</h2>
                        <p className="text-muted-foreground mt-2">Your subscription is now active.</p>
                        <p className="text-sm text-muted-foreground mt-4">Redirecting to dashboard...</p>
                    </div>
                )}

                {status === 'error' && (
                    <div className="flex flex-col items-center">
                        <div className="h-16 w-16 bg-red-500/10 rounded-full flex items-center justify-center mb-4">
                            <XCircle className="h-10 w-10 text-red-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-foreground">Verification Failed</h2>
                        <p className="text-muted-foreground mt-2">We couldn't verify your payment. Please contact support.</p>
                        <button
                            onClick={() => navigate('/plans')}
                            className="mt-6 px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                        >
                            Return to Plans
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Success;
