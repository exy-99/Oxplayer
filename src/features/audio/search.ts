/**
 * @format
 * Fuzzy search with Fuse.js and WatermelonDB integration.
 * Implements debounced search across title/artist/album virtual columns.
 */

import fuse from 'fuse.js';

/**
 * Fuse.js search options configuration.
 * Using type assertion since fuse.js types are complex.
 */
const fuseOptions: any = {
  threshold: 0.3,
  keys: ['title', 'artist', 'album'],
};

/**
 * Search result type with highlighted fields.
 */
type SearchResult = {
  song: {
    title: string;
    artist: string;
    album: string;
    filePath?: string;
  };
  highlights: string[];
};

/**
 * Perform fuzzy search on an array of song objects.
 * @param songs - Array of song objects from WatermelonDB
 * @param query - Search query string
 * @returns Filtered and sorted matching songs with highlight info
 */
export const searchSongs = (
  songs: Array<{title: string; artist: string; album: string}>,
  query: string,
): SearchResult[] => {
  if (!query.trim()) {
    return [];
  }

  try {
    const fuseIndex = new fuse(songs, fuseOptions);
    const results = fuseIndex.search(query);

    return results.map(result => {
      const highlights: string[] = [];

      // Extract matching segments for display
      const searchLower = query.toLowerCase();

      if (result.item.title.toLowerCase().includes(searchLower)) {
        highlights.push('title');
      }
      if (result.item.artist.toLowerCase().includes(searchLower)) {
        highlights.push('artist');
      }
      if (result.item.album.toLowerCase().includes(searchLower)) {
        highlights.push('album');
      }

      return {
        song: result.item,
        highlights: highlights.filter(
          (h, idx) => highlights.indexOf(h) === idx,
        ),
      } as SearchResult;
    });
  } catch (e) {
    console.error('Fuse.js search error:', e);
    return [];
  }
};

/**
 * Debounced search input handler.
 * Calls searchSongs with a 300ms debounce delay.
 * @param songs - Array of song objects
 * @param onResults - Callback for search results
 * @param onError - Callback for error state
 * @returns Debounced search function
 */
export const useDebouncedSearch = (
  songs: Array<{title: string; artist: string; album: string}>,
  onResults: (results: SearchResult[]) => void,
  onError: (error: string) => void,
) => {
  // Simple debounce implementation
  let timeoutId: NodeJS.Timeout;

  return (query: string) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      try {
        const results = searchSongs(songs, query);
        onResults(results);
      } catch (error) {
        onError(error instanceof Error ? error.message : 'Search error');
      }
    }, 300);
  };
};

/**
 * Format search highlights for FlatList rendering.
 * Wraps matched text in a highlight span.
 * @param text - Original text
 * @param query - Search query
 * @returns Formatted text with highlight markers
 */
export const formatSearchHighlight = (text: string, query: string): string => {
  if (!query) {
    return text;
  }

  const searchLower = query.toLowerCase();
  const result = text.replace(
    new RegExp(`(${searchLower})`, 'gi'),
    '<mark>$1</mark>',
  );

  return result;
};
