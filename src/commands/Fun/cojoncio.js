
import {
  SlashCommandBuilder,
  EmbedBuilder,
  AttachmentBuilder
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
      .setImage('attachment://cojoncio.webp')
      .setFooter({
        text: 'mhmm lefilla nyaa'
      });

    await InteractionHelper.safeEditReply(interaction, {
      embeds: [embed],
      files: [image]
    });
  }
};
