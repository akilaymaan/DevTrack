"use client";

import { Briefcase, LogOut } from "lucide-react";
import { useSession, signIn, signOut } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";

export function Header() {
    const { data: session, status } = useSession();

    return (
        <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Link href="/" className="bg-primary/20 p-2 rounded-xl text-primary transition-transform hover:scale-105">
                        <Briefcase size={24} className="animate-pulse duration-2000" />
                    </Link>
                    <Link href="/" className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent transition-opacity hover:opacity-80">
                        DevTrack
                    </Link>
                </div>
                <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-foreground/80">
                    <Link href="/#search" className="hover:text-primary transition-colors">Find Jobs</Link>
                    {session?.user && (
                        <Link href="/saved" className="hover:text-primary transition-colors">My Saved Jobs</Link>
                    )}
                    <Link href="/companies" className="hover:text-primary transition-colors">Companies</Link>
                    <Link href="/salaries" className="hover:text-primary transition-colors">Salaries</Link>
                </nav>
                <div className="flex items-center gap-4">
                    {status === "loading" ? (
                        <div className="h-8 w-8 animate-pulse rounded-full bg-white/10"></div>
                    ) : session?.user ? (
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-3 rounded-full border border-border/50 bg-card/50 py-1 pl-1 pr-4 backdrop-blur-md">
                                {session.user.image ? (
                                    <Image
                                        src={session.user.image}
                                        alt={session.user.name || "User Avatar"}
                                        width={32}
                                        height={32}
                                        className="rounded-full shadow-sm ring-1 ring-primary/20"
                                    />
                                ) : (
                                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 text-sm font-semibold text-primary">
                                        {session.user.name?.charAt(0) || "U"}
                                    </div>
                                )}
                                <span className="text-sm font-medium text-white max-w-[100px] truncate">
                                    {session.user.name}
                                </span>
                            </div>
                            <button
                                onClick={() => signOut()}
                                className="group flex items-center justify-center rounded-full bg-white/5 p-2 text-foreground/70 transition-colors hover:bg-white/10 hover:text-white"
                                title="Sign Out"
                            >
                                <LogOut size={18} className="transition-transform group-hover:-translate-x-0.5" />
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={() => signIn("github")}
                            className="text-sm font-medium hover:text-primary transition-colors"
                        >
                            Log in
                        </button>
                    )}
                    <button
                        onClick={() => toast.info("Post a Job feature coming soon!")}
                        className="hidden sm:block bg-primary hover:bg-primary-hover text-white text-sm font-semibold py-2 px-4 rounded-full transition-all hover:scale-105 active:scale-95 shadow-[0_0_15px_rgba(59,130,246,0.5)]"
                    >
                        + Post a Job
                    </button>
                </div>
            </div>
        </header>
    );
}
