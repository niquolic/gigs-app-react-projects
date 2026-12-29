import { notFound } from "next/navigation";

/** This feature is temporarily unavailable during the free launch. */
export default function DisabledFeaturePage(): never {
  notFound();
}
