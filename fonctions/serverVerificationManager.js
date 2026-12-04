const db = require("./database.js");

function hasMemberCountChanged(oldCount, newCount) {
    return Math.abs(newCount - oldCount) >= Math.max(100, oldCount * 0.1);
}

function getVerifiedServer(serverId) {
    return db.ready.then(() => new Promise((resolve, reject) => {
        db.get(
            `SELECT serverId, memberCount FROM verifiedServers WHERE serverId = ?`,
            [serverId],
            (err, row) => {
                if (err) reject(err);
                else resolve(row);
            }
        );
    }));
}

async function needsVerification(serverId, memberCount) {
    if (!Number.isSafeInteger(memberCount) || memberCount < 0) return true;

    const previous = await getVerifiedServer(serverId);
    return !previous || hasMemberCountChanged(previous.memberCount, memberCount);
}

function saveVerifiedServers(servers) {
    return db.ready.then(() => Promise.all(servers.map(({ serverId, memberCount }) => new Promise((resolve, reject) => {
        db.run(
            `INSERT INTO verifiedServers (serverId, memberCount) VALUES (?, ?)
             ON CONFLICT(serverId) DO UPDATE SET memberCount = excluded.memberCount`,
            [serverId, memberCount],
            err => {
                if (err) reject(err);
                else resolve();
            }
        );
    }))));
}

module.exports = {
    hasMemberCountChanged,
    needsVerification,
    saveVerifiedServers
};
