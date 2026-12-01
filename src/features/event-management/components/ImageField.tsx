"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ui } from "@/shared/ui/classes";

type Props = {
  /** The event's current cover, when editing. */
  currentImageUrl?: string | null;
  error?: string;
};

/**
 * Optional cover image: shows the current one (or the newly picked file), with a way to remove
 * it. The real checks (type from the file's bytes, 2 MB max) happen on the server.
 */
export function ImageField({ currentImageUrl, error }: Props) {
  const [preview, setPreview] = useState<string | null>(null);
  const [remove, setRemove] = useState(false);

  // Free the temporary preview URL when it changes or the form goes away.
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const shown = preview ?? (remove ? null : currentImageUrl ?? null);

  return (
    <div>
      <label htmlFor="image" className={ui.label}>
        Cover image
      </label>
      <p id="image-hint" className={ui.hint}>
        Optional. JPG, PNG or WebP, up to 2 MB. A wide photo (about 16:9) looks best.
      </p>

      {shown && (
        <div className="relative mb-3 aspect-[16/9] w-full max-w-md overflow-hidden rounded-xl border border-ink/10 bg-canvas">
          {preview ? (
            // A local preview of the picked file (a blob: URL), so a plain img is the right tool.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Preview of the new cover image" className="h-full w-full object-cover" />
          ) : (
            <Image src={shown} alt="Current cover image" fill sizes="448px" className="object-cover" />
          )}
        </div>
      )}

      <input
        id="image"
        name="image"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        aria-describedby={`image-hint${error ? " image-error" : ""}`}
        aria-invalid={error ? true : undefined}
        onChange={(e) => {
          const file = e.target.files?.[0];
          setPreview(file ? URL.createObjectURL(file) : null);
          if (file) setRemove(false);
        }}
        className="block w-full text-sm text-ink/70 file:mr-3 file:rounded-lg file:border file:border-ink/20 file:bg-white file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-ink hover:file:border-ink/50"
      />

      {currentImageUrl && !preview && (
        <label className="mt-2 flex items-center gap-2 text-sm text-ink/80">
          <input
            type="checkbox"
            name="removeImage"
            value="1"
            checked={remove}
            onChange={(e) => setRemove(e.target.checked)}
            className="size-4 accent-red-700"
          />
          Remove the current image
        </label>
      )}

      {error && (
        <p id="image-error" className="mt-1 flex items-start gap-1 text-sm font-medium text-red-700">
          <span aria-hidden="true">⚠</span>
          {error}
        </p>
      )}
    </div>
  );
}
