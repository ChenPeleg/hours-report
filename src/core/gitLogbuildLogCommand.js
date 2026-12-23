import { appConstants } from "../config/constants.js";

const DATE_ONLY = /^\d{4}-\d{1,2}-\d{1,2}$/;

/**
 * Git reads a date without a time as that day at the current time of day, so a
 * plain date is extended to cover the whole day.
 *
 * @param {string} date
 * @param {string} time
 */
const addTimeToPlainDate = (date, time) =>
  DATE_ONLY.test(date) ? `${date}T${time}` : date;

/**
 * @param {string} email
 * @param {string | null} dateFrom
 * @param {string | null} dateUntil
 * @returns {string[]} Arguments for the git command
 */
export const gitLogArgs = (email, dateFrom, dateUntil) => {
  const until = dateUntil
    ? addTimeToPlainDate(dateUntil, "23:59:59")
    : new Date().getFullYear() + 1;
  const args = [
    "log",
    `--pretty=%ad %ce %s ${appConstants.refsIndicator} %d`,
    "--date=iso",
    "--date-order",
    `--author=${email.trim()}`,
    `--until=${until}`,
  ];
  if (dateFrom) {
    args.push(`--since=${addTimeToPlainDate(dateFrom, "00:00:00")}`);
  }
  return args;
};
