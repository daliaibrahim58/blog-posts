import ListItem from "./ListItem";
import { getPostsMeta } from "@/lib/posts"; // your helper function
import { Meta } from "@/types";

export default async function Posts() {
  try {
    const posts: Meta[] = (await getPostsMeta()) || [];

    if (!posts.length) {
      return <p className="mt-10 text-center">No posts available</p>;
    }

    return (
      <section className="mt-6 mx-auto max-w-2xl">
        <h2 className="text-4xl font-bold dark:text-white/90">Blog</h2>
        <ul className="w-full list-none p-0">
          {posts.map((post: Meta) => (
            <ListItem key={post.id} post={post} />
          ))}
        </ul>
      </section>
    );
  } catch (err) {
    console.error("Error fetching posts:", err);
    return <p className="mt-10 text-center">Error fetching posts</p>;
  }
}
