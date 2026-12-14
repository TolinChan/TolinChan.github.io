import rss from '@astrojs/rss';
import { getPostCategories, getPostDescription, publishedPosts } from '../utils/posts';

export async function GET(context) {
  const posts = await publishedPosts();
  return rss({
    title: "To1in's Blog",
    description: '密码学、安全与技术随笔。',
    site: context.site,
    items: posts.map((post) => ({
      title: post.data.title,
      description: getPostDescription(post),
      pubDate: post.data.publishedAt,
      link: post.data.route,
      categories: [...getPostCategories(post), ...post.data.tags],
    })),
    customData: '<language>zh-CN</language>',
  });
}
