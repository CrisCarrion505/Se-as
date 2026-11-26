import type { DetailedHTMLProps, HTMLAttributes, RefObject } from 'react';

export interface SphericalPosition {
  theta: number; // radianes
  phi: number; // radianes
  radius: number; // metros
}

export interface ModelViewerElement extends HTMLElement {
  src?: string;
  alt?: string;
  poster?: string;
  ar?: boolean;
  arModes?: string;
  cameraControls?: boolean;
  cameraOrbit?: string;
  cameraTarget?: string;
  fieldOfView?: string;
  loading?: 'auto' | 'lazy' | 'eager';
  reveal?: 'auto' | 'manual';
  autoplay?: boolean;
  animationName?: string;
  animationCrossfadeDuration?: number;
  timeScale?: number;
  readonly paused: boolean;
  readonly availableAnimations?: string[];
  readonly canActivateAR: boolean;
  play(options?: { repetitions?: number }): void;
  pause(): void;
  activateAR(): Promise<void>;
  getCameraOrbit(): SphericalPosition;
  getFieldOfView(): number;
  jumpCameraToGoal(): void;
}

export interface ModelViewerJSXProps
  extends DetailedHTMLProps<HTMLAttributes<ModelViewerElement>, ModelViewerElement> {
  ref?: RefObject<ModelViewerElement | null>;
  src?: string;
  alt?: string;
  poster?: string;
  loading?: 'auto' | 'lazy' | 'eager';
  reveal?: 'auto' | 'manual';
  ar?: boolean;
  'ar-modes'?: string;
  'ar-scale'?: 'auto' | 'fixed';
  'camera-controls'?: boolean;
  'touch-action'?: string;
  'camera-orbit'?: string;
  'camera-target'?: string;
  'field-of-view'?: string;
  'min-field-of-view'?: string;
  'max-field-of-view'?: string;
  'shadow-intensity'?: string;
  exposure?: string;
  'interaction-prompt'?: 'auto' | 'none';
  'disable-pan'?: boolean;
  autoplay?: boolean;
  'animation-name'?: string;
  'animation-crossfade-duration'?: number;
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': ModelViewerJSXProps;
    }
  }
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': ModelViewerJSXProps;
    }
  }
}
