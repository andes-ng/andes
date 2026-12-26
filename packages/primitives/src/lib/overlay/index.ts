export {
  andesOverlayPreset,
  andesOverlayZIndex,
  ANDES_OVERLAY_BACKDROP_CLASS,
  ANDES_OVERLAY_CLOSING_ATTRIBUTE,
  ANDES_OVERLAY_DEFAULT_CONFIG,
  ANDES_OVERLAY_EXIT_TIMEOUT_MS,
  ANDES_OVERLAY_PANE_CLASS,
  ANDES_OVERLAY_PLACED_SIDE_ATTRIBUTE,
  ANDES_OVERLAY_PRESETS,
  ANDES_OVERLAY_SCRIM,
  ANDES_OVERLAY_Z_INDEX_FALLBACKS,
} from './overlay-config';
export type {
  AndesOverlayAlign,
  AndesOverlayAnchoredPositioning,
  AndesOverlayAutoFocus,
  AndesOverlayCenteredPositioning,
  AndesOverlayCloseReason,
  AndesOverlayConfig,
  AndesOverlayContent,
  AndesOverlayEdge,
  AndesOverlayEdgePositioning,
  AndesOverlayLayer,
  AndesOverlayPositioning,
  AndesOverlayPreset,
  AndesOverlayRole,
  AndesOverlaySide,
  AndesOverlaySize,
} from './overlay-config';

export {
  andesConnectedPosition,
  andesConnectedPositions,
  andesImpliedSize,
  andesPlacedSide,
  createAndesPositionStrategy,
} from './overlay-positioning';

export { andesOverlayStackedZIndex } from './overlay-stacking';

export { AndesOverlayInertRegistry } from './overlay-inert';
export type { AndesOverlayInertHandle } from './overlay-inert';

export {
  AndesOverlayPrimitive,
  provideAndesOverlay,
} from './overlay-primitive';
export type { AndesOverlayOpenOptions } from './overlay-primitive';

export { andesSupportsAriaExpanded } from './aria-expanded-support';
export { AndesOverlayTriggerPrimitive } from './overlay-trigger-primitive';
export type { AndesOverlayAriaAttachment } from './overlay-trigger-primitive';

export { AndesOverlayContentPrimitive } from './overlay-content-primitive';
export { AndesOverlayClosePrimitive } from './overlay-close-primitive';
