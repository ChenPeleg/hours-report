import { existsSync } from "fs";
import path from "path";
import { execFilePromise } from "../utils/execPromise.js";
import { gitLogArgs } from "./gitLogbuildLogCommand.js";
import { logger } from "../utils/logger.js";

const processDir = process.cwd();

/**
 * @param {import("../types/reportConfigurations.js").ReportConfigurations} config
 * @returns {Promise<{ gitLog: string; gitRepoName: string }>}
 */
export const gitLogGetLog = async (config) => {
  logger.info("gitLogGetLog started");
  const dir = path.resolve(processDir, config.PathToRepo);
  logger.info(`gitLogGetLog: ${dir}`);

  if (!existsSync(path.join(dir, ".git"))) {
    throw `${dir} is not a valid Git directory.`;
  }

  if (!config.Email) {
    const userEmail = await execFilePromise("git", [
      "config",
      "--get",
      "user.email",
    ]);
    config.Email = userEmail;
    logger.info(`user email form git config: ${userEmail}`);
  }
  const gitLog = await execFilePromise(
    "git",
    gitLogArgs(config.Email, config.DateFrom, config.DateUntil),
    { cwd: dir }
  ).catch((err) => {
    throw `git log command failed ${err}`;
  });

  const gitRepoNameRaw = await execFilePromise(
    "git",
    ["config", "--get", "remote.origin.url"],
    { cwd: dir }
  ).catch((err) => {
    throw `git Repo Name Raw command failed ${err}  `;
  });

  if (!gitRepoNameRaw) {
    throw `could not get git repo name from ${dir}`;
  }

  const gitRepoName = gitRepoNameRaw
    .split("/")
    .slice(-2)
    .join("/")
    .replace(".git", "");
  logger.info(
    "git log get log",
    "repo: ",
    gitRepoName,
    "log length: ",
    gitLog.length
  );
  if (gitLog.length < 5) {
    const errMessage =
      "No git log entries found. Try changing the Email, dates and so etc.";
    logger.error(errMessage);
    throw errMessage;
  } else {
    logger.info(`Recieved git log. length: ${gitLog.length} chars`);
    logger.debug(`Recieved git log. all data: ${gitLog} chars`);
  }

  return { gitLog, gitRepoName };
};
