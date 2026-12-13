import { createCategoryPage } from '@/lib/route-factory';
const mod = createCategoryPage('accounts');
export const metadata = mod.metadata;
export default mod.Page;
