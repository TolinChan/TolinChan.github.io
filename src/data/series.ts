import type { BlogPost } from '../utils/posts';

// Collection IDs in reading order. Imported dates do not always match the order of the lessons.
const series = [
  { name: '格密码学习', ids: ['legacy-73', 'legacy-95', 'legacy-102', 'legacy-118', 'legacy-120'] },
  { name: '对称密码', ids: ['legacy-129', 'legacy-136', 'legacy-140', 'legacy-144', 'legacy-147', 'legacy-149'] },
  { name: 'RSA 专题', ids: ['legacy-155', 'legacy-203', 'legacy-212', 'legacy-252'] },
  { name: 'BUU 刷题记录', ids: ['legacy-56', 'legacy-52', 'legacy-63', 'legacy-66', 'legacy-69', 'legacy-71'] },
  { name: 'CTF 密码题解', ids: ['legacy-122', 'legacy-125', 'legacy-152', 'legacy-158', 'legacy-160', 'legacy-207', 'legacy-218', 'legacy-264', 'legacy-292', 'legacy-300'] },
  { name: 'Web 入门', ids: ['legacy-272', 'legacy-282', 'legacy-285'] },
  { name: '智能合约安全', ids: ['legacy-313', 'legacy-310', '2026-08-04-smartspec'] },
];

export function readingSeries(posts: BlogPost[]) {
  const byId = new Map(posts.map((post) => [post.id, post]));
  return series.map(({ name, ids }) => ({
    name,
    entries: ids.flatMap((id) => byId.get(id) ?? []),
  })).filter(({ entries }) => entries.length > 0);
}
