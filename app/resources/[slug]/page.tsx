import { createArticlePage } from '@/lib/route-factory';
const mod = createArticlePage('resources');
export const generateStaticParams = mod.generateStaticParams;
export const generateMetadata = mod.generateMetadata;
export default mod.Page;
