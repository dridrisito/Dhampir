
import {
  SlashCommandBuilder,
  EmbedBuilder,
  AttachmentBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ComponentType
} from 'discord.js';

import { fileURLToPath } from 'node:url';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export default {
  data: new SlashCommandBuilder()
    .setName('cojoncio')
    .setDescription('Invoca a Cojoncio.'),

  category: 'Fun',

  async execute(interaction, config, client) {
    await InteractionHelper.safeDefer(interaction);

    const imagePath = fileURLToPath(
      new URL('./cojoncio.webp', import.meta.url)
    );

    const image = new AttachmentBuilder(imagePath, {
      name: 'cojoncio.webp'
    });

    const embed = new EmbedBuilder()
      .setColor(0x000000)
      .setDescription('\u200B')
      .setImage('attachment://cojoncio.webp')
      .setFooter({
        text: 'mhm lefilla nyaa...'
      });

    const buttonId = `cojoncio_${interaction.id}`;

    const button = new ButtonBuilder()
      .setCustomId(buttonId)
      .setLabel('?')
      .setStyle(ButtonStyle.Secondary);

    const row = new ActionRowBuilder()
      .addComponents(button);

    await InteractionHelper.safeEditReply(interaction, {
      embeds: [embed],
      files: [image],
      components: [row]
    });

    const message = await interaction.fetchReply();

    const collector = message.createMessageComponentCollector({
      componentType: ComponentType.Button,
      time: 600000,
      filter: i => i.customId === buttonId
    });

    collector.on('collect', async i => {
      const surprise = new EmbedBuilder()
        .setColor(0x000000)
        .setDescription('Cojoncio te ha echado lefa.')
        .setImage(
          'https://i.pinimg.com/736x/c5/d1/aa/c5d1aa787f6ad58efc8106a5ab60dcb5.jpg'
        );

      await i.reply({
        embeds: [surprise],
        ephemeral: true
      }).catch(console.error);
    });

    collector.on('end', async () => {
      await message.edit({
        components: []
      }).catch(console.error);
    });
  }
};
