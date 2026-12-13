import fs from 'node:fs';
import path from 'node:path';
import { runDedupeAudit } from './lib/dedupe.mjs';
import { loadArticlesFromDirs, loadKeywordMap, validateAllArticles } from './lib/validator.mjs';

const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, 'content', 'articles');
const REVIEW_QUEUE_DIR = path.join(ROOT, 'content', 'review-queue');
const REPORT_PATH = path.join(ROOT, 'reports', 'validate-report.json');

function main() {
  const args = process.argv.slice(2);
  const includeQueue = !args.includes('--published-only');

  const scanDirs = includeQueue ? [ARTICLES_DIR, REVIEW_QUEUE_DIR] : [ARTICLES_DIR];
  const articles = loadArticlesFromDirs(scanDirs);
  const keywordMap = loadKeywordMap(ROOT);

  const validation = validateAllArticles(articles, {
    rootDir: ROOT,
    keywordMap,
    minChineseChars: 600,
  });

  const dedupe = runDedupeAudit(articles);

  const hasErrors = !validation.valid || dedupe.conflicts.length > 0;

  const report = {
    generatedAt: new Date().toISOString(),
    scope: includeQueue ? ['content/articles', 'content/review-queue'] : ['content/articles'],
    summary: {
      totalArticles: validation.totalArticles,
      passedCount: validation.passedCount,
      failedCount: validation.failedCount,
      globalErrorsCount: validation.globalErrors.length,
      dedupeConflictsCount: dedupe.conflicts.length,
      dedupeWarningsCount: dedupe.warnings.length,
      legacyIndexedTotal: dedupe.legacyIndexedTotal,
      valid: !hasErrors,
    },
    globalErrors: validation.globalErrors,
    articleResults: validation.results,
    dedupe: {
      internalIndexed: dedupe.internalIndexed,
      legacyStats: dedupe.legacyStats,
      legacyIndexedTotal: dedupe.legacyIndexedTotal,
      limitations: dedupe.limitations,
      conflicts: dedupe.conflicts,
      warnings: dedupe.warnings,
    },
  };

  fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
  fs.writeFileSync(REPORT_PATH, `${JSON.stringify(report, null, 2)}\n`, 'utf8');

  console.log(`[content:validate] 已校验文章数: ${validation.totalArticles} (通过 ${validation.passedCount}, 失败 ${validation.failedCount})`);
  console.log(`[content:validate] 旧站已索引文章: ${dedupe.legacyIndexedTotal}，查重冲突: ${dedupe.conflicts.length}，预警: ${dedupe.warnings.length}`);
  if (dedupe.limitations.length > 0) {
    console.log('[content:validate] 查重限制:');
    for (const lim of dedupe.limitations) console.log(`  - ${lim}`);
  }

  if (hasErrors) {
    console.error('\n[content:validate] 发现校验错误:');
    for (const ge of validation.globalErrors) {
      console.error(`  - [全局冲突] ${ge.message}`);
    }
    for (const r of validation.results.filter((x) => !x.valid)) {
      console.error(`  - [${r.filePath}]`);
      for (const e of r.errors) console.error(`      * ${e}`);
    }
    for (const c of dedupe.conflicts) {
      console.error(`  - [查重冲突] ${c.message}`);
    }
    console.error(`\n报告已写入: ${REPORT_PATH}`);
    process.exitCode = 1;
    return;
  }

  if (validation.totalArticles === 0) {
    console.log('[content:validate] 提示：当前尚无 MDX 文章文件，结构与查重基础设施检查完成。');
  }
  console.log(`[content:validate] 校验通过，报告已写入: ${REPORT_PATH}`);
}

main();
