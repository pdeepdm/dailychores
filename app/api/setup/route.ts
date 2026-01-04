import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

import prisma from '@/lib/prisma';

export async function GET() {
    try {
        const password = await hash('admin123', 12);

        // Create Parent
        const existingParent = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
        if (!existingParent) {
            await prisma.user.create({
                data: {
                    name: 'Parent',
                    password,
                    role: 'ADMIN',
                    avatar: '👑',
                    points: 0
                }
            });
        }

        // Rewards
        const rewards = [
            { name: 'TV Time (30 mins)', cost: 100, image: '📺' },
            { name: 'Ice Cream', cost: 200, image: '🍦' },
            { name: 'New Game', cost: 1000, image: '🎮' },
        ];

        for (const r of rewards) {
            const exists = await prisma.reward.findFirst({ where: { name: r.name } });
            if (!exists) {
                await prisma.reward.create({ data: r });
            }
        }

        return NextResponse.json({ success: true, message: 'Database seeded successfully' });

    } catch (error) {
        console.error('Seeding error:', error);
        return NextResponse.json({ error: String(error) }, { status: 500 });
    }
}
