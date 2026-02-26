"use client";

import { Job } from "@/types";
import { MapPin, Building2, Send, Bookmark } from "lucide-react";
import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

interface JobCardProps {
    job: Job;
    initialIsSaved?: boolean;
    onUnsave?: (jobId: string) => void;
}

export function JobCard({ job, initialIsSaved = false, onUnsave }: JobCardProps) {
    const cleanDescription = job.description ? job.description.replace(/<[^>]*>?/gm, '') : "";
    const { data: session } = useSession();
    const [isSaved, setIsSaved] = useState(initialIsSaved);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        setIsSaved(initialIsSaved);
    }, [initialIsSaved]);

    const handleSaveJob = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (!session) {
            toast.error("Please log in to save jobs");
            return;
        }

        try {
            setIsSaving(true);
            const res = await fetch("/api/jobs/save", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ job }),
            });

            if (res.ok) {
                const data = await res.json();
                setIsSaved(data.isSaved);
                toast.success(data.message);
                if (!data.isSaved && onUnsave) {
                    onUnsave(job.id);
                }
            } else {
                toast.error("Failed to save job");
            }
        } catch (error) {
            console.error("Save job error:", error);
            toast.error("An error occurred");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="group flex flex-col justify-between rounded-2xl border border-border/50 bg-card/40 p-6 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:bg-card hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-primary/20">
            <div>
                <div className="mb-4 flex items-start justify-between">
                    <div>
                        <h3 className="text-xl font-semibold tracking-tight text-white group-hover:text-primary transition-colors">
                            {job.title}
                        </h3>
                        <div className="mt-2 flex items-center gap-2 text-sm text-foreground/70">
                            <Building2 size={16} />
                            <span className="font-medium">{job.company}</span>
                        </div>
                    </div>
                </div>

                <p className="mb-6 text-sm leading-relaxed text-foreground/60 line-clamp-3">
                    {cleanDescription}
                </p>
            </div>

            <div>
                <div className="mb-6 flex flex-wrap gap-2">
                    {job.tags.map((tag) => (
                        <span
                            key={tag}
                            className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary border border-primary/20"
                        >
                            {tag}
                        </span>
                    ))}
                </div>

                <div className="flex items-center justify-between border-t border-border/50 pt-4">
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-emerald-400">
                        <MapPin size={16} />
                        {job.location}
                    </div>
                    {session ? (
                        <div className="flex gap-2">
                            <a
                                href={job.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-center rounded-xl bg-white/5 border border-white/10 text-white p-2 shadow-sm transition-all hover:bg-white/10 active:scale-95"
                                title="Apply Now"
                            >
                                <Send size={16} />
                            </a>
                            <button
                                onClick={handleSaveJob}
                                disabled={isSaving}
                                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold shadow-sm transition-all active:scale-95 ${isSaved
                                        ? "bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30"
                                        : "bg-white text-black hover:bg-white/90"
                                    }`}
                            >
                                <Bookmark size={16} className={`${isSaved ? "fill-primary" : ""}`} />
                                {isSaved ? "Saved" : "Save Job"}
                            </button>
                        </div>
                    ) : (
                        <a
                            href={job.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 rounded-xl bg-white text-black px-4 py-2 text-sm font-semibold shadow-sm transition-all hover:bg-white/90 active:scale-95"
                        >
                            <Send size={16} className="-ml-1" />
                            Apply Now
                        </a>
                    )}
                </div>
            </div>
        </div>
    );
}
