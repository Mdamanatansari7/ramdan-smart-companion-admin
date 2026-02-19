import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function GlassCard({
    children,
    className,
    glow = "none",
    hover = true,
    delay = 0
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
                duration: 0.4,
                delay,
                ease: [0.25, 0.46, 0.45, 0.94]
            }}
            whileHover={hover ? { y: -2, transition: { duration: 0.2 } } : undefined}
            className={cn(
                "bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6",
                glow === "gold" && "shadow-[0_0_30px_rgba(212,175,55,0.1)]",
                className
            )}
        >
            {children}
        </motion.div>
    );
}
