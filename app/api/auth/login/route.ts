import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { compare } from 'bcryptjs';
import { SignJWT } from 'jose';
import { cookies } from 'next/headers';

import prisma from '@/lib/prisma';

const SECRET_KEY = new TextEncoder().encode('super-secret-key-change-this');

export async function POST(request: Request) {
    try {
        const { name, password } = await request.json();

        // Find user
        // Note: In real app, name should be unique. Here assuming name is unique enough.
        const user = await prisma.user.findFirst({
            where: { name: name } // basic case sensitive match
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 401 });
        }

        const isValid = await compare(password, user.password);
        if (!isValid) {
            return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
        }

        // Create JWT
        const token = await new SignJWT({ id: user.id, role: user.role })
            .setProtectedHeader({ alg: 'HS256' })
            .setExpirationTime('24h')
            .sign(SECRET_KEY);

        // Set Cookie
        (await cookies()).set('session', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24, // 24 hours
        });

        return NextResponse.json({
            id: user.id,
            name: user.name,
            role: user.role,
            points: user.points,
            avatar: user.avatar
        });

    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
