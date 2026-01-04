"use client";

import { useApp } from "@/context/AppContext";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Circle, Gift } from "lucide-react";
import { cn } from "@/lib/utils";
import { AvatarView } from "@/components/ui/AvatarView";

export default function DashboardKid() {
    const { currentUser, tasks, rewards, completeTask, redeemReward, logout } = useApp();
    const [activeTab, setActiveTab] = useState<'tasks' | 'rewards'>('tasks');

    if (!currentUser) return null;

    const myTasks = tasks.filter(t => t.assigneeId === currentUser.id && t.status !== 'ACHIEVED');
    const finishedTasks = tasks.filter(t => t.assigneeId === currentUser.id && t.status === 'ACHIEVED');

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 font-sans">
            {/* Header */}
            <header className="flex justify-between items-center mb-6 bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm">
                <div className="flex items-center gap-3">
                    <AvatarView value={currentUser.avatar} className="w-16 h-16 text-4xl" />
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Hi, {currentUser.name}!</h1>
                        <p className="text-slate-500">Ready to earn some stars?</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <div className="bg-amber-100 text-amber-700 px-4 py-2 rounded-full font-bold flex items-center gap-2">
                        <span>⭐</span> {currentUser.points}
                    </div>
                    <Button variant="ghost" onClick={logout}>Exit</Button>
                </div>
            </header>

            {/* Navigation */}
            <div className="flex gap-2 mb-6">
                <Button
                    variant={activeTab === 'tasks' ? 'default' : 'secondary'}
                    onClick={() => setActiveTab('tasks')}
                    className="flex-1 rounded-xl h-12 text-lg"
                >
                    📋 My Tasks
                </Button>
                <Button
                    variant={activeTab === 'rewards' ? 'premium' : 'secondary'}
                    onClick={() => setActiveTab('rewards')}
                    className="flex-1 rounded-xl h-12 text-lg"
                >
                    🎁 Rewards
                </Button>
            </div>

            {/* Main Content */}
            <div className="space-y-4">
                {activeTab === 'tasks' ? (
                    <div className="space-y-4">
                        {myTasks.length === 0 && (
                            <div className="text-center py-20 text-slate-400">
                                <p className="text-2xl">🎉 No tasks todo! Great job!</p>
                            </div>
                        )}
                        {myTasks.map(task => (
                            <Card key={task.id} className={cn("border-l-4 transition-all", task.status === 'CLOSED' ? 'border-l-green-400 opacity-60' : 'border-l-indigo-400')}>
                                <CardContent className="flex items-center justify-between p-6">
                                    <div className="flex items-center gap-4">
                                        <div className={cn("p-3 rounded-full", task.status === 'CLOSED' ? 'bg-green-100 text-green-600' : 'bg-indigo-100 text-indigo-600')}>
                                            {task.status === 'CLOSED' ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 decoration-slate-400">{task.title}</h3>
                                            <p className="text-slate-500 text-sm font-medium">+{task.rewardValue} Points</p>
                                        </div>
                                    </div>
                                    {task.status === 'TODO' && (
                                        <Button size="lg" onClick={() => completeTask(task.id)} className="bg-indigo-600 hover:bg-indigo-700">
                                            Done?
                                        </Button>
                                    )}
                                    {task.status === 'CLOSED' && (
                                        <span className="text-green-600 font-bold px-4 py-2 bg-green-50 rounded-lg">Waiting for Parent</span>
                                    )}
                                </CardContent>
                            </Card>
                        ))}

                        {/* Recently Achieved section? Maybe optional */}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 ml-auto gap-4">
                        {rewards.map(reward => (
                            <Card key={reward.id} className="overflow-hidden hover:shadow-lg transition-all border-pink-100">
                                <div className="h-32 bg-gradient-to-br from-pink-100 to-purple-100 flex items-center justify-center text-6xl">
                                    <AvatarView value={reward.image} className="w-24 h-24 text-6xl" />
                                </div>
                                <CardHeader>
                                    <CardTitle>{reward.name}</CardTitle>
                                    <CardDescription>Cost: {reward.cost} Points</CardDescription>
                                </CardHeader>
                                <CardFooter>
                                    <Button
                                        className="w-full"
                                        variant="premium"
                                        disabled={currentUser.points < reward.cost}
                                        onClick={() => redeemReward(reward.id)}
                                    >
                                        {currentUser.points < reward.cost ? `Need ${reward.cost - currentUser.points} more` : 'Redeem Prize!'}
                                    </Button>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
