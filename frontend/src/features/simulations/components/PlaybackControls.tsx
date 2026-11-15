import React from 'react';
import { Play, Pause, SkipBack, SkipForward, RotateCcw } from 'lucide-react';
import { PlaybackSpeed } from '../engine/controllers/PlaybackController';
import { Button } from '@/components/ui';

export interface PlaybackControlsProps {
  isPlaying: boolean;
  canStepForward: boolean;
  canStepBackward: boolean;
  speed: PlaybackSpeed;
  onTogglePlay: () => void;
  onStepForward: () => void;
  onStepBackward: () => void;
  onReset: () => void;
  onSpeedChange: (speed: PlaybackSpeed) => void;
  className?: string;
}

export const PlaybackControls: React.FC<PlaybackControlsProps> = ({
  isPlaying,
  canStepForward,
  canStepBackward,
  speed,
  onTogglePlay,
  onStepForward,
  onStepBackward,
  onReset,
  onSpeedChange,
  className = '',
}) => {
  const speeds: PlaybackSpeed[] = [0.5, 1, 1.5, 2];

  return (
    <div
      className={`bg-white rounded-2xl border border-border-default p-4 shadow-xs flex flex-wrap items-center justify-between gap-4 ${className}`}
    >
      {/* Playback Buttons */}
      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={onStepBackward}
          disabled={!canStepBackward || isPlaying}
          title="Step Backward (Previous State)"
          aria-label="Step Backward"
        >
          <SkipBack className="w-4 h-4" />
        </Button>

        <Button
          variant={isPlaying ? 'secondary' : 'primary'}
          size="sm"
          onClick={onTogglePlay}
          title={isPlaying ? 'Pause Simulation' : 'Run Simulation'}
          leftIcon={
            isPlaying ? (
              <Pause className="w-4 h-4 fill-current text-brand-primary" />
            ) : (
              <Play className="w-4 h-4 fill-current text-white" />
            )
          }
          className="min-w-[90px]"
        >
          {isPlaying ? 'Pause' : 'Play'}
        </Button>

        <Button
          variant="secondary"
          size="sm"
          onClick={onStepForward}
          disabled={!canStepForward || isPlaying}
          title="Step Forward (Next State)"
          aria-label="Step Forward"
        >
          <SkipForward className="w-4 h-4" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={onReset}
          title="Reset to Initial Input State"
          aria-label="Reset Simulation"
        >
          <RotateCcw className="w-4 h-4" />
        </Button>
      </div>

      {/* Speed Selector Pills */}
      <div className="flex items-center gap-1.5 text-xs">
        <span className="font-semibold text-text-secondary mr-1">Speed:</span>
        <div className="inline-flex rounded-xl bg-bg-secondary p-1 border border-border-default">
          {speeds.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onSpeedChange(s)}
              className={`px-2.5 py-1 rounded-lg font-mono font-bold transition-all text-xs ${
                speed === s
                  ? 'bg-brand-primary text-white shadow-xs'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

