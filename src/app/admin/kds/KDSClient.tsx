'use client';

import { useState, useTransition, useEffect } from 'react';
import { updateOrderStatus } from './actions';
import { useRouter } from 'next/navigation';

type OrderWithRelations = {
    id: number;
    totalPrice: string;
    status: 'PENDING_PAYMENT' | 'PAID' | 'IN_PREPARATION' | 'READY' | 'COMPLETED' | 'CANCELLED';
    pickupTime: Date;
    estimatedWaitTimeMinutes: number;
    user: {
        name: string;
        email: string;
    };
    location: {
        name: string;
    };
    orderItems: {
        id: number;
        quantity: number;
        unitPrice: string;
        product: {
            name: string;
        };
    }[];
};

export default function KDSClient({ initialOrders }: { initialOrders: OrderWithRelations[] }) {
    const [orders, setOrders] = useState<OrderWithRelations[]>(initialOrders);
    const [isPending, startTransition] = useTransition();
    const router = useRouter();

    useEffect(() => {
        const interval = setInterval(() => {
            router.refresh();
        }, 10000); // 10000 ms = 10 seconden

        return () => clearInterval(interval);
    }, [router]);

    // Zorg dat lokale state meebeweegt als initialOrders wijzigt door de refresh
    useEffect(() => {
        setOrders(initialOrders);
    }, [initialOrders]);

    const handleStatusChange = (orderId: number, nextStatus: 'PAID' | 'IN_PREPARATION' | 'READY' | 'COMPLETED' | 'CANCELLED') => {
        startTransition(async () => {
            await updateOrderStatus(orderId, nextStatus);
            router.refresh();
        });
    };

    const columns = [
        { title: 'Nieuw / Ontvangen', status: 'PAID' as const, borderCol: 'border-yellow-500', textCol: 'text-yellow-400', nextStatus: 'IN_PREPARATION' as const, actionLabel: 'Start bereiding →' },
        { title: 'In bereiding', status: 'IN_PREPARATION' as const, borderCol: 'border-blue-500', textCol: 'text-blue-400', nextStatus: 'READY' as const, actionLabel: 'Zet op klaar →' },
        { title: 'Klaar voor afhaal', status: 'READY' as const, borderCol: 'border-green-500', textCol: 'text-green-400', nextStatus: 'COMPLETED' as const, actionLabel: 'Afgerond ✓' },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {columns.map(col => {
                const filteredOrders = orders.filter(o => o.status === col.status);
                return (
                    <section key={col.status} className={`bg-gray-800/50 rounded-xl p-4 border border-gray-700 flex flex-col h-[calc(100vh-12rem)]`}>
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-gray-700">
                            <h2 className={`text-xl font-semibold ${col.textCol}`}>{col.title}</h2>
                            <span className="text-xs bg-gray-700 text-gray-200 px-2.5 py-1 rounded-full font-mono">
                                {filteredOrders.length}
                            </span>
                        </div>

                        <div className="space-y-4 overflow-y-auto flex-1 pr-1">
                            {filteredOrders.length === 0 ? (
                                <p className="text-sm text-gray-500 text-center py-8">Geen bestellingen</p>
                            ) : (
                                filteredOrders.map(order => (
                                    <div key={order.id} className={`bg-gray-800 border-l-4 ${col.borderCol} rounded-lg p-4 shadow-md flex flex-col justify-between gap-3 border border-gray-700`}>
                                        <div>
                                            <div className="flex justify-between items-start mb-2">
                                                <div>
                                                    <span className="font-bold text-lg text-gray-100">#{order.id} - {order.user.name}</span>
                                                    <p className="text-xs text-gray-400">{order.location.name}</p>
                                                </div>
                                                <span className="text-xs font-mono bg-gray-700 text-gray-300 px-2 py-1 rounded">
                                                    {new Date(order.pickupTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                            <ul className="text-sm text-gray-300 space-y-1 pl-4 list-disc my-3">
                                                {order.orderItems.map(item => (
                                                    <li key={item.id}>
                                                        <span className="font-semibold text-white">{item.quantity}x</span> {item.product.name}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                        <button
                                            disabled={isPending}
                                            onClick={() => handleStatusChange(order.id, col.nextStatus)}
                                            className="w-full py-2 px-3 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 text-sm font-medium rounded transition-colors text-center text-white"
                                        >
                                            {col.actionLabel}
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </section>
                );
            })}
        </div>
    );
}