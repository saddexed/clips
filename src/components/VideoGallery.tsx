"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Shield, Volume2, VolumeX } from "lucide-react";
import SearchBar, { type SearchItem } from "@/components/SearchBar";
import { SiteHeader } from "@/components/SiteHeader";
import { VideoThumbnail } from "@/components/VideoThumbnail";
import { SiteFooter } from "@/components/SiteFooter";
import { tagTint } from "@/lib/ui-classes";
import { cn, shortId } from "@/lib/utils";

type GalleryVideo = SearchItem & {
  date: string | Date;
  duration: number | null;
  mediaType?: string;
};

const displayTagName = (name: string) => name.replace(/_/g, " ").replace(/\s+/g, " ").trim();

const DENSITY_KEY = "clipsGridDensity";
const MUTE_KEY = "clipsPreviewMuted";

export default function VideoGallery({
  initialVideos,
  isAdmin = false,
}: {
  initialVideos: GalleryVideo[];
  isAdmin?: boolean;
}) {
  const [filteredVideos, setFilteredVideos] = useState<GalleryVideo[]>(initialVideos);
  const [tagToAddSignal, setTagToAddSignal] = useState<{ tag: string; seq: number } | null>(null);
  const [perRow, setPerRow] = useState<3 | 4>(3);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    setPerRow(localStorage.getItem(DENSITY_KEY) === "4" ? 4 : 3);
    setIsMuted(localStorage.getItem(MUTE_KEY) !== "false");
  }, []);

  const toggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      localStorage.setItem(MUTE_KEY, String(next));
      return next;
    });
  };

  const toggleDensity = () => {
    setPerRow((prev) => {
      const next = prev === 3 ? 4 : 3;
      localStorage.setItem(DENSITY_KEY, String(next));
      return next;
    });
  };

  const searchItems = useMemo<SearchItem[]>(
    () =>
      initialVideos.map((video) => ({
        id: video.id,
        title: video.title,
        filename: video.filename,
        tags: video.tags || [],
      })),
    [initialVideos]
  );

  const handleResultsChange = useCallback(
    (items: SearchItem[]) => {
      const ids = new Set(items.map((v) => v.id));
      setFilteredVideos(initialVideos.filter((v) => ids.has(v.id)));
    },
    [initialVideos]
  );

  const isFiltered = filteredVideos.length !== initialVideos.length;

  return (
    <>
      <SiteHeader
        actions={
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={toggleMute}
              title={isMuted ? "Unmute previews" : "Mute previews"}
              aria-label={isMuted ? "Unmute previews" : "Mute previews"}
              className="grid size-8 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:text-ink"
            >
              {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
            <button
              type="button"
              onClick={toggleDensity}
              title={`${perRow} per row - switch to ${perRow === 3 ? 4 : 3}`}
              aria-label={`${perRow} clips per row. Switch to ${perRow === 3 ? 4 : 3} per row`}
              className="hidden size-8 cursor-pointer items-center justify-center rounded-full font-mono text-xs text-muted transition-colors hover:text-ink lg:inline-flex"
            >
              {perRow}x
            </button>
          </div>
        }
        trailingActions={isAdmin ? (
          <Link
            href="/admin"
            title="Admin panel"
            aria-label="Admin panel"
            className="inline-flex h-8 items-center gap-1.5 rounded-full px-1 font-mono text-xs text-muted transition-colors hover:text-ink"
          >
            <Shield size={13} />
            Admin
          </Link>
        ) : null}
      >
        <SearchBar
          items={searchItems}
          onResultsChange={handleResultsChange}
          placeholder="Search titles or tags"
          tagToAddSignal={tagToAddSignal}
          compact
        />
      </SiteHeader>

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 pt-6 pb-16 sm:px-6 sm:pt-8">
        <p className="font-mono text-[0.6875rem] tracking-[0.08em] text-muted uppercase" aria-live="polite">
          {isFiltered
            ? `${filteredVideos.length} of ${initialVideos.length} clips`
            : `${initialVideos.length} ${initialVideos.length === 1 ? "clip" : "clips"}`}
        </p>

      {filteredVideos.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line px-6 py-16 text-center text-muted">
          No clips match. Remove a tag or change the search.
        </div>
      ) : (
        <ul
          className={cn(
            "grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3",
            perRow === 4 && "xl:grid-cols-4",
          )}
        >
          {filteredVideos.map((video) => (
            <li key={video.id}>
              <Link
                href={`/w/${shortId(video.id)}`}
                prefetch={false}
                className="group flex flex-col gap-3 rounded-2xl outline-offset-4"
              >
                <div className="overflow-hidden rounded-xl bg-surface-2 ring-1 ring-line-soft transition duration-300 ease-out group-hover:-translate-y-0.5 group-hover:shadow-[0_12px_32px_-12px_var(--glow)] group-hover:ring-line motion-reduce:group-hover:translate-y-0">
                  <VideoThumbnail
                    videoId={video.id}
                    duration={video.duration}
                    date={video.date}
                    mediaType={video.mediaType as any}
                    isMuted={isMuted}
                    onToggleMute={toggleMute}
                  />
                </div>
                <div className="flex flex-col gap-1.5 px-0.5">
                  <h3 className="truncate text-[0.975rem] font-semibold leading-snug text-ink">
                    {video.title || video.filename}
                  </h3>
                  {video.tags && video.tags.length > 0 ? (
                    <div className="flex flex-nowrap items-center gap-1.5 overflow-hidden">
                      {video.tags.slice(0, 3).map((tag) => {
                        const displayTag = displayTagName(tag.name);
                        return (
                          <button
                            key={`${video.id}-${tag.name}`}
                            type="button"
                            className={cn(
                              "min-w-0 cursor-pointer truncate rounded-full px-2 py-0.5 font-mono text-[0.6875rem] lowercase text-chip-ink transition-opacity hover:opacity-80",
                              tagTint(tag.name),
                            )}
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setTagToAddSignal((prev) => ({
                                tag: displayTag,
                                seq: (prev?.seq || 0) + 1,
                              }));
                            }}
                            title={`Filter by tag: ${displayTag}`}
                          >
                            #{displayTag}
                          </button>
                        );
                      })}
                      {video.tags.length > 3 ? (
                        <span className="shrink-0 font-mono text-[0.6875rem] text-muted/70">
                          +{video.tags.length - 3}
                        </span>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </Link>
            </li>
          ))}
          </ul>
        )}
      </main>

      <SiteFooter />
    </>
  );
}
