"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { fetchAggregatedJobs } from "@/lib/api";
import { Building2, Loader2, Users } from "lucide-react";

interface CompanyStats {
    name: string;
    openRoles: number;
}

export default function CompaniesPage() {
    const [companies, setCompanies] = useState<CompanyStats[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadCompanies() {
            try {
                const allJobs = await fetchAggregatedJobs();

                // Aggregate jobs by company name
                const companyMap = new Map<string, number>();
                allJobs.forEach(job => {
                    const name = job.company.trim();
                    if (!name) return;
                    companyMap.set(name, (companyMap.get(name) || 0) + 1);
                });

                // Convert map to array and sort by most open roles
                const sortedCompanies = Array.from(companyMap.entries())
                    .map(([name, count]) => ({ name, openRoles: count }))
                    .sort((a, b) => b.openRoles - a.openRoles);

                setCompanies(sortedCompanies);
            } catch (error) {
                console.error("Failed to load companies:", error);
            } finally {
                setLoading(false);
            }
        }

        loadCompanies();
    }, []);

    return (
        <div className="min-h-screen bg-background text-foreground selection:bg-primary/30 selection:text-white pb-20">
            <Header />

            <main className="container mx-auto px-4 mt-12">
                <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between border-b border-border/50 pb-8 gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="bg-primary/20 p-2 rounded-xl text-primary">
                                <Building2 size={24} />
                            </div>
                            <h1 className="text-4xl font-extrabold tracking-tight text-white">
                                Top Companies
                            </h1>
                        </div>
                        <p className="text-foreground/70 text-lg mt-4 max-w-2xl">
                            Explore the organizations actively hiring remote developers right now.
                        </p>
                    </div>
                    {!loading && (
                        <div className="flex items-center gap-2 bg-card/50 border border-border/50 rounded-full px-4 py-2">
                            <Users size={16} className="text-primary" />
                            <span className="text-sm font-medium text-white">{companies.length} Companies Hiring</span>
                        </div>
                    )}
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center p-16">
                        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                        <h2 className="text-xl font-semibold text-white">Extracting company data...</h2>
                    </div>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {companies.map((company, index) => (
                            <div
                                key={company.name + index}
                                className="group flex flex-col justify-between rounded-2xl border border-border/50 bg-card/40 p-6 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:bg-card hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-primary/20"
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <h3 className="text-lg font-semibold tracking-tight text-white truncate pr-2">
                                        {company.name}
                                    </h3>
                                </div>

                                <div className="mt-4 flex items-center justify-between border-t border-border/50 pt-4">
                                    <span className="text-sm font-medium text-foreground/60">
                                        Open Roles
                                    </span>
                                    <span className="flex items-center justify-center min-w-[32px] h-8 px-2 rounded-lg bg-primary/10 text-primary font-bold text-sm">
                                        {company.openRoles}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
