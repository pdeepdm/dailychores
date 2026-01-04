const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('--- Starting Verification ---');

    // 1. Setup Users
    const u1 = await prisma.user.upsert({ where: { name: 'VUser1' }, update: {}, create: { name: 'VUser1', password: 'p1', role: 'USER' } });
    const u2 = await prisma.user.upsert({ where: { name: 'VUser2' }, update: {}, create: { name: 'VUser2', password: 'p2', role: 'USER' } });
    console.log('Users setup.');

    // 2. Multi-Assign Test
    const res = await fetch('http://localhost:3000/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'MultiTask', rewardValue: 10, assigneeIds: [u1.id, u2.id] })
    });

    if (res.ok) {
        const tasks = await res.json();
        if (tasks.length === 2) console.log('✅ Multi-Assign: Linked to 2 users');
        else console.error('❌ Multi-Assign: Created ' + tasks.length + ' tasks instead of 2');
    } else {
        console.error('❌ Multi-Assign Failed: ' + res.status);
    }

    // 3. Reject Task Test
    // Create a CLOSED task
    const task = await prisma.task.create({ data: { title: 'RejectMe', rewardValue: 5, assigneeId: u1.id, status: 'CLOSED', completedAt: new Date() } });

    const resReject = await fetch('http://localhost:3000/api/tasks', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: task.id, status: 'TODO' })
    });

    if (resReject.ok) {
        const updated = await resReject.json();
        if (updated.status === 'TODO' && updated.completedAt === null) console.log('✅ Reject Task: Status reverted to TODO');
        else console.error('❌ Reject Task: Incorrect state ' + JSON.stringify(updated));
    } else {
        console.error('❌ Reject Task Failed: ' + resReject.status);
    }

    // 4. Password Reset Test
    const resReset = await fetch('http://localhost:3000/api/users/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: u1.id, newPassword: 'newpassword123' })
    });

    if (resReset.ok) {
        // Verify login
        const loginRes = await fetch('http://localhost:3000/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ name: 'VUser1', password: 'newpassword123' })
        });
        if (loginRes.ok) console.log('✅ Password Reset: Login with new password successful');
        else console.error('❌ Password Reset: Login failed');
    } else {
        console.error('❌ Password Reset Failed');
    }

    console.log('--- Verification Complete ---');
}

main();
