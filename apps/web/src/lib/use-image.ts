"use client";

import { useCallback, useEffect } from "react";
import { useLoaded } from "./use-loaded";

/** Image drawn in the browser, with its address. `draw` must keep the same identity between renders: the image is drawn again when it changes. */
export function useImage(draw: () => Promise<Blob>) {
  const { data, error, reload } = useLoaded(useCallback(async () => {
    const image = await draw();
    return { image, url: URL.createObjectURL(image) };
  }, [draw]));
  useEffect(() => () => { if (data) URL.revokeObjectURL(data.url); }, [data]);
  return { image: data, error, reload };
}
