import { notFound } from 'next/navigation';
import type { CategorySlug } from '@/types/content';
import { CATEGORIES } from '@/lib/taxonomy';
import { getArticleBySlug, getArticlesByCategory } from '@/lib/content';
import { buildPageMetadata } from '@/lib/seo';
import { CategoryArchiveView } from '@/components/pages/CategoryArchiveView';
import { ArticleDetailView } from '@/components/article/ArticleDetailView';

export function createCategoryPage(category: CategorySlug) {
  const meta = CATEGORIES[category];
  const metadata = buildPageMetadata({
    title: `${meta.name} - 专题指南与技术文档`,
    description: meta.description,
    pathname: meta.href,
    keywords: [meta.name, meta.shortName, '出海网络加速', 'AI工具', 'kuajing.blog'],
  });

  function Page() {
    return <CategoryArchiveView categorySlug={category} />;
  }

  return { metadata, Page };
}

export function createArticlePage(category: CategorySlug) {
  function generateStaticParams() {
    return getArticlesByCategory(category).map((a) => ({
      slug: a.frontmatter.slug,
    }));
  }

  async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const article = getArticleBySlug(category, slug);
    if (!article) {
      return buildPageMetadata({
        title: '未找到文档',
        description: '请求的文档不存在。',
        pathname: `/${category}/${slug}/`,
      });
    }
    const fm = article.frontmatter;
    return buildPageMetadata({
      title: fm.title,
      description: fm.description,
      pathname: article.url,
      keywords: [fm.primaryKeyword, ...(fm.secondaryKeywords || [])],
      type: 'article',
      publishedTime: fm.publishedAt,
      modifiedTime: fm.dateModified,
    });
  }

  async function Page({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const article = getArticleBySlug(category, slug);
    if (!article) notFound();
    return <ArticleDetailView article={article} />;
  }

  return { generateStaticParams, generateMetadata, Page };
}
