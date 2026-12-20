# Soundboard

Short sounds for everyone in a voice channel.

# Screenshot

![Soundboard Screenshot](https://i.imgur.com/39afLWU.png)

## Development

```bash
bun run setup   # clones and links the SDK and builder, run again to update them
bun dev         # rebuilds on every save and installs into your server
bun test
```

Set `SHARKORD_PLUGINS_PATH` in `.env` first. `bun run build` makes the release
build and `bun run publish` releases it.
