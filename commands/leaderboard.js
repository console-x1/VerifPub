const { SlashCommandBuilder, PermissionsBitField, PermissionFlagsBits, TextDisplayBuilder, ContainerBuilder, SeparatorBuilder, SeparatorSpacingSize, MessageFlags } = require("discord.js");
const leaderboard = require("../fonctions/leaderboard.js");

function formatLeaderboard(data) {
    return data.map((row, i) => {
        let position;
        switch (i) {
            case 0: position = "<:level8:1486414097376612546>"; break;
            case 1: position = "<:level7:1486414072013394124>"; break;
            case 2: position = "<:level6:1486414041877319931>"; break;
            case 3: position = "<:level5:1486414014706614272>"; break;
            case 4: position = "<:level4:1486413994540662967>"; break;
            case 5: position = "<:level3:1486413969739481119>"; break;
            case 6: position = "<:level2:1486413920775307487>"; break;
            case 7: position = "<:fire:1414072120819974214>"; break;
            case 8: position = "<:fire_3:1414072125756801105>"; break;
            case 9: position = "<:fire_4:1414072127413420183>"; break;
            default: position = `**${i + 1}.**`;
        }
        return `${position} <@${row.userId}> - \`${row.lb}\``;
    }).join("\n\n");
}

async function showLeaderboard(guildId, channelId, reply) {
    const targetGuildId = await leaderboard.resolveGuildId(guildId, channelId);
    if (!targetGuildId) {
        return reply({
            content: "Ce salon de vérification est configuré pour plusieurs serveurs ; le leaderboard ne peut pas être déterminé."
        });
    }

    const data = await leaderboard.getScores(targetGuildId);
    const scores = formatLeaderboard(data);
    const components = [
        new ContainerBuilder().addTextDisplayComponents(
            new TextDisplayBuilder().setContent(`<:trophy:1414072507702575215> Voici le top des verifications publicitaires :\n\n${scores || "Aucune vérification pour le moment."}`)
        )
    ];

    return reply({ components, flags: MessageFlags.IsComponentsV2, allowedMentions: { parse: [] } });
}

module.exports = {
    name: "leaderboard",
    description: "📜 Permet la visualisation des points publicitaires.",
    aliases: ["lb", "leaderboard-show", "lb-show", "top", "top-lb", "classment"],
    permissions: [PermissionsBitField.Flags.UseApplicationCommands],
    guildOwnerOnly: false,
    botOwnerOnly: false,

    async execute(client, message, args) {
        await showLeaderboard(message.guild.id, message.channel.id, payload => message.reply(payload));
    },

    async executeSlash(client, interaction) {
        await showLeaderboard(interaction.guild.id, interaction.channelId, payload => interaction.reply(payload));
    },

    get data() {
        return new SlashCommandBuilder()
            .setName(this.name)
            .setDescription(this.description)
            .setDefaultMemberPermissions(PermissionFlagsBits.UseApplicationCommands);
    }
};
