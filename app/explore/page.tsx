import { redirect } from "next/navigation";

/** The first look starts with the foods. Older links used ?show=apparel. */
export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { show } = await searchParams;
  redirect(show === "apparel" ? "/explore/apparel" : "/explore/foods");
}
