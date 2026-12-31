
import {
  SlashCommandBuilder,
  EmbedBuilder
} from 'discord.js';

import { InteractionHelper } from '../../utils/interactionHelper.js';

// ───── CONFIGURACIÓN ─────

const BITE_GIFS = [];
const SELF_GIFS = [];
const BOT_GIFS = [];

const randomGif = gifs =>
  gifs[Math.floor(Math.random() * gifs.length)];

// ───── COMANDO ─────

export default {
  data: new SlashCommandBuilder()
    .setName('bite')
    .setDescription('Hunde tus colmillos en otro usuario.')
    .addUserOption(option =>
      option
        .setName('usuario')
        .setDescription('Tu próxima víctima.')
        .setRequired(true)
    ),

  category: 'Fun',

  async execute(interaction, config, client) {
    await InteractionHelper.safeDefer(interaction);

    const author = interaction.user;
    const target = interaction.options.getUser('usuario');

    const embed = new EmbedBuilder();

    let gifs;

    // Morderse a uno mismo.
    if (author.id === target.id) {
      embed
        .setColor(0x000000)
        .setTitle('¿Tanto te urge?')
        .setDescription(
          `${author}, ¿tan sediento estás que tienes que recurrir a tu propia sangre?`
        );

      gifs = SELF_GIFS;

    // Morder a Dhampir.
    } else if (target.id === interaction.client.user.id) {
      embed
        .setColor(0xf7dcc3)
        .setTitle('Qué atrevido...')
        .setDescription(
          `${author}, ¿acaso pretendes morderme...? 😳`
        );

      gifs = BOT_GIFS;

    // Morder a otro usuario.
    } else {
      embed
        .setColor(0x7d0c04)
        .setTitle('¡Una víctima más!')
        .setDescription(
          `${author} ha mordido a ${target}.`
        );

      gifs = BITE_GIFS;
    }

    // Seleccionar un GIF aleatorio.
    if (gifs.length > 0) {
      embed.setImage(randomGif(gifs));
    }

    await InteractionHelper.safeEditReply(interaction, {
      embeds: [embed]
    });
  }
};
