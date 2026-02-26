"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { fetchAggregatedJobs } from "@/lib/api";
import { Job } from "@/types";
import { Banknote, Loader2, DollarSign } from "lucide-react";

export default function SalariesPage() {
    const [salaryJobs, setSalaryJobs] = useState<Job[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadSalaries() {
            try {
                const allJobs = await fetchAggregatedJobs();

                // Filter jobs to only include those that have explicit salary definitions
                const jobsWithSalaries = allJobs.filter(job => job.salary && job.salary.trim() !== "");

                setSalaryJobs(jobsWithSalaries);
            } catch (error) {
                console.error("Failed to load salaries:", error);
            } finally {
                setLoading(false);
            }
        }

        loadSalaries();
    }, []);

    return (
        <div className="min-h-screen bg-background text-foreground selection:bg-primary/30 selection:text-white pb-20">
            <Header />

            <main className="container mx-auto px-4 mt-12">
                <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between border-b border-border/50 pb-8 gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="bg-emerald-500/20 p-2 rounded-xl text-emerald-400">
                                <Banknote size={24} />
                            </div>
                            <h1 className="text-4xl font-extrabold tracking-tight text-white">
                                Developer Salaries
                            </h1>
                        </div>
                        <p className="text-foreground/70 text-lg mt-4 max-w-2xl">
                            Filter through verified job listings that explicitly state their salary bands and compensation.
                        </p>
                    </div>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center p-16">
                        <Loader2 className="h-12 w-12 animate-spin text-emerald-400 mb-4" />
                        <h2 className="text-xl font-semibold text-white">Scanning jobs for salary data...</h2>
                    </div>
                ) : salaryJobs.length > 0 ? (
                    <div className="overflow-x-auto rounded-xl border border-border/50 bg-card/20 backdrop-blur-sm shadow-2xl">
                        <table className="w-full text-left text-sm text-foreground/80">
                            <thead className="border-b border-border/50 bg-card/40 text-foreground">
                                <tr>
                                    <th scope="col" className="px-6 py-4 font-semibold text-white">Job Title</th>
                                    <th scope="col" className="px-6 py-4 font-semibold text-white">Company</th>
                                    <th scope="col" className="px-6 py-4 font-semibold text-white">Salary Range</th>
                                    <th scope="col" className="px-6 py-4 font-semibold text-white text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/30">
                                {salaryJobs.map((job) => (
                                    <tr key={job.id} className="transition-colors hover:bg-white/5">
                                        <td className="px-6 py-4 font-medium text-white max-w-[300px] truncate" title={job.title}>
                                            {job.title}
                                        </td>
                                        <td className="px-6 py-4 text-foreground/70">{job.company}</td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 font-medium text-emerald-400 border border-emerald-500/20">
                                                <DollarSign size={14} className="-ml-1" />
                                                {job.salary}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <a
                                                href={job.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-block rounded-lg bg-white/10 px-4 py-2 font-medium text-white transition-colors hover:bg-white/20 active:scale-95"
                                            >
                                                Apply
                                            </a>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/50 bg-card/10 p-16 text-center">
                        <Banknote size={48} className="text-foreground/30 mb-4" />
                        <h3 className="text-xl font-semibold text-white">No salary data currently available</h3>
                        <p className="text-foreground/60 max-w-md mx-auto mt-2">
                            The APIs didn't return any jobs with explicit salary bands at the moment. Try checking back later!
                        </p>
                    </div>
                )}
            </main>
        </div>
    );
}
