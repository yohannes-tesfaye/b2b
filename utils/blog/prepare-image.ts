/**
 * Browser-side image prep for blog uploads: decodes the file, scales the long
 * edge down to `maxDimension` and re-encodes as JPEG. Keeps the bytes that hit
 * the database small enough to serve from Postgres.
 */

export type PreparedImage = {
  blob: Blob;
  dataUrl: string;
  width: number;
  height: number;
};

const MAX_DIMENSION = 1600;
const QUALITY = 0.85;

export async function prepareImage(
  file: File,
  maxDimension = MAX_DIMENSION
): Promise<PreparedImage> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read that file."));
    reader.readAsDataURL(file);
  });

  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const element = new window.Image();
    element.onload = () => resolve(element);
    element.onerror = () => reject(new Error("That file is not a valid image."));
    element.src = dataUrl;
  });

  const longest = Math.max(image.width, image.height);
  const scale = longest > maxDimension ? maxDimension / longest : 1;
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Could not process that image.");
  }

  context.drawImage(image, 0, 0, width, height);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", QUALITY)
  );

  if (!blob) throw new Error("Could not process that image.");

  return {
    blob,
    dataUrl: canvas.toDataURL("image/jpeg", QUALITY),
    width,
    height,
  };
}
