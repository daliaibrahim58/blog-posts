import ListItem from "./ListItem";
import matter from "gray-matter";

type Meta = {
  id: string;
  title: string;
  date: string;
  tags: string[];
};

type GitTreeObject = {
  path: string;
  mode: string;
  type: string;
  sha: string;
  url: string;
};

// Fetch frontmatter for a single MDX file
async function fetchPostMeta(filePath: string): Promise<Meta | null> {
  const res = await fetch(
    `https://raw.githubusercontent.com/daliaibrahim58/test-blogposts/main/${filePath}`,
    {
      headers: {
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      },
    }
  );

  if (!res.ok) return null;

  const rawMDX = await res.text();
  const { data } = matter(rawMDX);

  if (!data.title || !data.date) return null;

  return {
    id: filePath.replace(/\.mdx$/, ""),
    title: data.title,
    date: data.date,
    tags: Array.isArray(data.tags) ? data.tags : [],
  };
}

export default async function Posts() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    return <p className="mt-10 text-center">GITHUB_TOKEN not set</p>;
  }

  try {
    // Get list of MDX files from GitHub
    const treeRes = await fetch(
      "https://api.github.com/repos/daliaibrahim58/test-blogposts/git/trees/main?recursive=1",
      {
        headers: {
          Accept: "application/vnd.github+json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!treeRes.ok) throw new Error("Failed to fetch repo tree");

    const data = await treeRes.json();
    const mdxFiles: string[] = (data.tree as GitTreeObject[])
      .map((obj) => obj.path)
      .filter((path) => path.endsWith(".mdx"));

    // Fetch frontmatter for each MDX file
    const postsMeta = await Promise.all(mdxFiles.map(fetchPostMeta));
    const posts = postsMeta.filter(Boolean) as Meta[];

    if (!posts.length) {
      return <p className="mt-10 text-center">No posts available</p>;
    }

    return (
      <section className="mt-6 mx-auto max-w-2xl">
        <h2 className="text-4xl font-bold dark:text-white/90">Blog</h2>
        <ul className="w-full list-none p-0">
          {posts.map((post) => (
            <ListItem key={post.id} post={post} />
          ))}
        </ul>
      </section>
    );
  } catch (err) {
    console.error(err);
    return <p className="mt-10 text-center">Error fetching posts</p>;
  }
}
