import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_LOCK_PATH = path.join(process.cwd(), '.content-run.lock');
const STALE_LOCK_MS = 2 * 60 * 60 * 1000; // 2 hours

function isProcessAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return err?.code === 'EPERM';
  }
}

/**
 * 获取文件锁，防止并发运行内容生产/修改脚本导致数据竞争
 */
export function acquireLock(commandName, lockPath = DEFAULT_LOCK_PATH) {
  const tryCreate = () => {
    const fd = fs.openSync(lockPath, 'wx');
    const payload = JSON.stringify(
      {
        pid: process.pid,
        command: commandName,
        startedAt: new Date().toISOString(),
      },
      null,
      2
    );
    fs.writeFileSync(fd, `${payload}\n`, 'utf8');
    fs.closeSync(fd);
  };

  try {
    tryCreate();
  } catch (err) {
    if (err?.code !== 'EEXIST') {
      throw err;
    }

    let existing = null;
    try {
      existing = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
    } catch {
      existing = null;
    }

    const startedMs = existing?.startedAt ? Date.parse(existing.startedAt) : 0;
    const isStaleByAge = !startedMs || Date.now() - startedMs > STALE_LOCK_MS;
    const alive = existing?.pid ? isProcessAlive(existing.pid) : false;

    if (!alive || isStaleByAge) {
      try {
        fs.unlinkSync(lockPath);
      } catch {
        // ignore race
      }
      tryCreate();
    } else {
      const lockErr = new Error(
        `任务锁已存在 (${lockPath})：PID=${existing.pid}, command=${existing.command}, startedAt=${existing.startedAt}`
      );
      lockErr.code = 'LOCK_HELD';
      throw lockErr;
    }
  }

  let released = false;
  const release = () => {
    if (released) return;
    released = true;
    try {
      if (fs.existsSync(lockPath)) {
        const current = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
        if (current?.pid === process.pid) {
          fs.unlinkSync(lockPath);
        }
      }
    } catch {
      // ignore cleanup failure
    }
  };

  const onSignal = (signal) => {
    release();
    process.exit(signal === 'SIGINT' ? 130 : 143);
  };

  process.once('exit', release);
  process.once('SIGINT', onSignal);
  process.once('SIGTERM', onSignal);

  return release;
}
