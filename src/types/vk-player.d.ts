interface VkVideoPlayerInstance {
  play: () => void;
  pause: () => void;
  seek?: (time: number) => void;
  getState?: () => string;
  on?: (event: string, callback: (...args: unknown[]) => void) => void;
  off?: (event: string, callback: (...args: unknown[]) => void) => void;
}

interface VkGlobal {
  VideoPlayer?: (iframe: HTMLIFrameElement) => VkVideoPlayerInstance;
}

declare global {
  interface Window {
    VK?: VkGlobal;
  }
}

export {};
