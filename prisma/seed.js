const { PrismaClient } = require('@prisma/client')
const { hash } = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
    const password = await hash('admin123', 12)

    // Create Parent if not exists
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
    } else {
        console.log('Parent already exists')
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
            console.log(`Reward ${r.name} created`)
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
