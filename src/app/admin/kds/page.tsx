import { db } from '@/db';
import { orders } from '@/db/schema';
import { requireAdmin } from '@/lib/auth';
import { inArray, asc } from 'drizzle-orm';
import KDSClient from './KDSClient';

export default async function KDSPage() {
    // Beveilig de pagina met jouw bestaande auth-check
    const session = await requireAdmin();

    // Haal actieve bestellingen op met relaties via Drizzle
    const activeOrders = await db.query.orders.findMany({
        where: inArray(orders.status, ['PAID', 'IN_PREPARATION', 'READY']),
        with: {
            user: true,
            location: true,
            orderItems: {
                with: {
                    product: true,
                },
            },
        },
        orderBy: [asc(orders.pickupTime)],
    });

    return (
        <main className="min-h-screen bg-gray-900 text-white p-6">
            <header className="mb-6 flex justify-between items-center border-b border-gray-800 pb-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">CorlaerBroodjes • Keuken Scherm (KDS)</h1>
                    <p className="text-sm text-gray-400 mt-1">Realtime overzicht van actieve kantinebestellingen</p>
                </div>
                <div className="text-sm text-green-400 bg-green-950/50 px-3 py-1.5 rounded-full border border-green-800 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                    Admin: {session.user?.email}
                </div>
            </header>

            <KDSClient initialOrders={activeOrders} />
        </main>
    );
}