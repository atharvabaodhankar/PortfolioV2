const STORED = '/storage/v1/object/public/';
const RESIZED = '/storage/v1/render/image/public/';

/**
 * Props for an <img> showing a project screenshot. Supabase resizes it (and serves WebP), so a
 * 3 MB upload arrives at roughly 100 KB. Falls back to the original file if resizing ever fails.
 */
export function projectImage(url, width) {
  if (!url?.includes(STORED)) return { src: url };
  return {
    src: `${url.replace(STORED, RESIZED)}?width=${width}&resize=contain&quality=75`,
    onError: (e) => {
      if (e.currentTarget.src !== url) e.currentTarget.src = url;
    },
  };
}
