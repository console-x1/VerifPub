const { SlashCommandBuilder, PermissionsBitField, PermissionFlagsBits, TextDisplayBuilder, ContainerBuilder, SeparatorBuilder, SeparatorSpacingSize, MessageFlags } = require("discord.js");
const leaderboard = require("../fonctions/leaderboard.js");

async function resetLeaderboard(guildId, channelId, reply) {
    const targetGuildId = await leaderboard.resolveGuildId(guildId, channelId);
    if (!targetGuildId) {
        return reply({
            content: "Ce salon de vérification est configuré pour plusieurs serveurs ; le leaderboard ne peut pas être déterminé."
        });
    }

    await leaderboard.reset(targetGuildId);
    const components = [
        new ContainerBuilder().addTextDisplayComponents(
            new TextDisplayBuilder().setContent("<a:verifyyellow:1454545148510732369>・Le leaderboard a bien été réinitialisé.")
        )
    ];

    return reply({ components, flags: MessageFlags.IsComponentsV2, allowedMentions: { parse: [] } });
}

module.exports = {
    name: "lb-reset",
    description: "📜 Permet de reinitialiser les points publicitaires (leaderboard)",
    aliases: ["leaderboard-reset"],
    permissions: [PermissionsBitField.Flags.Administrator],
    guildOwnerOnly: false,
    botOwnerOnly: false,

    async execute(client, message, args) {
        await resetLeaderboard(message.guild.id, message.channel.id, payload => message.reply(payload));
    },

    async executeSlash(client, interaction) {
        await resetLeaderboard(interaction.guild.id, interaction.channelId, payload => interaction.reply(payload));
    },

    get data() {
        return new SlashCommandBuilder()
            .setName(this.name)
            .setDescription(this.description)
            .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);
    }
};
