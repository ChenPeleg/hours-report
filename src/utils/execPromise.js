import { exec, execFile } from "child_process";

export const execPromise = async (command) => {
  return new Promise(function (resolve, reject) {
    exec(command, (error, stdout, stderr) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(stdout.trim());
    });
  });
};

/**
 * Runs a program without a shell, so arguments need no escaping.
 *
 * @param {string} file
 * @param {string[]} args
 * @param {import("child_process").ExecFileOptions} [options]
 * @returns {Promise<string>}
 */
export const execFilePromise = (file, args, options = {}) =>
  new Promise((resolve, reject) => {
    execFile(
      file,
      args,
      { maxBuffer: 100 * 1024 * 1024, ...options },
      (error, stdout) => {
        if (error) {
          reject(error);
          return;
        }
        resolve(stdout.toString().trim());
      }
    );
  });
