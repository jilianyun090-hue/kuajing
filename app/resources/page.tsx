import { createCategoryPage } from '@/lib/route-factory';
const mod = createCategoryPage('resources');
export const metadata = mod.metadata;
export default mod.Page;
