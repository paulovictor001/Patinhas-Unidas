import { createClient } from "@sanity/client";
import imageUrlBuilder from "@sanity/image-url";
import type { Animal } from "../data/content";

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

export function urlFor(source: NonNullable<Animal["foto"]>): string {
  return builder.image(source).width(800).auto("format").url();
}
