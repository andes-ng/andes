import type { AndesStyleMap } from '../semantic-style';

/** The parts of a tag that `classNames` and `styles` can reach. */
export type AndesTagSemanticPart = 'root' | 'icon' | 'content';

export type AndesTagClassNames = Partial<Record<AndesTagSemanticPart, string>>;
export type AndesTagStyles = Partial<
  Record<AndesTagSemanticPart, AndesStyleMap>
>;

/** What a `classNames` / `styles` function can look at to decide its result. */
export interface AndesTagSemanticProps {
  readonly color: string;
  readonly variant: 'outlined' | 'filled' | 'solid';
  readonly bordered: boolean;
  readonly disabled: boolean;
  readonly closable: boolean;
  readonly checkable: boolean;
  readonly checked: boolean;
}

export interface AndesTagSemanticInfo {
  readonly props: AndesTagSemanticProps;
}

/** An object, or a function of the tag's props (returning nothing leaves the tag as it is). */
export type AndesTagSemantic<T> =
  T | ((info: AndesTagSemanticInfo) => T | null | undefined);

/** The parts of a checkable tag group. `item` is each option's tag. */
export type AndesCheckableTagGroupSemanticPart = 'root' | 'item';

export type AndesCheckableTagGroupClassNames = Partial<
  Record<AndesCheckableTagGroupSemanticPart, string>
>;
export type AndesCheckableTagGroupStyles = Partial<
  Record<AndesCheckableTagGroupSemanticPart, AndesStyleMap>
>;

export interface AndesCheckableTagGroupSemanticInfo {
  readonly props: {
    readonly multiple: boolean;
    readonly disabled: boolean;
  };
}

export type AndesCheckableTagGroupSemantic<T> =
  T | ((info: AndesCheckableTagGroupSemanticInfo) => T | null | undefined);
