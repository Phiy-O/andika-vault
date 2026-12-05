export type BlogSort = "newest" | "oldest";

type DatePost = {
  publishedAt: Date | string;
};

export function sortBlogPosts<T extends DatePost>(
  posts: readonly T[],
  sort: BlogSort,
): T[] {
  return posts
    .map((post, index) => ({ post, index }))
    .sort((a, b) => {
      const dateDifference =
        new Date(a.post.publishedAt).getTime() -
        new Date(b.post.publishedAt).getTime();
      if (dateDifference !== 0) {
        return sort === "newest" ? -dateDifference : dateDifference;
      }
      return a.index - b.index;
    })
    .map(({ post }) => post);
}
