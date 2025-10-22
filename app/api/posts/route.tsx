import { NextResponse } from "next/server";
import type { Meta } from "@/types";
import matter from "gray-matter";

type GitTreeObject = {
  path: string;
  mode: string;
  type: string;
  sha: string;
  url: string;
};

// Fetch a single MDX file from GitHub and extract frontmatter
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

  const { data } = matter(rawMDX); // <-- parse frontmatter

  if (!data.title || !data.date) return null;

  return {
    id: filePath.replace(/\.mdx$/, ""),
    title: data.title,
    date: data.date,
    tags: Array.isArray(data.tags) ? data.tags : [],
  };
}

export async function GET() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    return NextResponse.json({ error: "GITHUB_TOKEN not set" }, { status: 500 });
  }

  // Get list of MDX files in the repo
  const treeRes = await fetch(
    "https://api.github.com/repos/daliaibrahim58/test-blogposts/git/trees/main?recursive=1",
    {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!treeRes.ok) {
    return NextResponse.json(
      { error: "Failed to fetch repo tree" },
      { status: treeRes.status }
    );
  }

  const data = await treeRes.json();
  const mdxFiles: string[] = (data.tree as GitTreeObject[])
    .map((obj) => obj.path)
    .filter((path) => path.endsWith(".mdx"));

  // Fetch frontmatter for each MDX file
  const postsMeta = await Promise.all(mdxFiles.map(fetchPostMeta));
  const posts = postsMeta.filter(Boolean);

  return NextResponse.json(posts);
}
