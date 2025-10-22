import { compileMDX } from "next-mdx-remote/rsc";
import { BlogPost, Meta } from "@/types";
import rehypeHighlight from "rehype-highlight";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import CustomImage from "@/app/components/CustomImage";
import Video from "@/app/components/Video";

type FileTree = {
  tree: {
    path: string;
  }[];
};

export async function getPostByName(filePath: string) {
  const res = await fetch(
    `https://raw.githubusercontent.com/daliaibrahim58/test-blogposts/main/${filePath}`,
    {
      headers: {
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      },
    }
  );

  if (!res.ok) return undefined;

  const rawMDX = await res.text();
  if (rawMDX === "404: Not Found") return undefined;

  const { frontmatter, content } = await compileMDX<{
    title: string;
    date: string;
    tags: string[];
  }>({
    source: rawMDX,
    components: {
      Video,
      CustomImage,
    },
    options: {
      parseFrontmatter: true,
      mdxOptions: {
        rehypePlugins: [
          rehypeSlug,
          rehypeHighlight,
          [rehypeAutolinkHeadings, { behavior: "wrap" }],
        ],
      },
    },
  });

  const id = filePath.replace(/\.mdx$/, "");
  const blogPostObj: BlogPost = {
    meta: {
      id,
      title: frontmatter.title,
      date: frontmatter.date,
      tags: frontmatter.tags,
    },
    content,
  };
  return blogPostObj;
}

export async function getPostsMeta(): Promise<Meta[]> {
  try {
    const res = await fetch(
      "https://api.github.com/repos/daliaibrahim58/test-blogposts/git/trees/main?recursive=1",
      {
        headers: {
          Accept: "application/vnd.github+json",
          Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
        },
      }
    );

    if (!res.ok) {
      console.error("Failed to fetch repo tree:", res.status, await res.text());
      return [];
    }

    const repoFileTree = await res.json();
    const filesArray: string[] = repoFileTree.tree
      .map((obj: { path: string }) => obj.path)
      .filter((path: string) => path.endsWith(".mdx"));

    const posts: Meta[] = [];

    for (const file of filesArray) {
      const post = await getPostByName(file);
      if (post?.meta) posts.push(post.meta);
    }

    return posts.sort((a, b) => (a.date < b.date ? 1 : -1));
  } catch (err) {
    console.error("Error fetching posts:", err);
    return [];
  }
}
