export interface Job {
    id: string;
    title: string;
    company: string;
    description: string;
    tags: string[];
    location: string;
    url: string;
    salary?: string;
}
