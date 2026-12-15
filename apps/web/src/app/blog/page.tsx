import type { Metadata } from "next";
import { BlogClient } from "@/components/sections/BlogClient";
import { getBlogPosts } from "@/lib/api";

export const metadata: Metadata = {
  title: "Blog & Technical Notes",
  description: "Articles on Python, FastAPI, Frappe, ERPNext, AI engineering, and MCP.",
};

export default async function BlogPage() {
  const posts = await getBlogPosts();
  return <BlogClient posts={posts} />;
}
