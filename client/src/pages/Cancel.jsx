import { useNavigate } from 'react-router-dom';
import { XCircle } from 'lucide-react';

const Cancel = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
            <div className="max-w-md w-full bg-card border border-border rounded-2xl p-8 text-center shadow-2xl">
                <div className="flex flex-col items-center">
                    <div className="h-16 w-16 bg-red-500/10 rounded-full flex items-center justify-center mb-4">
                        <XCircle className="h-10 w-10 text-red-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-foreground">Payment Cancelled</h2>
                    <p className="text-muted-foreground mt-2">You have cancelled the checkout process. No charges were made.</p>
                    <button
                        onClick={() => navigate('/plans')}
                        className="mt-6 px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                    >
                        Return to Plans
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Cancel;
