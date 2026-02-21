/**
 * Application-wide constants
 */

/** Maximum number of projects for Free tier users */
const FREE_PROJECT_LIMIT = 3;

/** Maximum number of tasks per project for Free tier users */
const FREE_TASK_LIMIT = 10;

/** Pro subscription price in IDR (Rupiah) */
const PRO_PRICE = 99000;

/** Pro subscription duration in days (lifetime = 100 years) */
const PRO_DURATION_DAYS = 36500;

module.exports = { FREE_PROJECT_LIMIT, FREE_TASK_LIMIT, PRO_PRICE, PRO_DURATION_DAYS };
