import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

import prisma from '@/lib/prisma';

export async function GET() {
    const rewards = await prisma.reward.findMany();
    return NextResponse.json(rewards);
}

export async function POST(request: Request) {
    try {
        const { name, cost, image } = await request.json();
        const newReward = await prisma.reward.create({
            data: { name, cost: Number(cost), image }
        });
        return NextResponse.json(newReward);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to create reward' }, { status: 500 });
    }
}

// Redeem logic
export async function PUT(request: Request) {
    try {
        const body = await request.json();

        // REDEEM Logic
        if (body.userId && body.rewardId) {
            const { userId, rewardId } = body;
            const reward = await prisma.reward.findUnique({ where: { id: rewardId } });
            const user = await prisma.user.findUnique({ where: { id: userId } });

            if (!reward || !user) {
                return NextResponse.json({ error: 'Not found' }, { status: 404 });
            }

            if (user.points < reward.cost) {
                return NextResponse.json({ error: 'Insufficient points' }, { status: 400 });
            }

            const updatedUser = await prisma.user.update({
                where: { id: userId },
                data: { points: { decrement: reward.cost } }
            });

            return NextResponse.json(updatedUser);
        }

        // UPDATE Logic
        if (body.id) {
            const { id, name, cost, image } = body;
            const updatedReward = await prisma.reward.update({
                where: { id },
                data: {
                    name,
                    cost: cost ? Number(cost) : undefined,
                    image
                }
            });
            return NextResponse.json(updatedReward);
        }

        return NextResponse.json({ error: 'Invalid request' }, { status: 400 });

    } catch (error) {
        console.error('Reward op error:', error);
        return NextResponse.json({ error: 'Operation failed' }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) return NextResponse.json({ error: 'Missing ID' }, { status: 400 });

        await prisma.reward.delete({ where: { id } });
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
    }
}
