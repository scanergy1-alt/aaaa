import { create } from 'zustand';

/** One-shot camera commands issued by accessible HTML buttons. */
export type CameraCommand = 'zoomIn' | 'zoomOut' | 'rotateLeft' | 'rotateRight' | 'rotateUp' | 'rotateDown';

interface SceneCommands {
  command: CameraCommand | null;
  nonce: number;
  issue: (c: CameraCommand) => void;
}

export const useSceneCommands = create<SceneCommands>((set) => ({
  command: null,
  nonce: 0,
  issue: (command) => set((s) => ({ command, nonce: s.nonce + 1 })),
}));
