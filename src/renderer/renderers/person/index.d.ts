/**
 * Person/author card block renderer — supports multi-person with carousel
 * @param {string} classPrefix
 * @param {Record<string, import('@shelamkoff/rector-model/shared/localeTypes.js').LocaleValue>} locale
 * @returns {import('@shelamkoff/rector-model/renderer/runtimeTypes.js').BlockRendererDefinition<import('@shelamkoff/rector-model/shared/blockDataTypes.js').PersonBlock>}
 */
export function createPersonRenderer(classPrefix: string, locale: Record<string, import("@shelamkoff/rector-model/shared/localeTypes.js").LocaleValue>): import("@shelamkoff/rector-model/renderer/runtimeTypes.js").BlockRendererDefinition<import("@shelamkoff/rector-model/shared/blockDataTypes.js").PersonBlock>;
export type PersonCarousel = {
    instance: Carousel;
    slidesPerView: number;
    destroy: () => void;
};
export type PersonResources = {
    stopObserving: (() => void) | null;
    carousel: PersonCarousel | null;
};
import { Carousel } from '@shelamkoff/carousel';
