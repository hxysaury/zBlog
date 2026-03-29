"use client";

import { HomePostList } from "@/components/home-post-list";
import { PostFilters } from "@/components/post-filters";
import type { CategoryCloudItem, PostListItem, TagCloudItem } from "@/lib/content/posts";

type HomePageClientProps = {
  posts: PostListItem[];
  tags: string[];
  categoryCloud: CategoryCloudItem[];
  tagCloud: TagCloudItem[];
};

export function HomePageClient({ posts, tags, categoryCloud, tagCloud }: HomePageClientProps) {
  return (
    <>
      <PostFilters tags={tags} categoryCloud={categoryCloud} tagCloud={tagCloud} />
      <div>
        <HomePostList posts={posts} />
      </div>
    </>
  );
}
