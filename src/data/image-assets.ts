export type ImageAsset = {
  src: string;
  width: number;
  height: number;
  alt?: string;
};

export function imageAsset(
  src: string,
  width: number,
  height: number,
  alt?: string,
): ImageAsset {
  return { src, width, height, alt };
}
