/**
 * @format
 * Playback player integration via react-native-track-player v4.1.2.
 * Plays, pauses, seeks, and displays track metadata.
 */

import TrackPlayer, {State, RepeatMode} from 'react-native-track-player';

/**
 * Initialize the track player queue with a list of songs.
 * Loads the first track and starts playback.
 */
export const initializePlayer = async (
  songs: Array<{
    filePath: string;
    title: string;
    artist: string;
    album: string;
    duration: number;
    artwork: string;
  }>,
) => {
  await TrackPlayer.add(
    songs.map(song => ({
      url: song.filePath,
      title: song.title,
      artist: song.artist,
      album: song.album,
      artwork: song.artwork,
    })),
  );

  await TrackPlayer.setRepeatMode(RepeatMode.Off);

  const state = await TrackPlayer.getPlaybackState();
  if (state.state !== State.Playing) {
    await TrackPlayer.play();
  }
};

/**
 * Play/pause the current track.
 */
export const togglePlayPause = async () => {
  const currentState = await TrackPlayer.getPlaybackState();
  if (currentState.state === State.Playing) {
    await TrackPlayer.pause();
  } else {
    await TrackPlayer.play();
  }
};

/**
 * Seek to a position in the current track (position in seconds).
 */
export const seek = async (position: number) => {
  await TrackPlayer.seekTo(position);
};

/**
 * Skip to the next track.
 */
export const next = async () => {
  await TrackPlayer.skipToNext();
};

/**
 * Go to the previous track.
 */
export const previous = async () => {
  await TrackPlayer.skipToPrevious();
};

/**
 * Update track metadata (title, artist, album, artwork) for the current track.
 */
export const updateMetadata = async (metadata: {
  title: string;
  artist: string;
  album: string;
  artwork: string;
}) => {
  const trackIndex = await TrackPlayer.getActiveTrackIndex();
  if (trackIndex !== undefined) {
    await TrackPlayer.updateMetadataForTrack(trackIndex, {
      title: metadata.title,
      artist: metadata.artist,
      album: metadata.album,
      artwork: metadata.artwork,
    });
  }
};
