const db = require("./database.js");

function all(query, parameters) {
    return new Promise((resolve, reject) => {
        db.all(query, parameters, (err, rows) => err ? reject(err) : resolve(rows));
    });
}

function run(query, parameters) {
    return new Promise((resolve, reject) => {
        db.run(query, parameters, err => err ? reject(err) : resolve());
    });
}

async function resolveGuildId(guildId, channelId) {
    const configuredGuilds = await all(
        `SELECT guildId FROM guilds WHERE verifchannel = ?`,
        [channelId]
    );
    const linkedGuildIds = [...new Set(configuredGuilds.map(row => row.guildId))];

    if (linkedGuildIds.includes(guildId)) return guildId;
    if (linkedGuildIds.length === 1) return linkedGuildIds[0];
    if (linkedGuildIds.length > 1) return null;
    return guildId;
}

function getScores(guildId) {
    return all(
        `SELECT userId, lb FROM users WHERE guildId = ? AND lb != 0 ORDER BY lb DESC LIMIT 15`,
        [guildId]
    );
}

function increment(guildId, userId) {
    return run(
        `INSERT INTO users (guildId, userId, lb) VALUES (?, ?, 1)
         ON CONFLICT(guildId, userId) DO UPDATE SET lb = users.lb + excluded.lb`,
        [guildId, userId]
    );
}

function reset(guildId) {
    return run(`UPDATE users SET lb = 0 WHERE guildId = ?`, [guildId]);
}

module.exports = { resolveGuildId, getScores, increment, reset };
