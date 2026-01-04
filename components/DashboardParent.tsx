"use client";

import { useApp } from "@/context/AppContext";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User, Reward, Task } from "@/types"; // Import types
import { CheckCircle2, TrendingUp, Plus, Calendar, AlertCircle, Pencil, Trash } from "lucide-react";

import { cn } from "@/lib/utils";
import EmojiPicker, { EmojiClickData } from 'emoji-picker-react';
import { Upload, Image as ImageIcon, Smile } from "lucide-react";
import { AvatarView } from "@/components/ui/AvatarView";

export default function DashboardParent() {
    const { currentUser, users, tasks, rewards, refreshData, logout, approveTask, rejectTask, addTask, resetPassword, updateUser, updateReward, deleteReward, deleteTask, updateTask } = useApp();
    const [activeTab, setActiveTab] = useState<'actions' | 'manage' | 'reports'>('actions');
    const [isAddingTask, setIsAddingTask] = useState(false);

    // Manage State
    const [newKidName, setNewKidName] = useState('');
    const [newKidPassword, setNewKidPassword] = useState('');
    const [newRewardName, setNewRewardName] = useState('');
    const [newRewardCost, setNewRewardCost] = useState('');
    const [newRewardImage, setNewRewardImage] = useState('🎁');
    const [resetUserId, setResetUserId] = useState('');
    const [resetNewPassword, setResetNewPassword] = useState('');
    const [resetSuccess, setResetSuccess] = useState('');

    // Edit State
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [editUserName, setEditUserName] = useState('');
    const [editUserAvatar, setEditUserAvatar] = useState('');

    const [editingReward, setEditingReward] = useState<Reward | null>(null);
    const [editRewardName, setEditRewardName] = useState('');
    const [editRewardCost, setEditRewardCost] = useState('');
    const [editRewardImage, setEditRewardImage] = useState('');

    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [editTaskTitle, setEditTaskTitle] = useState('');
    const [editTaskReward, setEditTaskReward] = useState('');

    // Form State
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [newTaskReward, setNewTaskReward] = useState('');
    const [newTaskAssignees, setNewTaskAssignees] = useState<string[]>([]); // Array

    const pendingTasks = tasks.filter(t => t.status === 'CLOSED');
    const activeTasks = tasks.filter(t => t.status === 'TODO');
    const totalAchieved = tasks.filter(t => t.status === 'ACHIEVED').length;

    const handleAddTask = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTaskTitle || !newTaskReward || newTaskAssignees.length === 0) return;

        await addTask(newTaskTitle, parseInt(newTaskReward), newTaskAssignees);
        setNewTaskTitle('');
        setNewTaskReward('');
        setNewTaskAssignees([]);
        setIsAddingTask(false);
    }

    if (!currentUser) return null;

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 font-sans">
            {/* Header */}
            <header className="flex justify-between items-center mb-8 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        Parent Dashboard <span className="text-sm font-normal px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full">Admin</span>
                    </h1>
                </div>
                <Button variant="outline" onClick={logout}>Sign Out</Button>
            </header>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Pending Approval</CardTitle>
                        <AlertCircle className="h-4 w-4 text-orange-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{pendingTasks.length}</div>
                        <p className="text-xs text-muted-foreground">Tasks waiting for review</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Active Tasks</CardTitle>
                        <Calendar className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{activeTasks.length}</div>
                        <p className="text-xs text-muted-foreground">Currently assigned</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Total Completed</CardTitle>
                        <TrendingUp className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalAchieved}</div>
                        <p className="text-xs text-muted-foreground">All time</p>
                    </CardContent>
                </Card>
            </div>

            {/* Tabs */}
            <div className="flex gap-4 border-b mb-6">
                <button
                    onClick={() => setActiveTab('actions')}
                    className={cn("pb-2 px-4 font-medium transition-colors", activeTab === 'actions' ? "border-b-2 border-primary text-primary" : "text-muted-foreground")}
                >
                    Task Board
                </button>
                <button
                    onClick={() => setActiveTab('manage')}
                    className={cn("pb-2 px-4 font-medium transition-colors", activeTab === 'manage' ? "border-b-2 border-primary text-primary" : "text-muted-foreground")}
                >
                    Manage
                </button>
                <button
                    onClick={() => setActiveTab('reports')}
                    className={cn("pb-2 px-4 font-medium transition-colors", activeTab === 'reports' ? "border-b-2 border-primary text-primary" : "text-muted-foreground")}
                >
                    Reports
                </button>
            </div>

            {activeTab === 'manage' && (
                <div className="space-y-8 animate-in fade-in">
                    <div className="grid md:grid-cols-2 gap-8">
                        {/* Manage Kid */}
                        <Card>
                            <CardHeader><CardTitle>{editingUser ? 'Edit Kid Profile' : 'Add New Kid'}</CardTitle></CardHeader>
                            <CardContent>
                                {editingUser ? (
                                    <form onSubmit={async (e) => {
                                        e.preventDefault();
                                        await updateUser(editingUser.id, { name: editUserName, avatar: editUserAvatar });
                                        setEditingUser(null);
                                    }} className="space-y-4">
                                        <input className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="Name" value={editUserName} onChange={e => setEditUserName(e.target.value)} required />
                                        <MediaPicker label="Avatar" value={editUserAvatar} onChange={setEditUserAvatar} />
                                        <div className="flex gap-2">
                                            <Button type="button" variant="outline" onClick={() => setEditingUser(null)} className="flex-1">Cancel</Button>
                                            <Button type="submit" className="flex-1">Update</Button>
                                        </div>
                                    </form>
                                ) : (
                                    <form onSubmit={async (e) => {
                                        e.preventDefault();
                                        if (!newKidName || !newKidPassword) return;
                                        await fetch('/api/users', {
                                            method: 'POST', body: JSON.stringify({ name: newKidName, password: newKidPassword, role: 'USER' })
                                        });
                                        refreshData();
                                        setNewKidName(''); setNewKidPassword('');
                                    }} className="space-y-4">
                                        <input className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="Name" value={newKidName} onChange={e => setNewKidName(e.target.value)} required />
                                        <input type="password" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="Password" value={newKidPassword} onChange={e => setNewKidPassword(e.target.value)} required />
                                        <Button type="submit" className="w-full">Create Kid Profile</Button>
                                    </form>
                                )}

                                {!editingUser && (
                                    <div className="mt-4 pt-4 border-t">
                                        <h4 className="text-sm font-semibold mb-2">Existing Kids</h4>
                                        <div className="space-y-2">
                                            {users.filter(u => u.role !== 'ADMIN').map(u => (
                                                <div key={u.id} className="flex justify-between items-center bg-slate-50 p-2 rounded">
                                                    <span className="flex items-center gap-2"><AvatarView value={u.avatar} className="w-8 h-8 text-xl" /> {u.name}</span>
                                                    <Button size="sm" variant="ghost" onClick={() => {
                                                        setEditingUser(u);
                                                        setEditUserName(u.name);
                                                        setEditUserAvatar(u.avatar || '😊');
                                                    }}>Edit</Button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>



                        {/* Manage Rewards */}



                        {/* Manage Rewards */}
                        <Card>
                            <CardHeader><CardTitle>{editingReward ? 'Edit Reward' : 'Add New Reward'}</CardTitle></CardHeader>
                            <CardContent>
                                {editingReward ? (
                                    <form onSubmit={async (e) => {
                                        e.preventDefault();
                                        await updateReward(editingReward.id, { name: editRewardName, cost: Number(editRewardCost), image: editRewardImage });
                                        setEditingReward(null);
                                    }} className="space-y-4">
                                        <input className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="Reward Name" value={editRewardName} onChange={e => setEditRewardName(e.target.value)} required />
                                        <input type="number" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="Cost" value={editRewardCost} onChange={e => setEditRewardCost(e.target.value)} required />
                                        <input className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="Icon (Emoji)" value={editRewardImage} onChange={e => setEditRewardImage(e.target.value)} required />
                                        <div className="flex gap-2">
                                            <Button type="button" variant="outline" onClick={() => setEditingReward(null)} className="flex-1">Cancel</Button>
                                            <Button type="submit" className="flex-1 bg-pink-600 hover:bg-pink-700 text-white">Save</Button>
                                        </div>
                                    </form>
                                ) : (
                                    <form onSubmit={async (e) => {
                                        e.preventDefault();
                                        if (!newRewardName || !newRewardCost) return;
                                        await fetch('/api/rewards', {
                                            method: 'POST', body: JSON.stringify({ name: newRewardName, cost: newRewardCost, image: newRewardImage })
                                        });
                                        refreshData();
                                        setNewRewardName(''); setNewRewardCost(''); setNewRewardImage('🎁');
                                    }} className="space-y-4">
                                        <input className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="Reward Name" value={newRewardName} onChange={e => setNewRewardName(e.target.value)} required />
                                        <input type="number" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="Cost (Points)" value={newRewardCost} onChange={e => setNewRewardCost(e.target.value)} required />
                                        <MediaPicker label="Icon / Image" value={newRewardImage} onChange={setNewRewardImage} />
                                        <Button type="submit" className="w-full bg-pink-600 hover:bg-pink-700 text-white">Add Reward</Button>
                                    </form>
                                )}

                                {!editingReward && (
                                    <div className="mt-4 pt-4 border-t">
                                        <h4 className="text-sm font-semibold mb-2">Rewards List</h4>
                                        <div className="space-y-2 max-h-48 overflow-y-auto">
                                            {rewards.map(r => (
                                                <div key={r.id} className="flex justify-between items-center bg-slate-50 p-2 rounded">
                                                    <span className="flex-1 truncate flex items-center gap-2">
                                                        <AvatarView value={r.image} className="w-8 h-8 text-xl" />
                                                        {r.name} ({r.cost})
                                                    </span>
                                                    <div className="flex gap-1">
                                                        <Button size="sm" variant="ghost" onClick={() => {
                                                            setEditingReward(r);
                                                            setEditRewardName(r.name);
                                                            setEditRewardCost(String(r.cost));
                                                            setEditRewardImage(r.image || '🎁');
                                                        }}>Edit</Button>
                                                        <Button size="sm" variant="ghost" className="text-red-500 hover:text-red-700 hover:bg-red-50" onClick={() => {
                                                            if (confirm('Delete reward?')) deleteReward(r.id);
                                                        }}>Del</Button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div >

                    {/* Reset Password */}
                    < Card >
                        <CardHeader><CardTitle>Reset User Password</CardTitle></CardHeader>
                        <CardContent>
                            <form onSubmit={async (e) => {
                                e.preventDefault();
                                if (!resetUserId || !resetNewPassword) return;
                                const ok = await resetPassword(resetUserId, resetNewPassword);
                                if (ok) {
                                    setResetSuccess('Password reset successfully');
                                    setResetNewPassword('');
                                    setResetUserId('');
                                    setTimeout(() => setResetSuccess(''), 3000);
                                }
                            }} className="space-y-4">
                                <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={resetUserId} onChange={e => setResetUserId(e.target.value)} required>
                                    <option value="">Select User</option>
                                    {users.map(u => (
                                        <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                                    ))}
                                </select>
                                <input type="text" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="New Password" value={resetNewPassword} onChange={e => setResetNewPassword(e.target.value)} required />
                                {resetSuccess && <p className="text-green-600 text-sm">{resetSuccess}</p>}
                                <Button type="submit" variant="destructive" className="w-full">Reset Password</Button>
                            </form>
                        </CardContent>
                    </Card >
                </div >
            )
            }

            {
                activeTab === 'actions' ? (
                    <div className="space-y-8">
                        {/* Create Task Section */}
                        <div className="flex justify-between items-center">
                            <h2 className="text-xl font-bold">Manage Tasks</h2>
                            <Button onClick={() => setIsAddingTask(!isAddingTask)} variant={isAddingTask ? "secondary" : "default"}>
                                {isAddingTask ? "Cancel" : "Create Task"} <Plus className="ml-2 h-4 w-4" />
                            </Button>
                        </div>

                        {isAddingTask && (
                            <Card className="animate-in fade-in slide-in-from-top-4">
                                <CardHeader>
                                    <CardTitle>Add New Task</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <form onSubmit={handleAddTask} className="flex flex-col md:flex-row gap-4 items-end">
                                        <div className="flex-1 space-y-2 w-full">
                                            <label className="text-sm font-medium">Task Title</label>
                                            <input
                                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                                placeholder="e.g. Clean Room"
                                                value={newTaskTitle}
                                                onChange={e => setNewTaskTitle(e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div className="w-full md:w-48 space-y-2">
                                            <label className="text-sm font-medium">Reward Points</label>
                                            <input
                                                type="number"
                                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                                value={newTaskReward}
                                                onChange={e => setNewTaskReward(e.target.value)}
                                            />
                                        </div>
                                        <div className="w-full md:w-48 space-y-2">
                                            <label className="text-sm font-medium">Assign To</label>
                                            <div className="grid grid-cols-2 gap-2">
                                                {users.filter(u => u.role !== 'ADMIN').map(u => (
                                                    <div key={u.id} className="flex items-center space-x-2 bg-slate-50 dark:bg-slate-800 p-2 rounded">
                                                        <input
                                                            type="checkbox"
                                                            id={`kid-${u.id}`}
                                                            checked={newTaskAssignees.includes(u.id)}
                                                            onChange={(e) => {
                                                                if (e.target.checked) {
                                                                    setNewTaskAssignees([...newTaskAssignees, u.id]);
                                                                } else {
                                                                    setNewTaskAssignees(newTaskAssignees.filter(id => id !== u.id));
                                                                }
                                                            }}
                                                            className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600"
                                                        />
                                                        <label htmlFor={`kid-${u.id}`} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1 flex items-center gap-2">
                                                            <AvatarView value={u.avatar} className="w-6 h-6 text-lg" /> {u.name}
                                                        </label>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                        <Button type="submit" className="w-full md:w-auto">Create</Button>
                                    </form>
                                </CardContent>
                            </Card>
                        )}

                        {/* Pending Reviews */}
                        {pendingTasks.length > 0 && (
                            <div className="space-y-4">
                                <h3 className="text-lg font-semibold text-orange-600 flex items-center gap-2">
                                    <AlertCircle className="h-5 w-5" /> Needs Approval
                                </h3>
                                <div className="grid gap-4">
                                    {pendingTasks.map(task => {
                                        const assignee = users.find(u => u.id === task.assigneeId);
                                        return (
                                            <Card key={task.id} className="border-orange-200 bg-orange-50/50">
                                                <CardContent className="flex items-center justify-between p-6">
                                                    <div>
                                                        <h4 className="font-bold text-lg">{task.title}</h4>
                                                        <p className="text-sm text-slate-500">
                                                            Completed by <span className="font-semibold text-slate-900">{assignee?.name}</span> • Reward: {task.rewardValue} pts
                                                        </p>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <Button size="sm" variant="default" className="bg-green-600 hover:bg-green-700" onClick={() => approveTask(task.id)}>
                                                            Approve
                                                        </Button>
                                                        <Button size="sm" variant="destructive" onClick={() => rejectTask(task.id)}>
                                                            Reject
                                                        </Button>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        )
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Active Task List */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-slate-700">All Active Tasks</h3>
                            <div className="grid gap-4">
                                {activeTasks.map(task => {
                                    const assignee = users.find(u => u.id === task.assigneeId);
                                    const isEditing = editingTask?.id === task.id;

                                    return (
                                        <Card key={task.id}>
                                            <CardContent className="p-4">
                                                {isEditing ? (
                                                    <form
                                                        onSubmit={async (e) => {
                                                            e.preventDefault();
                                                            if (!editingTask) return;
                                                            await updateTask(editingTask.id, { title: editTaskTitle, rewardValue: Number(editTaskReward) });
                                                            setEditingTask(null);
                                                        }}
                                                        className="flex flex-col md:flex-row gap-4 items-end"
                                                    >
                                                        <div className="flex-1 w-full">
                                                            <input
                                                                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm"
                                                                value={editTaskTitle}
                                                                onChange={(e) => setEditTaskTitle(e.target.value)}
                                                                placeholder="Task Title"
                                                                required
                                                            />
                                                        </div>
                                                        <div className="w-full md:w-32">
                                                            <input
                                                                type="number"
                                                                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm"
                                                                value={editTaskReward}
                                                                onChange={(e) => setEditTaskReward(e.target.value)}
                                                                placeholder="Reward"
                                                                required
                                                            />
                                                        </div>
                                                        <div className="flex gap-2">
                                                            <Button type="button" variant="ghost" size="sm" onClick={() => setEditingTask(null)}>Cancel</Button>
                                                            <Button type="submit" size="sm">Save</Button>
                                                        </div>
                                                    </form>
                                                ) : (
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-4">
                                                            <div className="h-2 w-2 rounded-full bg-blue-500"></div>
                                                            <div>
                                                                <div className="font-medium">{task.title}</div>
                                                                <div className="text-xs text-muted-foreground">Assigned to {assignee?.name}</div>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-4">
                                                            <div className="text-sm font-bold text-slate-400">{task.rewardValue} pts</div>
                                                            <div className="flex gap-1">
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="h-8 w-8 text-slate-400 hover:text-blue-500"
                                                                    onClick={() => {
                                                                        setEditingTask(task);
                                                                        setEditTaskTitle(task.title);
                                                                        setEditTaskReward(String(task.rewardValue));
                                                                    }}
                                                                >
                                                                    <Pencil className="h-4 w-4" />
                                                                </Button>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="h-8 w-8 text-slate-400 hover:text-red-500"
                                                                    onClick={() => {
                                                                        if (confirm('Delete this task?')) {
                                                                            deleteTask(task.id);
                                                                        }
                                                                    }}
                                                                >
                                                                    <Trash className="h-4 w-4" />
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </CardContent>
                                        </Card>
                                    )
                                })}
                                {activeTasks.length === 0 && <p className="text-slate-500 italic">No active tasks.</p>}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <h2 className="text-xl font-bold">Monthly Report</h2>
                        <Card>
                            <CardHeader>
                                <CardTitle>Performance Summary</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {users.filter(u => u.role === 'USER').map(kid => {
                                        const kidTasks = tasks.filter(t => t.assigneeId === kid.id);
                                        const completed = kidTasks.filter(t => t.status === 'ACHIEVED').length;
                                        const total = kidTasks.length;
                                        const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

                                        return (
                                            <div key={kid.id} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                                                <div className="flex items-center gap-4">
                                                    <div className="text-2xl"><AvatarView value={kid.avatar} className="w-10 h-10 text-3xl" /></div>
                                                    <div>
                                                        <div className="font-bold">{kid.name}</div>
                                                        <div className="text-sm text-slate-500">Current Points: {kid.points}</div>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-2xl font-bold text-indigo-600">{completed} / {total}</div>
                                                    <div className="text-xs text-muted-foreground">Tasks Completed ({percentage}%)</div>
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}
        </div>
    );
}


function MediaPicker({ label, value, onChange }: { label: string, value: string, onChange: (val: string) => void }) {
    const [mode, setMode] = useState<'emoji' | 'upload'>('emoji');
    const [isUploading, setIsUploading] = useState(false);

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        const formData = new FormData();
        formData.append("file", file);

        try {
            const res = await fetch('/api/upload', { method: 'POST', body: formData });
            if (res.ok) {
                const data = await res.json();
                onChange(data.url);
            }
        } catch (err) {
            console.error("Upload failed", err);
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="space-y-2">
            <label className="text-sm font-medium">{label}</label>
            <div className="flex gap-2 mb-2">
                <Button type="button" size="sm" variant={mode === 'emoji' ? 'default' : 'outline'} onClick={() => setMode('emoji')}><Smile className="w-4 h-4 mr-2" /> Emoji</Button>
                <Button type="button" size="sm" variant={mode === 'upload' ? 'default' : 'outline'} onClick={() => setMode('upload')}><ImageIcon className="w-4 h-4 mr-2" /> Upload Photo</Button>
            </div>

            {mode === 'emoji' ? (
                <div className="border rounded p-2 bg-white dark:bg-slate-900">
                    <EmojiPicker onEmojiClick={(data) => onChange(data.emoji)} width="100%" height={350} searchDisabled={false} />
                    <div className="mt-2 text-sm text-muted-foreground">Selected: <span className="text-2xl">{value}</span></div>
                </div>
            ) : (
                <div className="border rounded-md p-4 bg-slate-50 dark:bg-slate-900 flex flex-col items-center gap-4">
                    {value && (
                        value.startsWith('http') || value.startsWith('/') ?
                            <img src={value} alt="Preview" className="w-24 h-24 rounded-full object-cover border-2 border-indigo-200" /> :
                            <div className="text-4xl">{value}</div>
                    )}
                    <div className="flex items-center gap-2">
                        <label className="cursor-pointer bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors flex items-center gap-2">
                            <Upload className="w-4 h-4" />
                            {isUploading ? "Uploading..." : "Choose File"}
                            <input type="file" className="hidden" accept="image/*" onChange={handleUpload} disabled={isUploading} />
                        </label>
                    </div>
                </div>
            )}
            <input type="hidden" value={value} />
        </div>
    );
}
