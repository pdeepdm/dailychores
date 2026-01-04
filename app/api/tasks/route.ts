import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

import prisma from '@/lib/prisma';

export async function GET() {
    try {
        const tasks = await prisma.task.findMany({
            orderBy: { createdAt: 'desc' }
        });
        return NextResponse.json(tasks);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch tasks' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const { title, rewardValue, assigneeIds } = await request.json(); // Changed to assigneeIds array

        // Basic validation
        if (!title || !assigneeIds || !Array.isArray(assigneeIds) || assigneeIds.length === 0) {
            return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
        }

        // Create a task for each assignee
        const createdTasks = await prisma.$transaction(
            assigneeIds.map((assigneeId: string) =>
                prisma.task.create({
                    data: {
                        title,
                        rewardValue: Number(rewardValue),
                        assigneeId,
                        status: 'TODO'
                    }
                })
            )
        );

        return NextResponse.json(createdTasks);

    } catch (error) {
        console.error('Create task error:', error);
        return NextResponse.json({ error: 'Failed to create task' }, { status: 500 });
    }
}

// Update task status or details
export async function PUT(request: Request) {
    try {
        const { id, status, title, rewardValue } = await request.json();

        const task = await prisma.task.findUnique({ where: { id } });
        if (!task) return NextResponse.json({ error: 'Task not found' }, { status: 404 });

        let updateData: any = {};

        // Status update logic
        if (status) {
            updateData.status = status;
            if (status === 'TODO') {
                // Rejecting task: clear completedAt
                updateData.completedAt = null;
            } else if (status === 'CLOSED') {
                updateData.completedAt = new Date();
            } else if (status === 'ACHIEVED') {
                updateData.achievedAt = new Date();
                // Award points logic
                return await prisma.$transaction(async (tx: any) => {
                    const updatedTask = await tx.task.update({
                        where: { id },
                        data: updateData
                    });

                    // Award points
                    await tx.user.update({
                        where: { id: task.assigneeId },
                        data: { points: { increment: task.rewardValue } }
                    });

                    return updatedTask;
                }).then(res => NextResponse.json(res));
            }
        }

        // Generic details update
        if (title) updateData.title = title;
        if (rewardValue !== undefined) updateData.rewardValue = Number(rewardValue);

        const updatedTask = await prisma.task.update({
            where: { id },
            data: updateData
        });

        return NextResponse.json(updatedTask);
    } catch (error) {
        console.error('Update task error:', error);
        return NextResponse.json({ error: 'Failed to update task' }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });

        await prisma.task.delete({ where: { id } });
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Delete task error:', error);
        return NextResponse.json({ error: 'Failed to delete task' }, { status: 500 });
    }
}
