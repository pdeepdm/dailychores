export type Role = 'ADMIN' | 'USER';

export interface User {
    id: string;
    name: string;
    role: Role;
    points: number; // Current redeemable points
    avatar?: string;
}

export type TaskStatus = 'TODO' | 'CLOSED' | 'ACHIEVED';

export interface Task {
    id: string;
    title: string;
    description?: string;
    assigneeId: string; // User ID of the kid
    status: TaskStatus;
    rewardValue: number;
    createdAt: string; // ISO Date
    completedAt?: string; // When kid marked as closed
    achievedAt?: string; // When parent approved
}

export interface Reward {
    id: string;
    name: string;
    cost: number;
    image?: string;
}
