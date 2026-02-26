"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { JobCard } from "@/components/JobCard";
import { Job } from "@/types";
import { fetchAggregatedJobs } from "@/lib/api";
import { useSession } from "next-auth/react";
import { Bookmark, Loader2 } from "lucide-react";
import Link from "next/link";

export default function SavedJobsPage() {
    const { data: session, status } = useSession();
    const [savedJobs, setSavedJobs] = useState<Job[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (status === "unauthenticated") {
            window.location.href = "/"; // redirect if not logged in
        }
    }, [status]);

    useEffect(() => {
        async function loadSavedJobs() {
            if (!session?.user) return;

            try {
                // 1. Fetch saved job IDs from DB
                const res = await fetch("/api/jobs/save");
                if (!res.ok) throw new Error("Failed to fetch saved IDs");
                const data = await res.json();
                const savedIds = data.savedJobIds || [];

                // 2. Fetch all aggregated jobs (or rely on API caching)
                const allJobs = await fetchAggregatedJobs();

                // 3. Filter only saved jobs
                const userSavedJobs = allJobs.filter(job => savedIds.includes(job.id));
                setSavedJobs(userSavedJobs);
            } catch (error) {
                console.error("Error loading saved jobs:", error);
            } finally {
                setLoading(false);
            }
        }

        if (session) {
            loadSavedJobs();
        }
    }, [session]);

    const handleUnsave = (jobId: string) => {
        setSavedJobs(prev => prev.filter(job => job.id !== jobId));
    };

    if (status === "loading" || loading) {
        return (
            <div className="min-h-screen bg-background text-foreground flex flex-col">
                <Header />
                <div className="flex-1 flex flex-col items-center justify-center p-16">
                    <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                    <h2 className="text-xl font-semibold text-white">Loading your saved jobs...</h2>
                </div>
            </div>
        );
    }

    if (!session) return null; // handled by unauth redirect

    return (
        <div className="min-h-screen bg-background text-foreground selection:bg-primary/30 selection:text-white pb-20">
            <Header />

            <main className="container mx-auto px-4 mt-12">
                <div className="mb-10 border-b border-border/50 pb-8">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="bg-primary/20 p-2 rounded-xl text-primary">
                            <Bookmark size={24} className="fill-primary" />
                        </div>
                        <h1 className="text-4xl font-extrabold tracking-tight text-white">
                            My Saved Jobs
                        </h1>
                    </div>
                    <p className="text-foreground/70 text-lg mt-4 max-w-2xl">
                        Keep track of all the positions you are interested in. Your saved jobs are synced across devices.
                    </p>
                </div>

                {savedJobs.length > 0 ? (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {savedJobs.map((job) => (
                            <JobCard
                                key={job.id}
                                job={job}
                                initialIsSaved={true}
                                onUnsave={handleUnsave}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/50 bg-card/10 p-16 text-center">
                        <Bookmark size={48} className="text-foreground/30 mb-6" />
                        <h3 className="mb-2 text-2xl font-semibold text-white">No saved jobs yet</h3>
                        <p className="text-foreground/60 max-w-md mx-auto mb-8">
                            You haven't saved any roles to tracking. Browse the massive list of aggregated jobs on the main dashboard and click the Bookmark icon to save them here!
                        </p>
                        <Link
                            href="/#search"
                            className="rounded-xl bg-primary px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/30 transition-all hover:bg-primary-hover hover:scale-105 active:scale-95"
                        >
                            Explore Jobs
                        </Link>
                    </div>
                )}
            </main>
        </div>
    );
}
