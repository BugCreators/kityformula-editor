/*!
 * 基础工具包
 */

import commonUtils from './common.js';
import eventUtils from './event/event.js';

var Utils = {};

commonUtils.extend(Utils, commonUtils, eventUtils);

export default Utils;
