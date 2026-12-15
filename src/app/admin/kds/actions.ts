'use server';

import { db } from '@/db';
import { orders } from '@/db/schema';
import { requireAdmin } from '@/lib/auth';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function updateOrderStatus(orderId: number, newStatus: 'PAID' | 'IN_PREPARATION' | 'READY' | 'COMPLETED' | 'CANCELLED') {
    // Valideer dat de aanroeper een admin is
    await requireAdmin();

    await db.update(orders)
        .set({ status: newStatus })
        .where(eq(orders.id, orderId));

    revalidatePath('/admin/kds');
}