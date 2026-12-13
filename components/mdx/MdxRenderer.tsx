import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import { mdxComponents } from '@/components/mdx/MdxRegistry';

export function MdxRenderer({ source }: { source: string }) {
  return (
    <div className="mdx-content space-y-6 text-[15px] leading-[1.85] text-slate-800 sm:text-base">
      <MDXRemote
        source={source}
        components={mdxComponents}
        options={{
          mdxOptions: {
            remarkPlugins: [remarkGfm],
          },
          parseFrontmatter: false,
        }}
      />
    </div>
  );
}
