import { Job } from "@/types";

export async function fetchAggregatedJobs(): Promise<Job[]> {
    const [remotiveRes, jobicyRes, arbeitnowRes] = await Promise.allSettled([
        fetch("https://remotive.com/api/remote-jobs?category=software-dev&limit=150"),
        fetch("https://jobicy.com/api/v2/remote-jobs?count=100&industry=programming"),
        fetch("https://www.arbeitnow.com/api/job-board-api"),
    ]);

    let aggregatedJobs: Job[] = [];

    // 1. Process Remotive API
    if (remotiveRes.status === "fulfilled") {
        try {
            const data = await remotiveRes.value.json();
            const mappedRemotive = data.jobs.slice(0, 150).map((job: any) => ({
                id: `rm-${job.id}`,
                title: job.title,
                company: job.company_name,
                description: job.description,
                tags: job.tags || [],
                location: job.candidate_required_location || "Remote",
                url: job.url,
                salary: job.salary || undefined,
            }));
            aggregatedJobs = [...aggregatedJobs, ...mappedRemotive];
        } catch (e) {
            console.error("Failed parsing Remotive", e);
        }
    }

    // 2. Process Jobicy API
    if (jobicyRes.status === "fulfilled") {
        try {
            const data = await jobicyRes.value.json();
            const mappedJobicy = data.jobs?.map((job: any) => ({
                id: `jb-${job.id}`,
                title: job.jobTitle,
                company: job.companyName,
                description: job.jobDescription,
                tags: job.jobType ? [job.jobType] : [],
                location: job.jobGeo || "Remote",
                url: job.url,
                salary: (job.annualSalaryMin && job.annualSalaryMax) ? `$${job.annualSalaryMin} - $${job.annualSalaryMax}` : undefined,
            }));
            aggregatedJobs = [...aggregatedJobs, ...mappedJobicy];
        } catch (e) {
            console.error("Failed parsing Jobicy", e);
        }
    }

    // 3. Process Arbeitnow API
    if (arbeitnowRes.status === "fulfilled") {
        try {
            const data = await arbeitnowRes.value.json();
            const mappedArbeitnow = data.data.map((job: any) => ({
                id: `an-${job.slug}`,
                title: job.title,
                company: job.company_name,
                description: job.description,
                tags: job.tags || [],
                location: job.location || "Remote",
                url: job.url,
            }));
            aggregatedJobs = [...aggregatedJobs, ...mappedArbeitnow];
        } catch (e) {
            console.error("Failed parsing Arbeitnow", e);
        }
    }

    // Shuffle the final array so it's a random mix of all 3 APIs
    return aggregatedJobs.sort(() => Math.random() - 0.5);
}
