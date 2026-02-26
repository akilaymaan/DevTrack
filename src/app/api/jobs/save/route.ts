import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { dbConnect } from "@/lib/mongodb";
import SavedJob from "@/models/SavedJob";

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        const userId = (session?.user as any)?.id;
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { job } = await req.json();
        if (!job || !job.id) {
            return NextResponse.json({ error: "Invalid job data" }, { status: 400 });
        }

        await dbConnect();

        // Check if the job is already saved
        const existingJob = await SavedJob.findOne({
            userId: userId,
            jobId: job.id,
        });

        if (existingJob) {
            // Unsave the job (toggle)
            await SavedJob.deleteOne({ _id: existingJob._id });
            return NextResponse.json({ message: "Job unsaved", isSaved: false });
        } else {
            // Save the job
            await SavedJob.create({
                userId: userId,
                jobId: job.id,
                title: job.title,
                company: job.company,
                url: job.url,
                location: job.location,
            });
            return NextResponse.json({ message: "Job saved", isSaved: true });
        }
    } catch (error) {
        console.error("Error in /api/jobs/save POST:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        const userId = (session?.user as any)?.id;
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await dbConnect();

        const savedJobs = await SavedJob.find({ userId: userId }).select("jobId");
        const savedJobIds = savedJobs.map((doc: any) => doc.jobId);

        return NextResponse.json({ savedJobIds });
    } catch (error) {
        console.error("Error in /api/jobs/save GET:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
