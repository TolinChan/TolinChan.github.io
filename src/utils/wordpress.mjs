import katex from 'katex';

// These imports contain HTML documents. Markdown would interpret blank lines inside
// <pre> as paragraph boundaries and Python comments as headings.
export function wordpressHtml() {
  return (tree, file) => {
    if (!/^legacy-\d+$/.test(file.stem)) return;
    let html = String(file).trim();
    const body = html.match(/<body>([\s\S]*?)<\/body>/i);
    if (body) {
      html = body[1];
    } else {
      // The earliest exports have unwrapped paragraphs between HTML blocks.
      html = html.split(/(<pre>[\s\S]*?<\/pre>)/i).map((chunk, index) =>
        index % 2 ? chunk : chunk.split(/\n\s*\n/).map((part) =>
          part.trim() && !/^\s*<(?:h\d|p|!)/.test(part) ? '<p>' + part + '</p>' : part
        ).join('\n')
      ).join('');
    }
    html = html
      .replace(/<nav class="post-toc" data-auto-toc[^>]*><\/nav>/g, '')
      .replace(/<h1([^>]*)>([\s\S]*?)<\/h1>/i, (_, attrs, title) => {
        const normalize = (s) => s.replace(/[\s—-]/g, '').toLowerCase();
        return normalize(title) === normalize(file.data.astro.frontmatter.title)
          ? '<span' + attrs + '></span>'
          : '<p class="legacy-title"' + attrs + '>' + title + '</p>';
      })
      .replace(/(<\/mjx-container>\s*)?<script type="math\/tex">([\s\S]*?)<\/script>/g,
        (_, svgEnd, tex) => svgEnd || katex.renderToString(tex, { throwOnError: false, strict: false }));
    tree.children = [{ type: 'html', value: html }];
  };
}
