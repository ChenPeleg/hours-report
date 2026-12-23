import { ArgsOptionDictionary } from "./argsOptionDictionary.js";
import { defaultConfig } from "./defaultConfig.js";
import { getConfigurationsFromArgs } from "./getConfigurationsFromArgs.js";
import { logger } from "../utils/logger.js";

/**
 * @param {string[]} commandLineArgs
 * @returns {{
 *   config: import("../types/reportConfigurations.js").ReportConfigurations;
 *   printHelp: boolean;
 *   isInvalid: boolean;
 * }}
 */
export const getConfiguration = (commandLineArgs) => {
  let printHelp = false;
  let isInvalid = false;
  const config = { ...defaultConfig };
  try {
    const configsFromArgs = getConfigurationsFromArgs(
      commandLineArgs.slice(2),
      ArgsOptionDictionary
    );
    for (let configProp of Object.keys(configsFromArgs)) {
      config[configProp] = configsFromArgs[configProp];
      if (configProp === "Help") {
        printHelp = true;
      }
      if (configProp === "debug") {
        config.debug = true;
      }
    }
  } catch (err) {
    logger.error(err);
    printHelp = true;
    isInvalid = true;
    console.error(err);
  }
  logger.info("getConfiguration", config.toString());
  return { config, printHelp, isInvalid };
};
