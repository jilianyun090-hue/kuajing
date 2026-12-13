import { createArticlePage } from '@/lib/route-factory';
const mod = createArticlePage('ecommerce');
export const generateStaticParams = mod.generateStaticParams;
export const generateMetadata = mod.generateMetadata;
export default mod.Page;
