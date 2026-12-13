import { createCategoryPage } from '@/lib/route-factory';
const mod = createCategoryPage('social');
export const metadata = mod.metadata;
export default mod.Page;
