"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Task, User, Reward } from '@/types';
import { useRouter } from 'next/navigation';

interface AppContextType {
    currentUser: User | null;
    users: User[];
    tasks: Task[];
    rewards: Reward[];
    login: (name: string, password: string) => Promise<boolean>;
    logout: () => void;
    addTask: (title: string, rewardValue: number, assigneeIds: string[]) => void; // Changed to array
    completeTask: (taskId: string) => void;
    approveTask: (taskId: string) => void;
    rejectTask: (taskId: string) => void;
    redeemReward: (rewardId: string) => void;
    updateUser: (id: string, data: Partial<User>) => Promise<void>; // New
    updateReward: (id: string, data: Partial<Reward>) => Promise<void>; // New
    deleteReward: (id: string) => Promise<void>; // New
    deleteTask: (id: string) => Promise<void>; // New V2
    updateTask: (id: string, data: Partial<Task>) => Promise<void>; // New V2
    resetPassword: (userId: string, newPassword: string) => Promise<boolean>;
    refreshData: () => void;
    isLoaded: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [users, setUsers] = useState<User[]>([]);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [rewards, setRewards] = useState<Reward[]>([]);
    const [isLoaded, setIsLoaded] = useState(false);
    const router = useRouter();

    const fetchData = async () => {
        try {
            const [usersRes, tasksRes, rewardsRes] = await Promise.all([
                fetch('/api/users'),
                fetch('/api/tasks'),
                fetch('/api/rewards')
            ]);

            if (usersRes.ok) setUsers(await usersRes.json());
            if (tasksRes.ok) setTasks(await tasksRes.json());
            if (rewardsRes.ok) setRewards(await rewardsRes.json());
        } catch (e) {
            console.error("Failed to fetch data", e);
        }
    };

    const checkSession = async () => {
        try {
            await fetchData(); // Fetch data (users, tasks, etc)
            const res = await fetch('/api/auth/me');
            if (res.ok) {
                const user = await res.json();
                setCurrentUser(user);
            }
        } catch (e) {
            // not logged in
        } finally {
            setIsLoaded(true);
        }
    };

    useEffect(() => {
        checkSession();
    }, []);

    const login = async (name: string, password: string) => {
        const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, password })
        });

        if (res.ok) {
            const user = await res.json();
            setCurrentUser(user);
            await fetchData();
            return true;
        }
        return false;
    };

    const logout = async () => {
        await fetch('/api/auth/logout', { method: 'POST' });
        setCurrentUser(null);
        router.refresh();
    };

    const addTask = async (title: string, rewardValue: number, assigneeIds: string[]) => {
        const res = await fetch('/api/tasks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, rewardValue, assigneeIds })
        });
        if (res.ok) fetchData();
    };

    const completeTask = async (taskId: string) => {
        const res = await fetch('/api/tasks', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: taskId, status: 'CLOSED' })
        });
        if (res.ok) fetchData();
    };

    const approveTask = async (taskId: string) => {
        const res = await fetch('/api/tasks', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: taskId, status: 'ACHIEVED' })
        });
        if (res.ok) {
            // Also refresh users to update points
            const usersRes = await fetch('/api/users');
            if (usersRes.ok) setUsers(await usersRes.json());
            fetchData();
        }
    };

    const rejectTask = async (taskId: string) => {
        const res = await fetch('/api/tasks', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: taskId, status: 'TODO' })
        });
        if (res.ok) fetchData();
    };

    const resetPassword = async (userId: string, newPassword: string) => {
        const res = await fetch('/api/users/reset-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, newPassword })
        });
        return res.ok;
    };



    const updateUser = async (id: string, data: Partial<User>) => {
        const res = await fetch('/api/users', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, ...data })
        });
        if (res.ok) {
            fetchData();
            // If current user is updated
            if (currentUser && currentUser.id === id) {
                const updated = await res.json();
                setCurrentUser(updated);
            }
        }
    };

    const updateReward = async (id: string, data: Partial<Reward>) => {
        const res = await fetch('/api/rewards', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, ...data })
        });
        if (res.ok) fetchData();
    };

    const deleteReward = async (id: string) => {
        const res = await fetch(`/api/rewards?id=${id}`, { method: 'DELETE' });
        if (res.ok) fetchData();
    };

    const deleteTask = async (id: string) => {
        const res = await fetch(`/api/tasks?id=${id}`, { method: 'DELETE' });
        if (res.ok) fetchData();
    };

    const updateTask = async (id: string, data: Partial<Task>) => {
        const res = await fetch('/api/tasks', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, ...data })
        });
        if (res.ok) fetchData();
    };

    const redeemReward = async (rewardId: string) => {
        if (!currentUser) return;
        const res = await fetch('/api/rewards', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: currentUser.id, rewardId })
        });
        if (res.ok) {
            const updatedUser = await res.json();
            // Update current user points locally and in users list
            setCurrentUser(prev => prev ? { ...prev, points: updatedUser.points } : null);
            setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
        }
    };

    return (
        <AppContext.Provider value={{
            currentUser, users, tasks, rewards,
            login, logout, addTask, completeTask, approveTask, rejectTask, redeemReward, resetPassword,
            updateUser, updateReward, deleteReward, deleteTask, updateTask,
            refreshData: fetchData,
            isLoaded
        }}>
            {children}
        </AppContext.Provider>
    );
}

export function useApp() {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useApp must be used within an AppProvider');
    }
    return context;
}
