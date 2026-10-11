import { createClient } from "@sanity/client";
import imageUrlBuilder from "@sanity/image-url";

interface SanityImage {
  asset: {_ref: string; _type: string};
  alt?: string;
}

const projectId =
  import.meta.env.VITE_SANITY_PROJECT_ID ?? "jtzi0old";
const dataset = import.meta.env.VITE_SANITY_DATASET ?? "patinhas-unidas";

export const sanityClient = createClient({
  projectId,
  dataset,
  apiVersion: "2026-02-01",
  useCdn: true,
});

const builder = imageUrlBuilder(sanityClient);

export function urlFor(source: SanityImage): string {
  return builder.image(source).width(800).auto("format").url();
}
