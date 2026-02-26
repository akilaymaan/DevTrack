"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { SearchBar } from "@/components/SearchBar";
import { JobCard } from "@/components/JobCard";
import { Job } from "@/types";
import { fetchAggregatedJobs } from "@/lib/api";
import { Toaster } from "sonner";
import { useSession } from "next-auth/react";

export default function Home() {
  const { data: session } = useSession();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [savedJobIds, setSavedJobIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const aggregatedJobs = await fetchAggregatedJobs();
        setJobs(aggregatedJobs);

        if (session?.user) {
          const res = await fetch("/api/jobs/save");
          if (res.ok) {
            const data = await res.json();
            setSavedJobIds(data.savedJobIds || []);
          }
        }
      } catch (error) {
        console.error("Failed to fetch jobs:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [session]);

  const filteredJobs = jobs.filter((job) => {
    const query = activeQuery.toLowerCase();
    if (!query) return true;
    return (
      job.title.toLowerCase().includes(query) ||
      job.company.toLowerCase().includes(query) ||
      job.tags.some((tag) => tag.toLowerCase().includes(query))
    );
  });

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/30 selection:text-white">
      <Toaster theme="dark" position="bottom-right" />
      <Header />

      <main>
        {/* Hero Section */}
        <section id="search" className="relative overflow-hidden border-b border-border/50 bg-card/20 pb-20 pt-24">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
          <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-primary/20 opacity-20 blur-[100px]"></div>

          <div className="container mx-auto relative z-10 px-4 text-center">
            <div className="mb-4 inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
              <span className="flex h-2 w-2 rounded-full bg-primary mr-2 animate-pulse"></span>
              Over 1,000+ developer jobs added this week
            </div>
            <h2 className="mx-auto mb-6 max-w-4xl text-5xl font-extrabold tracking-tight text-white lg:text-7xl">
              Find your next{" "}
              <span className="bg-gradient-to-r from-blue-400 via-primary to-emerald-400 bg-clip-text text-transparent">
                dream tech job
              </span>
            </h2>
            <p className="mx-auto mb-10 max-w-2xl text-lg text-foreground/70">
              Discover opportunities at top-tier tech companies and innovative startups.
              Search by role, stack, or company.
            </p>

            <SearchBar searchQuery={searchQuery} setSearchQuery={setSearchQuery} onSearch={() => setActiveQuery(searchQuery)} />
          </div>
        </section>

        {/* Job Listings Section */}
        <section className="container mx-auto px-4 py-16">
          <div className="mb-8 flex items-center justify-between">
            <h3 className="text-2xl font-bold tracking-tight text-white">
              Recommended for you
            </h3>
            <span className="text-sm font-medium text-foreground/60">
              {loading ? "Loading..." : `Showing ${filteredJobs.length} ${filteredJobs.length === 1 ? 'job' : 'jobs'}`}
            </span>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center p-16 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
              <h4 className="text-xl font-semibold text-white">Fetching live jobs...</h4>
            </div>
          ) : filteredJobs.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredJobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  initialIsSaved={savedJobIds.includes(job.id)}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/50 p-16 text-center">
              <div className="text-6xl mb-4">🔍</div>
              <h4 className="mb-2 text-xl font-semibold text-white">No jobs found</h4>
              <p className="text-foreground/60 max-w-md">
                We couldn't find any jobs matching "{searchQuery}". Try searching for something else or check back later!
              </p>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setActiveQuery("");
                }}
                className="mt-6 rounded-xl bg-primary/10 px-6 py-2 text-sm font-medium text-primary hover:bg-primary/20 transition-colors"
              >
                Clear Filters
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
