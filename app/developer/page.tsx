import { createCategoryPage } from '@/lib/route-factory';
const mod = createCategoryPage('developer');
export const metadata = mod.metadata;
export default mod.Page;
