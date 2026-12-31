import { isPlatformBrowser } from '@angular/common';
import {
  DOCUMENT,
  inject,
  Injectable,
  PLATFORM_ID,
  signal,
} from '@angular/core';

import {
  andesWatermarkTile,
  type AndesWatermarkEnvironment,
  type AndesWatermarkOptions,
  type AndesWatermarkTile,
} from './watermark-canvas';
import type { AndesWatermarkPaint } from './watermark-overlay';

interface Published {
  owner: object;
  paint: AndesWatermarkPaint;
}

/**
 * Renders watermark tiles on demand, and shares the watermark of an enclosing
 * `andes-watermark` with content that renders outside it (dialogs, drawers, menus).
 */
@Injectable({ providedIn: 'root' })
export class AndesWatermarkService {
  private readonly document = inject(DOCUMENT);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly published = signal<readonly Published[]>([]);

  /** The watermark inheriting content should currently show, or `null`. */
  readonly active = () => this.published().at(-1)?.paint ?? null;

  /** Resolves to `null` on the server, where there is no canvas. */
  tile(
    options: AndesWatermarkOptions,
    environment?: Partial<AndesWatermarkEnvironment>,
  ): Promise<AndesWatermarkTile | null> {
    return this.browser
      ? andesWatermarkTile(options, {
          document: this.document,
          ...environment,
        })
      : Promise.resolve(null);
  }

  async dataUrl(
    options: AndesWatermarkOptions,
    environment?: Partial<AndesWatermarkEnvironment>,
  ): Promise<string | null> {
    return (await this.tile(options, environment))?.url ?? null;
  }

  /** Makes `paint` available to `andesWatermarkInherit` content. The latest publisher wins. */
  publish(owner: object, paint: AndesWatermarkPaint): void {
    this.published.update((list) => [
      ...list.filter((p) => p.owner !== owner),
      { owner, paint },
    ]);
  }

  revoke(owner: object): void {
    this.published.update((list) => list.filter((p) => p.owner !== owner));
  }
}
