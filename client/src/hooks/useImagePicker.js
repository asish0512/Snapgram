import { useEffect, useRef, useState } from 'react';

// Keep these in step with the server's limits (server/src/modules/media).
export const MAX_IMAGES = 10;
const MAX_FILE_MB = 10;
export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// Returns why a file can't be uploaded, or null if it's fine.
export function getFileError(file) {
  if (!ACCEPTED_TYPES.includes(file.type)) return 'Only JPEG, PNG and WebP images are supported';
  if (file.size > MAX_FILE_MB * 1024 * 1024) return `Each photo must be ${MAX_FILE_MB} MB or smaller`;
  return null;
}

// Holds the photos chosen for a new post, with a local preview URL for each.
export function useImagePicker() {
  const [images, setImages] = useState([]); // [{ id, file, url }]
  const [error, setError] = useState(null);

  // Preview URLs hold the file in memory until revoked, so free them when leaving the page.
  const latest = useRef(images);
  useEffect(() => {
    latest.current = images;
  }, [images]);
  useEffect(() => () => latest.current.forEach((image) => URL.revokeObjectURL(image.url)), []);

  function add(fileList) {
    const files = Array.from(fileList);
    const valid = files.filter((file) => !getFileError(file));
    const accepted = valid.slice(0, MAX_IMAGES - images.length);

    const fileError = files.map(getFileError).find(Boolean);
    const tooMany = accepted.length < valid.length ? `You can add up to ${MAX_IMAGES} photos` : null;
    setError(fileError ?? tooMany);

    const added = accepted.map((file) => {
      const url = URL.createObjectURL(file);
      return { id: url, file, url }; // each object URL is unique, so it doubles as the id
    });
    setImages([...images, ...added]);
  }

  function remove(id) {
    URL.revokeObjectURL(images.find((image) => image.id === id).url);
    setImages(images.filter((image) => image.id !== id));
    setError(null);
  }

  function clear() {
    images.forEach((image) => URL.revokeObjectURL(image.url));
    setImages([]);
    setError(null);
  }

  return { images, error, add, remove, clear };
}
