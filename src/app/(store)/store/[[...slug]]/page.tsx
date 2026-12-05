import { redirect } from "next/navigation";

export default async function OptionalStoreCatchAllPage({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  if (!slug || slug.length === 0) {
    redirect("/categories");
  }
  redirect(`/categories/${slug.map(encodeURIComponent).join("/")}`);
}
