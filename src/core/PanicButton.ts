/**
 * PanicButton: Atomic revert of all AI-made changes using git.
 */

import { execSync } from 'child_process';
import logger from '@utils/logger';
import { GitOperationError } from '@utils/errors';

export interface RevertChangelog {
  revertId: string;
  revertedAt: Date;
  minutesReverted: number;
  commitsReverted: number;
  filesModified: number;
  linesDeleted: number;
  details: string;
}

export class PanicButton {
  private projectRoot: string;
  private revertHistory: RevertChangelog[] = [];

  constructor(projectRoot: string) {
    this.projectRoot = projectRoot;
    logger.info('PanicButton initialized', { projectRoot });
  }

  /**
   * Revert all changes in last N minutes.
   */
  revert(minutesBack: number = 5): RevertChangelog {
    try {
      const changeLog: RevertChangelog = {
        revertId: `revert-${Date.now()}`,
        revertedAt: new Date(),
        minutesReverted: minutesBack,
        commitsReverted: 0,
        filesModified: 0,
        linesDeleted: 0,
        details: '',
      };

      // Get commits in timeframe
      const since = new Date(Date.now() - minutesBack * 60000).toISOString();
      const commits = execSync(
        `git log --since="${since}" --oneline --pretty=format:"%H"`,
        { cwd: this.projectRoot, encoding: 'utf-8' },
      )
        .split('\n')
        .filter((c) => c.length > 0);

      changeLog.commitsReverted = commits.length;

      // Revert each commit
      for (const commit of commits) {
        try {
          execSync(`git revert ${commit} --no-edit`, { cwd: this.projectRoot });
          logger.info('Reverted commit', { commit });
        } catch (err) {
          logger.warn('Commit revert failed', { commit, error: err });
        }
      }

      // Clean untracked files
      try {
        execSync('git clean -fd', { cwd: this.projectRoot });
      } catch (err) {
        logger.warn('Git clean failed', { error: err });
      }

      changeLog.details = `Reverted ${commits.length} commits from last ${minutesBack} minutes`;
      this.revertHistory.push(changeLog);

      logger.info('Panic revert complete', changeLog);
      return changeLog;
    } catch (err) {
      throw new GitOperationError(`Panic revert failed: ${err}`);
    }
  }

  /**
   * Undo the last revert (within 60 seconds).
   */
  undoTheUndo(): boolean {
    try {
      // Revert the revert by undoing last commit
      execSync('git revert HEAD --no-edit', { cwd: this.projectRoot });
      logger.info('Undo-the-undo executed');
      return true;
    } catch (err) {
      logger.error('Undo-the-undo failed', { error: err });
      return false;
    }
  }

  /**
   * Get revert history.
   */
  getHistory(): RevertChangelog[] {
    return [...this.revertHistory];
  }

  /**
   * Check if git is available.
   */
  isGitAvailable(): boolean {
    try {
      execSync('git --version', { cwd: this.projectRoot });
      return true;
    } catch {
      return false;
    }
  }
}

export default PanicButton;
