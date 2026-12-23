import { logger } from "../utils/logger.js";

/**
 * @param {string} argument
 * @param {string} nextArg
 * @param {string} optionLiteral
 * @returns {true}
 */
const validateArgumentText = (argument, nextArg, optionLiteral) => {
  const restOfText = argument.replace(optionLiteral, "").trim();
  if (
    restOfText.length === 0 ||
    (restOfText.length > 1 && restOfText.startsWith("="))
  ) {
    return true;
  }
  throw Error(`bad argument or format${argument}`);
};

/**
 * @param {string} argument
 * @param {string} nextArg
 * @param {import("../types/reportConfigurations.js").CommandLineOption} option
 * @returns {null | { data: string; jumpNextArg: boolean }}
 */
const getArgumentFromArgs = (argument, nextArg, option) => {
  if (
    argument.startsWith(`-${option.alias}`) ||
    argument.startsWith(`--${option.name}`)
  ) {
    const isAlias = argument.startsWith(`-${option.alias}`);
    const hasEqual = argument.includes("=");
    validateArgumentText(
      argument,
      nextArg,
      isAlias ? `-${option.alias}` : `--${option.name}`
    );
    if (hasEqual) {
      const data = isAlias
        ? argument.replace(`-${option.alias}=`, "")
        : argument.replace(`--${option.name}=`, "");
      return {
        data,
        jumpNextArg: false,
      };
    } else {
      return {
        data: nextArg,
        jumpNextArg: true,
      };
    }
  }
  return null;
};

/**
 * @param {string | string[]} commandLineArgs A string is split on spaces; pass
 *   an array to keep spaces inside a value
 * @param {import("../types/reportConfigurations.js").CommandLineOption[]} ArgsOption
 */
export const getConfigurationsFromArgs = (commandLineArgs, ArgsOption) => {
  /**
   * @type {Partial<
   *   import("../types/reportConfigurations.js").ReportConfigurations
   * >}
   */
  let dataFromArgs = {};
  const args = (
    Array.isArray(commandLineArgs)
      ? commandLineArgs
      : commandLineArgs.split(" ")
  )
    .map((a) => a.trim())
    .filter((a) => a);
  logger.info("cmd args:", args.join(" ") || "no args");
  if (!args.length) {
    return dataFromArgs;
  }

  argsLoop: for (let i = 0; i < args.length; i += 1) {
    for (let option of ArgsOption) {
      const resArgument = getArgumentFromArgs(args[i], args[i + 1], option);

      if (resArgument) {
        // @ts-ignore
        dataFromArgs[option.configOption] = resArgument.data;
        if (option.type === "number") {
          // @ts-ignore
          dataFromArgs[option.configOption] = +resArgument.data;
        }

        if (resArgument.jumpNextArg) {
          i++;
          continue argsLoop;
        } else {
          continue argsLoop;
        }
      }
    }
    throw new Error(`${args[i]} is not a legal command.`);
  }
  logger.info(
    "config from args set:",
    Object.keys(dataFromArgs).map((k) => `${k}:${dataFromArgs[k]}`)
  );
  return dataFromArgs;
};
