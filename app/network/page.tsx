import { createCategoryPage } from '@/lib/route-factory';
const mod = createCategoryPage('network');
export const metadata = mod.metadata;
export default mod.Page;
