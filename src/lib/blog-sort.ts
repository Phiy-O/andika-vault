export type BlogSort = "newest" | "oldest" | "best";

type DatePost = {
  publishedAt: Date | string;
  sortOrder: number;
};

export function sortBlogPosts<T extends DatePost>(
  posts: readonly T[],
  sort: BlogSort,
): T[] {
  return posts
    .map((post, index) => ({ post, index }))
    .sort((a, b) => {
      if (sort === "best") {
        const orderDifference = a.post.sortOrder - b.post.sortOrder;
        if (orderDifference !== 0) {
          return orderDifference;
        }
      }
      const dateDifference =
        new Date(a.post.publishedAt).getTime() -
        new Date(b.post.publishedAt).getTime();
      if (dateDifference !== 0) {
        return sort === "oldest" ? dateDifference : -dateDifference;
      }
      return a.index - b.index;
    })
    .map(({ post }) => post);
}
