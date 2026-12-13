export type CategorySlug =
  | 'ecommerce'
  | 'network'
  | 'social'
  | 'ai'
  | 'resources'
  | 'developer'
  | 'accounts';

export type ArticleTemplate =
  | 'tutorial'
  | 'diagnostic'
  | 'encyclopedia'
  | 'enterprise'
  | 'comparison';

export type ReviewStatus = 'published' | 'pending_review' | 'draft' | 'rejected';

export interface ArticleSource {
  title: string;
  url: string;
  publisher: string;
  verifiedAt: string;
  summary?: string;
}

export interface ArticleFAQ {
  question: string;
  answer: string;
}

export interface ArticleParameter {
  name: string;
  value: string;
  unit?: string;
  note?: string;
}

export interface ArticleFrontmatter {
  id: string;
  backlogNumber?: number;
  title: string;
  slug: string;
  category: CategorySlug;
  topic: string;
  template: ArticleTemplate;
  primaryKeyword: string;
  secondaryKeywords: string[];
  searchIntent: 'informational' | 'how-to' | 'diagnostic' | 'comparison' | 'transactional-guide';
  description: string;
  directAnswer: string;
  prerequisites: string[];
  parameters: ArticleParameter[];
  faq: ArticleFAQ[];
  sources: ArticleSource[];
  relatedSlugs: string[];
  publishedAt: string;
  dateModified: string;
  verifiedAt: string;
  evidenceSummary: string;
  reviewStatus: ReviewStatus;
  contentHash: string;
  author: string;
  readingMinutes?: number;
  diagramType?: 'topology' | 'latency' | 'dns' | 'stream' | 'cdn' | 'auth' | 'workflow' | 'cost';
  commercialDisclosure?: boolean;
  featured?: boolean;
}

export interface ArticleRecord {
  frontmatter: ArticleFrontmatter;
  content: string;
  url: string;
  filePath: string;
  headings: Array<{ id: string; text: string; level: 2 | 3 }>;
  wordCount: number;
  readingTimeText: string;
}

export interface BacklogTask {
  id: string;
  number: number;
  title: string;
  section: string;
  category: CategorySlug;
  topic: string;
  slug: string;
  primaryKeyword: string;
  searchIntent: ArticleFrontmatter['searchIntent'];
  template: ArticleTemplate;
  status: 'pending' | 'completed' | 'pending_review' | 'failed';
  filePath: string;
  url: string;
  contentHash?: string;
  verifiedAt?: string;
  updatedAt?: string;
  error?: string;
}
