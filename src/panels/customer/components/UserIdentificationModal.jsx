import React, { useState } from 'react';
import Button from '../../../components/ui/button/Button';
import Input from '../../../components/form/input/Input';
import Label from '../../../components/form/Label';
import { identifyCustomer } from '../services/customerService';
import { useCustomer } from '../context/CustomerContext';

export default function UserIdentificationModal({ onClose, onSuccess, restaurantId }) {
    const { setCustomer, customer } = useCustomer();
    const [phone, setPhone] = useState('');
    const [name, setName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    React.useEffect(() => {
        if (customer && !customer.isGuest) {
            setPhone(customer.phone || '');
            setName(customer.name || '');
        }
    }, [customer]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!phone) {
            setError('Phone number is required');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const customer = await identifyCustomer(restaurantId, { phone, name });
            setCustomer(customer);
            onSuccess(customer);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to verify');
        } finally {
            setLoading(false);
        }
    };

    const handleSkip = () => {
        // Create a temporary guest customer in context (no backend ID yet until order placed?)
        // Or better, just proceed as guest and let backend handle it on order placement?
        // But backend order needs customerId OR customer details.
        // Let's passed a flag to Cart that we are "Guest".
        // Or store a "Guest" object in context.
        const guest = { name: 'Guest', phone: '', isGuest: true };
        setCustomer(guest);
        onSuccess(guest);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-4">
            <div className="bg-white w-full max-w-sm rounded-2xl p-6 shadow-xl animate-in slide-in-from-bottom-10 fade-in duration-300">
                <h2 className="text-xl font-bold mb-2">Almost there!</h2>
                <p className="text-gray-500 mb-6 text-sm">Enter your details to track your order.</p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <Label htmlFor="phone">Mobile Number <span className="text-red-500">*</span></Label>
                        <Input
                            id="phone"
                            type="tel"
                            placeholder="e.g. 9876543210"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="mt-1"
                        />
                    </div>
                    <div>
                        <Label htmlFor="name">Name (Optional)</Label>
                        <Input
                            id="name"
                            type="text"
                            placeholder="Your Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="mt-1"
                        />
                    </div>

                    {error && <p className="text-red-500 text-sm">{error}</p>}

                    <div className="pt-2 flex flex-col gap-3">
                        <Button type="submit" disabled={loading} className="w-full py-3 rounded-xl">
                            {loading ? 'Verifying...' : 'Continue'}
                        </Button>
                        <button
                            type="button"
                            onClick={handleSkip}
                            className="text-gray-400 text-sm font-medium hover:text-gray-600"
                        >
                            Skip & Continue as Guest
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
