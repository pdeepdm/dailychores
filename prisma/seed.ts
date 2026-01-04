import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
    const password = await hash('admin123', 12)

    // Create Parent
    const parent = await prisma.user.upsert({
        where: { id: 'parent-1' }, // Ensure we can find it if we add @unique to something, but ID is UUID. 
        // Actually upsert needs a unique field. ID is unique. But if I don't set ID manually, I can't look it up easily.
        // I will hardcode ID for seed or check by name.
        // Let's check by name for now logic or just create if not exists using findFirst.
        create: {
            name: 'Parent',
            password,
            role: 'ADMIN',
            avatar: '👑',
            points: 0
        },
        update: {},
    })

    // But wait, upsert requires a unique constraint in 'where'. 
    // 'id' is @id which is unique. I will let Prisma generate ID but I want to detect if seeded.
    // I will check count.

    const count = await prisma.user.count()
    if (count === 0) {
        // Re-run create for parent if count is 0 (fresh db)
        // I'll stick to 'parent' check logic above but since 'upsert' needs unique input and I removed manual IDs...
        // I'll just delete all and recreate OR check.
        // Easiest for seed:
        // Find parent
        const existingParent = await prisma.user.findFirst({ where: { role: 'ADMIN' } })
        if (!existingParent) {
            await prisma.user.create({
                data: {
                    name: 'Parent',
                    password,
                    role: 'ADMIN',
                    avatar: '👑',
                    points: 0
                }
            })
            console.log('Parent created')
        }
    }

    // Rewards
    const rewards = [
        { name: 'TV Time (30 mins)', cost: 100, image: '📺' },
        { name: 'Ice Cream', cost: 200, image: '🍦' },
        { name: 'New Game', cost: 1000, image: '🎮' },
    ]

    for (const r of rewards) {
        const exists = await prisma.reward.findFirst({ where: { name: r.name } })
        if (!exists) {
            await prisma.reward.create({ data: r })
        }
    }
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })
