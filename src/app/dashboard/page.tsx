import { createClient } from "@/lib/supabase/server";
import { BookmarkList } from "@/components/BookmarkList";
import { AddBookmark } from "@/components/AddBookmark";

export default async function DashboardPage() {
  const supabase = await createClient();
  
  // Server-side initial data fetch for SEO and performance
  const { data: bookmarks, error } = await supabase
    .from("bookmarks")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching bookmarks:", error);
  }

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">My Bookmarks</h1>
          <p className="text-slate-400 mt-1">
            Save and organize your favorite links
          </p>
        </div>
        <AddBookmark />
      </div>

      {/* Bookmarks List with Real-time Updates */}
      <BookmarkList initialBookmarks={bookmarks ?? []} />
    </div>
  );
}
