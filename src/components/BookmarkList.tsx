"use client";

import { createClient } from "@/lib/supabase/client";
import { Bookmark } from "@/types/database";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import Image from "next/image";

interface BookmarkListProps {
  initialBookmarks: Bookmark[];
}

// Custom event for optimistic updates
const BOOKMARK_ADDED_EVENT = "bookmark-added";

export function BookmarkList({ initialBookmarks }: BookmarkListProps) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(initialBookmarks);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Handle optimistic bookmark additions
  const addBookmark = useCallback((bookmark: Bookmark) => {
    setBookmarks((prev) => {
      // Prevent duplicates
      if (prev.some((b) => b.id === bookmark.id)) {
        return prev;
      }
      return [bookmark, ...prev];
    });
  }, []);

  // Listen for optimistic updates from AddBookmark component
  useEffect(() => {
    const handleBookmarkAdded = (e: CustomEvent<Bookmark>) => {
      addBookmark(e.detail);
    };

    window.addEventListener(
      BOOKMARK_ADDED_EVENT,
      handleBookmarkAdded as EventListener
    );

    return () => {
      window.removeEventListener(
        BOOKMARK_ADDED_EVENT,
        handleBookmarkAdded as EventListener
      );
    };
  }, [addBookmark]);

  // Realtime subscription for live updates (cross-tab sync)
  useEffect(() => {
    const supabase = createClient();
    
    // Get user for filtering
    const setupRealtime = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) return;

      const channel = supabase
        .channel(`bookmarks-${user.id}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "bookmarks",
            filter: `user_id=eq.${user.id}`,
          },
          (payload) => {
            const newBookmark = payload.new as Bookmark;
            // Use addBookmark to prevent duplicates
            addBookmark(newBookmark);
          }
        )
        .on(
          "postgres_changes",
          {
            event: "DELETE",
            schema: "public",
            table: "bookmarks",
            filter: `user_id=eq.${user.id}`,
          },
          (payload) => {
            const deletedBookmark = payload.old as Bookmark;
            setBookmarks((prev) =>
              prev.filter((b) => b.id !== deletedBookmark.id)
            );
          }
        )
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "bookmarks",
            filter: `user_id=eq.${user.id}`,
          },
          (payload) => {
            const updatedBookmark = payload.new as Bookmark;
            setBookmarks((prev) =>
              prev.map((b) => (b.id === updatedBookmark.id ? updatedBookmark : b))
            );
          }
        )
        .subscribe((status) => {
          if (status === "SUBSCRIBED") {
            console.log("Realtime connected");
          }
        });

      return channel;
    };

    let channel: ReturnType<typeof supabase.channel> | undefined;
    
    setupRealtime().then((ch) => {
      channel = ch;
    });

    return () => {
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [addBookmark]);

  const handleDelete = async (id: string) => {
    setDeletingId(id);

    try {
      const supabase = createClient();
      const { error } = await supabase.from("bookmarks").delete().eq("id", id);

      if (error) throw error;

      toast.success("Bookmark deleted");
    } catch (error) {
      console.error("Error deleting bookmark:", error);
      toast.error("Failed to delete bookmark");
    } finally {
      setDeletingId(null);
    }
  };

  const getFaviconUrl = (url: string) => {
    try {
      const domain = new URL(url).hostname;
      return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
    } catch {
      return null;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Empty state
  if (bookmarks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4">
        <div className="w-24 h-24 bg-slate-800/50 rounded-full flex items-center justify-center mb-6">
          <svg
            className="w-12 h-12 text-slate-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
            />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-white mb-2">
          No bookmarks yet
        </h3>
        <p className="text-slate-400 text-center max-w-sm mb-6">
          Start saving your favorite links by clicking the &quot;Add Bookmark&quot; button
          above.
        </p>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 10V3L4 14h7v7l9-11h-7z"
            />
          </svg>
          <span>Your bookmarks sync in real-time across all devices</span>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {bookmarks.map((bookmark) => (
        <div
          key={bookmark.id}
          className="group bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 hover:bg-slate-800/80 hover:border-slate-600/50 transition-all duration-200"
        >
          <div className="flex items-start gap-4">
            {/* Favicon */}
            <div className="shrink-0 w-10 h-10 bg-slate-700/50 rounded-lg flex items-center justify-center overflow-hidden">
              {getFaviconUrl(bookmark.url) ? (
                <Image
                  src={getFaviconUrl(bookmark.url)!}
                  alt=""
                  width={24}
                  height={24}
                  className="w-6 h-6"
                  unoptimized
                />
              ) : (
                <svg
                  className="w-5 h-5 text-slate-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                  />
                </svg>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <h3 className="text-white font-medium truncate mb-1">
                {bookmark.title}
              </h3>
              <a
                href={bookmark.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-slate-400 hover:text-blue-400 truncate block transition-colors"
              >
                {bookmark.url}
              </a>
              <p className="text-xs text-slate-500 mt-2">
                Added {formatDate(bookmark.created_at)}
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <a
                href={bookmark.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-slate-400 hover:text-blue-400 hover:bg-slate-700 rounded-lg transition-all"
                title="Open link"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                  />
                </svg>
              </a>
              <button
                onClick={() => handleDelete(bookmark.id)}
                disabled={deletingId === bookmark.id}
                className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-700 rounded-lg transition-all disabled:opacity-50"
                title="Delete bookmark"
              >
                {deletingId === bookmark.id ? (
                  <svg
                    className="animate-spin h-4 w-4"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                ) : (
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
