import { createCategoryPage } from '@/lib/route-factory';
const mod = createCategoryPage('ai');
export const metadata = mod.metadata;
export default mod.Page;
