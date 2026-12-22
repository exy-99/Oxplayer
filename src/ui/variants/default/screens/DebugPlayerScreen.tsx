/** @format */

/**
 * Temporary themed debug player screen (Phase 2).
 *
 * Renders the approved 02-UI-SPEC contract using only existing theme tokens
 * and primitives: auto-loads the bundled sample once playback setup is ready,
 * exposes play/pause, ±10s seek, elapsed/total time, MP3/AAC format switching,
 * and an inline recoverable error card. Replaced by the real Now Playing screen
 * in Phase 9.
 */

import React, {useEffect, useRef} from 'react';
import {SafeAreaView, ScrollView, StatusBar, View} from 'react-native';

import {useTheme} from '../../../../core/theme/ThemeContext';
import {ThemedButton} from '../../../../core/theme/primitives/ThemedButton';
import {ThemedCard} from '../../../../core/theme/primitives/ThemedCard';
import {ThemedIcon} from '../../../../core/theme/primitives/ThemedIcon';
import {ThemedText} from '../../../../core/theme/primitives/ThemedText';
import {
  SAMPLE_TRACKS,
  errorMessageKeys,
  formatAccessibilityLabelKeys,
  formatLabelKeys,
  formatTime,
  getMessage,
  usePlayer,
} from '../../../../features/audio';
import type {SampleFormat} from '../../../../features/audio';

const FORMATS: SampleFormat[] = ['mp3', 'aac'];

const FORMAT_TEST_IDS: Record<SampleFormat, string> = {
  mp3: 'debug-player-format-mp3',
  aac: 'debug-player-format-aac',
};

export const DebugPlayerScreen = (): React.ReactElement => {
  const {theme, tokens} = useTheme();
  const {
    setupState,
    status,
    currentFormat,
    currentTrack,
    position,
    duration,
    error,
    isPlaying,
    isBlockingError,
    togglePlayPause,
    seekBy,
    retrySeek,
    retrySetup,
    reloadSample,
    selectFormat,
  } = usePlayer();

  const autoLoadedRef = useRef(false);

  useEffect(() => {
    if (setupState !== 'ready') {
      autoLoadedRef.current = false;
      return;
    }
    if (autoLoadedRef.current) {
      return;
    }
    autoLoadedRef.current = true;
    void selectFormat(currentFormat);
  }, [setupState, currentFormat, selectFormat]);

  const isLoading =
    setupState === 'idle' ||
    setupState === 'initializing' ||
    status === 'loading';
  const transportDisabled =
    setupState !== 'ready' ||
    status === 'idle' ||
    status === 'loading' ||
    status === 'error' ||
    isBlockingError;
  const formatDisabled =
    setupState !== 'ready' || status === 'idle' || status === 'loading';
  const seekDisabled = transportDisabled || duration <= 0;
  const displayTitle = isLoading
    ? getMessage('audio.debug.loading.title')
    : currentTrack?.title ?? SAMPLE_TRACKS[currentFormat].title;
  const playLabel = isPlaying
    ? getMessage('audio.debug.pause')
    : getMessage('audio.debug.play');

  const elapsedText = formatTime(position);
  const totalText = formatTime(duration);
  const timeReadout = getMessage('audio.debug.timeReadout', {
    elapsed: elapsedText,
    total: totalText,
  });
  const timeReadoutLabel = getMessage('audio.debug.timeReadoutLabel', {
    elapsed: elapsedText,
    total: totalText,
  });

  return (
    <SafeAreaView style={{flex: 1, backgroundColor: tokens.background}}>
      <StatusBar
        backgroundColor={tokens.background}
        barStyle={theme === 'light' ? 'dark-content' : 'light-content'}
      />
      <ScrollView
        testID="debug-player-screen"
        style={{backgroundColor: tokens.background}}
        contentContainerStyle={{
          paddingHorizontal: tokens.spacing.lg,
          paddingVertical: tokens.spacing.xl,
        }}>
        <ThemedText variant="caption">
          {getMessage('audio.debug.screenTitle')}
        </ThemedText>
        <ThemedText
          variant="headline"
          numberOfLines={1}
          ellipsizeMode="tail"
          style={{marginTop: tokens.spacing.sm}}>
          {displayTitle}
        </ThemedText>
        {isLoading ? (
          <ThemedText variant="caption" style={{marginTop: tokens.spacing.xs}}>
            {getMessage('audio.debug.loading.body')}
          </ThemedText>
        ) : null}

        <ThemedCard variant="elevated" style={{marginTop: tokens.spacing.lg}}>
          <View style={{marginBottom: tokens.spacing.md}}>
            <ThemedText
              variant="caption"
              style={{marginBottom: tokens.spacing.xs}}>
              {getMessage('audio.debug.formatLabel')}
            </ThemedText>
            <View style={{flexDirection: 'row', gap: tokens.spacing.sm}}>
              {FORMATS.map(format => {
                const selected = currentFormat === format;
                const label = getMessage(formatLabelKeys[format]);
                return (
                  <ThemedButton
                    key={format}
                    variant={selected ? 'text' : 'secondary'}
                    style={{flex: 1}}
                    disabled={formatDisabled}
                    accessibilityLabel={getMessage(
                      formatAccessibilityLabelKeys[format],
                    )}
                    accessibilityState={{
                      selected,
                      disabled: formatDisabled,
                    }}
                    onPress={() => {
                      void selectFormat(format);
                    }}
                    testID={FORMAT_TEST_IDS[format]}>
                    {selected ? (
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: tokens.spacing.xs,
                        }}>
                        <ThemedIcon
                          name="✓"
                          colorToken="primary"
                          variant="small"
                          accessible={false}
                          importantForAccessibility="no"
                        />
                        <ThemedText
                          variant="body"
                          style={{color: tokens.primary}}>
                          {label}
                        </ThemedText>
                      </View>
                    ) : (
                      label
                    )}
                  </ThemedButton>
                );
              })}
            </View>
          </View>

          <ThemedText
            variant="display6"
            testID="debug-player-time"
            accessibilityLabel={timeReadoutLabel}
            style={{
              marginBottom: tokens.spacing.md,
              color: tokens.onSurface,
              textAlign: 'center',
              fontVariant: ['tabular-nums'],
            }}>
            {timeReadout}
          </ThemedText>

          <ThemedButton
            variant="primary"
            disabled={transportDisabled}
            onPress={() => {
              void togglePlayPause();
            }}
            accessibilityLabel={playLabel}
            style={{
              alignSelf: 'stretch',
              marginBottom: tokens.spacing.md,
            }}
            testID="debug-player-play-pause">
            {playLabel}
          </ThemedButton>

          <View style={{flexDirection: 'row', gap: tokens.spacing.md}}>
            <ThemedButton
              variant="secondary"
              style={{flex: 1}}
              disabled={seekDisabled}
              accessibilityLabel={getMessage('audio.debug.seekBackLabel')}
              accessibilityState={{disabled: seekDisabled}}
              onPress={() => {
                void seekBy(-10);
              }}
              testID="debug-player-seek-back">
              {getMessage('audio.debug.seekBack')}
            </ThemedButton>
            <ThemedButton
              variant="secondary"
              style={{flex: 1}}
              disabled={seekDisabled}
              accessibilityLabel={getMessage('audio.debug.seekForwardLabel')}
              accessibilityState={{disabled: seekDisabled}}
              onPress={() => {
                void seekBy(10);
              }}
              testID="debug-player-seek-forward">
              {getMessage('audio.debug.seekForward')}
            </ThemedButton>
          </View>
        </ThemedCard>

        {error !== null
          ? (() => {
              const meta = errorMessageKeys[error.code];
              const errorTitle = getMessage(meta.title);
              const errorBody = getMessage(meta.body, {
                format: getMessage(
                  formatLabelKeys[error.format ?? currentFormat],
                ),
              });
              const errorAction = getMessage(meta.action);
              const isSeekError = error.code === 'seek_failed';
              const handleRecovery = () => {
                switch (error.code) {
                  case 'setup_failed':
                    void retrySetup();
                    break;
                  case 'seek_failed':
                    void retrySeek();
                    break;
                  default:
                    void reloadSample();
                    break;
                }
              };

              return (
                <ThemedCard
                  variant="outlined"
                  style={{
                    borderColor: tokens.error,
                    marginTop: tokens.spacing.lg,
                  }}
                  testID="debug-player-error">
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: tokens.spacing.sm,
                    }}>
                    <ThemedIcon
                      name="!"
                      colorToken="error"
                      variant="medium"
                      accessible={false}
                      importantForAccessibility="no"
                    />
                    <ThemedText
                      variant="headline"
                      accessibilityLiveRegion="polite"
                      style={{color: tokens.error, flexShrink: 1}}>
                      {errorTitle}
                    </ThemedText>
                  </View>
                  <ThemedText
                    variant="body"
                    style={{marginTop: tokens.spacing.sm}}>
                    {errorBody}
                  </ThemedText>
                  <ThemedButton
                    variant={isSeekError ? 'secondary' : 'primary'}
                    style={{
                      alignSelf: 'stretch',
                      marginTop: tokens.spacing.md,
                    }}
                    accessibilityLabel={errorAction}
                    onPress={handleRecovery}
                    testID="debug-player-recovery">
                    {errorAction}
                  </ThemedButton>
                </ThemedCard>
              );
            })()
          : null}
      </ScrollView>
    </SafeAreaView>
  );
};

export default DebugPlayerScreen;
