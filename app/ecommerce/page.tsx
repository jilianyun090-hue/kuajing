import { createCategoryPage } from '@/lib/route-factory';
const mod = createCategoryPage('ecommerce');
export const metadata = mod.metadata;
export default mod.Page;
