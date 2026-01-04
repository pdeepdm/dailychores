
import { cn } from "@/lib/utils";

export function AvatarView({ value, className }: { value?: string | null, className?: string }) {
    if (!value) return <span className={className}>?</span>;
    if (value.startsWith('http') || value.startsWith('/')) {
        return <img src={value} alt="Avatar" className={cn("object-cover rounded-full", className || "w-8 h-8")} />;
    }
    return <span className={className || "text-xl"}>{value}</span>;
}
