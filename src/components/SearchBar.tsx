import { Search, MapPin } from "lucide-react";

interface SearchBarProps {
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    onSearch: () => void;
}

export function SearchBar({ searchQuery, setSearchQuery, onSearch }: SearchBarProps) {
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSearch();
    };

    return (
        <form onSubmit={handleSubmit} className="relative mx-auto max-w-3xl overflow-hidden rounded-2xl border border-border/50 bg-card/30 p-2 backdrop-blur-md shadow-2xl shadow-black/40 ring-1 ring-white/10">
            <div className="flex flex-col gap-2 md:flex-row md:items-center">
                <div className="relative flex-1">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                        <Search className="h-5 w-5 text-foreground/50" />
                    </div>
                    <input
                        type="text"
                        className="w-full bg-transparent py-4 pl-12 pr-4 text-sm text-white placeholder-foreground/50 focus:outline-none focus:ring-0"
                        placeholder="Search by job title, stack (e.g., React, Node)..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="hidden h-8 w-px bg-white/10 md:block"></div>
                <div className="relative flex-1 md:max-w-[200px]">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                        <MapPin className="h-5 w-5 text-foreground/50" />
                    </div>
                    <input
                        type="text"
                        className="w-full bg-transparent py-4 pl-12 pr-4 text-sm text-white placeholder-foreground/50 focus:outline-none focus:ring-0"
                        placeholder="Location..."
                        disabled
                    />
                </div>
                <button type="submit" className="hidden md:flex ml-2 items-center justify-center rounded-xl bg-primary px-8 py-4 text-sm font-semibold text-white shadow-lg shadow-primary/30 transition-all hover:shadow-primary/50 hover:bg-primary-hover active:scale-95">
                    Find Jobs
                </button>
            </div>
        </form>
    );
}
