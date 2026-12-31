
import {
  SlashCommandBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ComponentType,
  EmbedBuilder
} from 'discord.js';

import { warningEmbed } from '../../utils/embeds.js';
import { logger } from '../../utils/logger.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

// ───── CONFIGURACIÓN ─────

const COLOR = 0x831e2e;
const FIGHT_TIMEOUT = 60000;

// GIFs de inicio.
const START_GIFS = [
  'https://64.media.tumblr.com/019dfd88b2c895c990ff677dc65767e6/654aa07cf0d118fd-a2/s540x810/3c015218f3dcfb4edcd0d42b13e4386f6631f4ea.gifv',
  'https://64.media.tumblr.com/7098cc8f1149a3b5f940708b826d7711/f955c2e2bb1065ae-52/s540x810/416579fa2de69af36d995ef6e1762b03dbf0f296.gifv',
  'https://64.media.tumblr.com/1433fc4144dd1aedb9c8bd0fff1bae4b/abc127efedddb660-83/s540x810/db8f07606eed20b288fc4359fdb77a4ffd3e8db0.gifv',
  'https://64.media.tumblr.com/5401452c3e45fe886841a887e86296e9/92cfb8ada99221f4-35/s540x810/5356477e5c83808cf49c4602fa515b55c9b4dd38.gifv'
];

// GIFs de victoria y derrota.
const RESULT_GIFS = [
  'https://64.media.tumblr.com/56f2d7633587077439e0ba516f9fcaa6/tumblr_osrmwnAqX61rk9c31o10_400.gifv',
  'https://64.media.tumblr.com/f4bcf6d3fd5c0b7e136b299c89e56a7e/12a7e8069cfc7b98-66/s540x810/6ab09d1f1fa3e97ff02d6c64aa9e5e8e20df0feb.gifv',
  'https://64.media.tumblr.com/47eae4465456b725f5f12966a819bd45/12a7e8069cfc7b98-1c/s540x810/37081bb1a9bb59d9091a34ef8aeb0d953c4a005d.gifv',
  'https://64.media.tumblr.com/9e551b5fc6a8985ae5999511d626839f/12a7e8069cfc7b98-bd/s540x810/abc63303e6d5d947a77eeec0714c0b3d3fcd98c0.gifv'
];

// GIFs cuando nadie presiona el botón.
const TIMEOUT_GIFS = [
  'https://64.media.tumblr.com/3c2be887b0e9cf2f27f96e61033a1005/f1647e1586565d0b-67/s540x810/f805a4d797e1340e6c7307f69a785e182eb1fcde.gifv',
  'https://64.media.tumblr.com/060b0e212b226e06883c13b14848fc60/3340568b38241bdc-7a/s540x810/4768f84b6808eb1e3fc67cfab2c8f9d91785dc07.gifv',
  'https://64.media.tumblr.com/facafa2c5baadecf498191d3d33017fa/3f9147955db6f751-d9/s2048x3072/071912e60cd6e59b7faed41ad9c3a6e34d4f56a5.gifv',
  'https://64.media.tumblr.com/8078db8d1afc3ffb6aa6f96780d31424/f2f9adefb3b3e96b-01/s1280x1920/502744c6fbb0be8b40369e0bacc71f2c22b696e3.gifv'
];

// Selecciona un GIF aleatorio.
const randomGif = gifs =>
  gifs[Math.floor(Math.random() * gifs.length)];

// ───── COMANDO ─────

export default {
  data: new SlashCommandBuilder()
    .setName('fight')
    .setDescription('Desafía a otro usuario a una pelea.')
    .addUserOption(option =>
      option
        .setName('opponent')
        .setDescription('El usuario al que deseas desafiar.')
        .setRequired(true)
    ),

  category: 'Fun',

  async execute(interaction, config, client) {
    await InteractionHelper.safeDefer(interaction);

    const challenger = interaction.user;
    const opponent = interaction.options.getUser('opponent');

    // Impide pelear contra uno mismo.
    if (challenger.id === opponent.id) {
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          warningEmbed(
            'Duelo inválido',
            'No puedes desafiarte a ti mismo.'
          )
        ]
      });
    }

    // Impide pelear contra bots.
    if (opponent.bot) {
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          warningEmbed(
            'Oponente inválido',
            'No puedes desafiar a un bot.'
          )
        ]
      });
    }

    const buttonId = `fight_${interaction.id}`;

    // ───── INICIO DEL DUELO ─────

    const startEmbed = new EmbedBuilder()
      .setColor(#7d0c04)
      .setTitle('¡Un duelo ha comenzado!')
      .setDescription(
        `${challenger} y ${opponent} acuerdan una pelea...\n\n` +
        '**¿Quién ganará?**'
      )
      .setImage(randomGif(START_GIFS))
      .setFooter({
        text: '¡El primero en pulsar el botón será el vencedor!'
      });

    const button = new ButtonBuilder()
      .setCustomId(buttonId)
      .setLabel('¡Pelea!')
      .setEmoji('⚔️')
      .setStyle(ButtonStyle.Danger);

    const row = new ActionRowBuilder()
      .addComponents(button);

    await InteractionHelper.safeEditReply(interaction, {
      embeds: [startEmbed],
      components: [row]
    });

    const message = await interaction.fetchReply();

    let finished = false;

    const collector = message.createMessageComponentCollector({
      componentType: ComponentType.Button,
      time: FIGHT_TIMEOUT,
      filter: i => i.customId === buttonId
    });

    // ───── RESULTADO DEL DUELO ─────

    collector.on('collect', async i => {
      try {
        // Solo los contrincantes pueden participar.
        if (
          i.user.id !== challenger.id &&
          i.user.id !== opponent.id
        ) {
          return await i.reply({
            content: 'No formas parte de este duelo.',
            ephemeral: true
          });
        }

        if (finished) {
          return await i.reply({
            content: 'Este duelo ya ha concluido.',
            ephemeral: true
          });
        }

        finished = true;

        const winner = i.user;
        const loser =
          winner.id === challenger.id
            ? opponent
            : challenger;

        const resultEmbed = new EmbedBuilder()
          .setColor(#f7dcc3)
          .setTitle('El duelo ha concluido')
          .setDescription(
            `${winner} ha abatido a ${loser}.`
          )
          .setImage(randomGif(RESULT_GIFS));

        // Actualiza el mensaje y elimina el botón.
        await i.update({
          embeds: [resultEmbed],
          components: []
        });

        collector.stop('winner');

        logger.debug(
          `Fight won by ${winner.id} against ${loser.id}`
        );

      } catch (error) {
        logger.error(`Fight interaction error: ${error.message}`);
      }
    });

    // ───── DUELO CANCELADO ─────

    collector.on('end', async () => {
      if (finished) return;

      finished = true;

      try {
        const expiredEmbed = new EmbedBuilder()
          .setColor(#000000)
          .setTitle('Duelo cancelado :(')
          .setDescription(
            'Ninguno de los contrincantes se atrevió a atacar...'
          )
          .setImage(randomGif(TIMEOUT_GIFS));

        await InteractionHelper.safeEditReply(interaction, {
          embeds: [expiredEmbed],
          components: []
        });

      } catch (error) {
        logger.error(`Fight timeout error: ${error.message}`);
      }
    });
  }
};
