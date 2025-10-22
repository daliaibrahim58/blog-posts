import getFormattedDate from "@/lib/getFormattedDate";
import { getPostByName } from "@/lib/posts";
import { notFound } from "next/navigation";
import Link from "next/link";
import "highlight.js/styles/github-dark.css";

type Props = {
  params: Promise<{ postId: string }>;
};

export const revalidate = 86400;

export default async function Post(params: Props) {
  const awaitedParams = await params.params;
  const { postId } = awaitedParams;

  const post = await getPostByName(`${postId}.mdx`);

  if (!post) {
    notFound(); // make sure to call this, do not return anything else
  }

  const { meta, content } = post;
  const pubDate = getFormattedDate(meta.date);

  return (
    <>
      <h2 className="text-3xl mt-4 mb-0">{meta.title}</h2>
      <p className="mt-0 text-sm">{pubDate}</p>
      <article>{content}</article>
      <section>
        <h3>Related:</h3>
        <div className="flex flex-row gap-4">
          {meta.tags.map((tag, i) => (
            <Link key={i} href={`/tags/${tag}`}>
              {tag}
            </Link>
          ))}
        </div>
      </section>
      <p className="mb-10">
        <Link href="/">← Back to home</Link>
      </p>
    </>
  );
}
