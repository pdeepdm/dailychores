"use client";

import { useApp } from "@/context/AppContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { User } from "@/types";
import { Loader2 } from "lucide-react";
import { AvatarView } from "@/components/ui/AvatarView";

export default function Login() {
    const { users, login } = useApp();
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedUser) return;

        setIsLoading(true);
        setError('');

        const success = await login(selectedUser.name, password);
        if (!success) {
            setError('Invalid password');
            setIsLoading(false);
        }
    };

    const handleBack = () => {
        setSelectedUser(null);
        setPassword('');
        setError('');
    }

    if (selectedUser) {
        // Password Screen
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-slate-900 dark:to-slate-800 p-4">
                <Card className="w-full max-w-md animate-in fade-in slide-in-from-bottom-5">
                    <CardHeader className="text-center">
                        <div className="flex justify-center mb-4"><AvatarView value={selectedUser.avatar} className="w-24 h-24 text-6xl" /></div>
                        <CardTitle>Welcome, {selectedUser.name}!</CardTitle>
                        <p className="text-muted-foreground text-sm">Please enter your password</p>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleLogin} className="space-y-4">
                            <input
                                type="password"
                                placeholder="Password"
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                autoFocus
                            />
                            {error && <p className="text-red-500 text-sm font-medium text-center">{error}</p>}

                            <div className="flex gap-2">
                                <Button type="button" variant="ghost" onClick={handleBack} className="flex-1">Back</Button>
                                <Button type="submit" disabled={isLoading} className="flex-1">
                                    {isLoading ? <Loader2 className="animate-spin" /> : 'Enter'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        )
    }

    // Selection Screen
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-slate-900 dark:to-slate-800 p-4">
            <div className="text-center mb-10">
                <h1 className="text-4xl md:text-6xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 mb-4 animate-in fade-in slide-in-from-bottom-5 duration-700">
                    Daily Chores
                </h1>
                <p className="text-xl text-slate-600 dark:text-slate-300">Who is using the app?</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 w-full max-w-4xl">
                {users.length === 0 && <p className="text-center col-span-3 text-muted-foreground">Loading profiles...</p>}
                {users.map((user) => (
                    <UserCard key={user.id} user={user} onSelect={() => setSelectedUser(user)} />
                ))}
            </div>
        </div>
    );
}

function UserCard({ user, onSelect }: { user: User; onSelect: () => void }) {
    const isParent = user.role === 'ADMIN';

    return (
        <Card
            onClick={onSelect}
            className={`cursor-pointer group hover:scale-105 transition-all duration-300 border-2 ${isParent ? 'border-indigo-200 hover:border-indigo-500' : 'border-pink-200 hover:border-pink-500'}`}
        >
            <CardHeader className="text-center">
                <div className="flex justify-center mb-4 group-hover:animate-bounce">
                    <AvatarView value={user.avatar || (isParent ? '👑' : '😊')} className="w-24 h-24 text-6xl" />
                </div>
                <CardTitle className="text-xl md:text-2xl">{user.name}</CardTitle>
                <div className="text-sm text-muted-foreground uppercase tracking-widest mt-2 font-semibold">
                    {isParent ? 'Parent' : 'Kid'}
                </div>
            </CardHeader>
            <CardContent className="text-center">
                {!isParent && (
                    <div className="bg-amber-100 text-amber-700 font-bold py-1 px-3 rounded-full inline-block">
                        {user.points} Points
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
