export interface ScrollTimelineState {
  progress: number;
  chapterIndex: number;
  explode: number;
  soundWaves: number;
  pointerX: number;
  pointerY: number;
}

export const scrollState: ScrollTimelineState = {
  progress: 0,
  chapterIndex: 0,
  explode: 0,
  soundWaves: 0,
  pointerX: 0,
  pointerY: 0,
};
