import { getPostsMeta } from "@/lib/posts";
import Link from "next/link";
import ListItem from "@/app/components/ListItem";

type Props = {
  params: Promise<{
    tag: string;
  }>;
};

export async function generateStaticParams() {
  const posts = await getPostsMeta();

  if (!posts) return [];

  const tags = new Set(posts.map((post) => post.tags).flat());

  return Array.from(tags).map((tag: string) => ({
    tag,
  }));
}

export async function generateMetadata({ params }: Props) {
  const awaitedParams = await params;
  const tag = awaitedParams.tag;

  return {
    title: `Posts about ${tag}`,
  };
}

export default async function TagPostList({ params }: Props) {
  const awaitedParams = await params;
  const tag = awaitedParams.tag;

  const posts = await getPostsMeta();

  if (!posts)
    return <p className="mt-10 text-center">Sorry, no posts available.</p>;

  const tagPosts = posts.filter((post) => post.tags.includes(tag));

  let content;

  if (!tagPosts.length) {
    content = (
      <div className="text-center">
        <p className="mt-10">Sorry, no posts for that keyword.</p>
        <Link href="/">Back to Home</Link>
      </div>
    );
  } else {
    content = (
      <>
        <h2 className="text-3xl mt-4 mb-0">Results for: #{tag}</h2>
        <section className="mt-6 mx-auto max-w-2xl">
          <ul className="w-full list-none p-0">
            {tagPosts.map((post) => (
              <ListItem key={post.id} post={post} />
            ))}
          </ul>
        </section>
      </>
    );
  }

  return content;
}
