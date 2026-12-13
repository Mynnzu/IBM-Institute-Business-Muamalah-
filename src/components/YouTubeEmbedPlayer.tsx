import { useEffect, useState } from 'react';
import { ExternalLink, ListVideo, Play } from 'lucide-react';
import type { KnowledgeItem } from '../data/instituteData';
import {
  buildYouTubeEmbedUrl,
  buildYouTubePlaylistEmbedUrl,
  buildYouTubeThumbnailUrl,
  extractYouTubeVideoId,
} from '../lib/mediaLinks';
import { SocialIcon } from './SocialIcon';

interface YouTubeEmbedPlayerProps {
  videos: KnowledgeItem[];
  channelUrl: string;
  playlistId?: string;
  onOpenBriefing: (item: KnowledgeItem) => void;
  onConfigureVideo?: () => void;
}

export function YouTubeEmbedPlayer({
  videos,
  channelUrl,
  playlistId,
  onOpenBriefing,
  onConfigureVideo,
}: YouTubeEmbedPlayerProps) {
  const playlistEmbedUrl = buildYouTubePlaylistEmbedUrl(playlistId);
  const [selectedVideoId, setSelectedVideoId] = useState<string>(videos[0]?.id ?? 'playlist');
  const [showPlaylistMode, setShowPlaylistMode] = useState<boolean>(
    Boolean(playlistEmbedUrl && !extractYouTubeVideoId(videos[0]?.youtubeUrl))
  );
  const [isPlayingEmbed, setIsPlayingEmbed] = useState<boolean>(false);

  const activeVideo = videos.find((v) => v.id === selectedVideoId) ?? videos[0] ?? null;

  useEffect(() => {
    setIsPlayingEmbed(false);
  }, [selectedVideoId, showPlaylistMode]);

  const activeYouTubeId = extractYouTubeVideoId(activeVideo?.youtubeUrl);
  const activeVideoEmbedUrl = buildYouTubeEmbedUrl(activeVideo?.youtubeUrl);
  const activeEmbedUrl = showPlaylistMode && playlistEmbedUrl ? playlistEmbedUrl : activeVideoEmbedUrl;
  const activeTitle =
    showPlaylistMode && playlistEmbedUrl
      ? 'InQ Seminar & Webinar YouTube Playlist'
      : activeVideo?.title ?? 'InQ Seminar Series';

  return (
    <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Main Embedded Video / Playlist Theater Stage */}
      <div className="lg:col-span-7 bg-[#182230] border border-white/15 rounded-[4px] overflow-hidden flex flex-col">
        {activeEmbedUrl ? (
          <div className="relative aspect-video w-full bg-[#0B2545]">
            {isPlayingEmbed ? (
              <iframe
                src={`${activeEmbedUrl}&autoplay=1`}
                title={activeTitle}
                className="absolute inset-0 h-full w-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                loading="lazy"
              />
            ) : (
              <button
                type="button"
                onClick={() => setIsPlayingEmbed(true)}
                aria-label={`Play embedded video: ${activeTitle}`}
                className="group absolute inset-0 w-full h-full flex flex-col items-center justify-center text-center p-6 bg-[#0B2545] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DEC084]"
              >
                {activeYouTubeId && !showPlaylistMode && (
                  <img
                    src={buildYouTubeThumbnailUrl(activeYouTubeId)}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover opacity-45 group-hover:opacity-55 transition-opacity"
                  />
                )}
                <div className="relative z-10 flex flex-col items-center max-w-md">
                  <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-[#8A6D1D] group-hover:bg-[#725916] text-white shadow-lg transition-transform group-hover:scale-105">
                    <Play className="h-7 w-7 fill-current ml-0.5" aria-hidden="true" />
                  </span>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#DEC084]">
                    {showPlaylistMode ? 'Embedded YouTube Playlist' : 'Click to Play Embedded Briefing'}
                  </p>
                  <p className="mt-1.5 font-serif text-lg sm:text-xl font-semibold text-white leading-snug">
                    {activeTitle}
                  </p>
                </div>
              </button>
            )}
          </div>
        ) : (
          <div className="w-full min-h-[280px] sm:min-h-[340px] flex-1 flex flex-col items-center justify-center text-center px-6 py-8 sm:p-8 bg-gradient-to-b from-[#0B2545] to-[#182230]">
            <span className="inline-flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-[4px] border border-[#DEC084]/45 bg-[#242F41] text-[#DEC084]">
              <SocialIcon platform="youtube" className="h-6 w-6 sm:h-7 sm:w-7" />
            </span>
            <p className="mt-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#DEC084]">
              InQ Seminar Video Gallery
            </p>
            <h3 className="mt-2 font-serif text-lg sm:text-2xl font-semibold text-white max-w-lg leading-snug">
              {activeTitle}
            </h3>
            <p className="mt-2.5 text-sm text-white/80 max-w-md leading-relaxed">
              {activeVideo?.summary}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <a
                href={activeVideo?.youtubeUrl || channelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#8A6D1D] hover:bg-[#725916] text-white text-sm font-semibold px-4 py-2.5 min-h-[44px] rounded-[4px] transition-colors"
              >
                <SocialIcon platform="youtube" className="h-4 w-4" />
                <span>Watch on YouTube</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              {onConfigureVideo && (
                <button
                  type="button"
                  onClick={onConfigureVideo}
                  className="inline-flex items-center gap-1.5 border border-white/25 hover:border-[#DEC084] text-white text-xs font-semibold px-3.5 py-2.5 min-h-[44px] rounded-[4px] transition-colors"
                >
                  <span>Attach YouTube Video / Playlist URL</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Stage Caption Bar */}
        <div className="p-5 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#DEC084]">
              {showPlaylistMode
                ? 'Official Channel Playlist'
                : `${activeVideo?.date ?? ''} · ${activeVideo?.readTimeOrDuration ?? ''}`}
            </p>
            <p className="mt-1 font-serif text-base font-semibold text-white">{activeTitle}</p>
          </div>
          {activeVideo && !showPlaylistMode && (
            <button
              type="button"
              onClick={() => onOpenBriefing(activeVideo)}
              className="text-xs font-semibold text-[#DEC084] hover:text-white underline underline-offset-4 whitespace-nowrap self-start sm:self-center"
            >
              Read briefing notes
            </button>
          )}
        </div>
      </div>

      {/* Right Sidebar: Seminar Video Queue & Playlist Switcher */}
      <div className="lg:col-span-5 bg-[#182230] border border-white/15 rounded-[4px] p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/15">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#DEC084]">
              Recorded Briefings ({videos.length})
            </p>
            {playlistEmbedUrl && (
              <button
                type="button"
                onClick={() => setShowPlaylistMode((v) => !v)}
                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-[4px] border transition-colors ${
                  showPlaylistMode
                    ? 'bg-[#8A6D1D] text-white border-[#8A6D1D]'
                    : 'border-white/25 text-white hover:border-[#DEC084]'
                }`}
              >
                <ListVideo className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{showPlaylistMode ? 'Viewing Playlist' : 'Full Playlist'}</span>
              </button>
            )}
          </div>

          <div className="mt-3 divide-y divide-white/10">
            {videos.map((vid, idx) => {
              const isSelected = !showPlaylistMode && activeVideo?.id === vid.id;
              const hasDirectEmbed = Boolean(extractYouTubeVideoId(vid.youtubeUrl));
              return (
                <button
                  key={vid.id}
                  type="button"
                  onClick={() => {
                    setShowPlaylistMode(false);
                    setSelectedVideoId(vid.id);
                  }}
                  aria-pressed={isSelected}
                  className={`w-full text-left py-3.5 px-3 -mx-3 rounded-[4px] transition-colors flex items-start gap-3 ${
                    isSelected
                      ? 'bg-[#0B2545] text-white'
                      : 'text-white/85 hover:bg-white/5'
                  }`}
                >
                  <span className="text-xs font-semibold tabular-nums text-[#DEC084] mt-0.5 shrink-0">
                    0{idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-serif text-[15.5px] font-semibold leading-snug text-white">
                      {vid.title}
                    </p>
                    <p className="mt-1 text-xs text-white/70">
                      {vid.readTimeOrDuration}
                      {hasDirectEmbed ? ' · Embedded player ready' : ' · YouTube channel'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-white/15 flex items-center justify-between gap-3">
          <span className="text-xs text-white/70">
            Privacy-enhanced YouTube player
          </span>
          <a
            href={channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DEC084] hover:text-white underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            <span>All videos</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
