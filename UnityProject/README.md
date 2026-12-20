# Burnoutinho para Unity

Projeto 2D para Unity 6, separado da versão web. O cenário usa o pacote Pixel Art Top Down - Basic fornecido no diretório raiz.

As texturas originais estão em `Assets/Art/PixelArtTopDown/Texture`. Na primeira importação, o Editor configura filtro Point, remove mipmaps e desativa compressão para preservar os pixels. Referência do pacote: [Pixel Art Top Down - Basic](https://docs.cainos.net/pixel-art-top-down-basic).

## Abrir

1. Abra a pasta `UnityProject` no Unity Hub usando Unity `6000.7.1f1`.
2. Aguarde a importação. O Editor cria e abre `Assets/Scenes/Burnoutinho.unity` automaticamente.
3. Pressione Play para executar.

## Controles

- Computador: WASD ou setas para caminhar; clique/arraste no mapa para se mover.
- Celular: toque e arraste para caminhar.
- Ao chegar perto de um lugar, use o botão de ação na parte inferior.
- No portal, resolva três puzzles antes de o tempo acabar.

## Build

No Unity 6, abra `File > Build Profiles`, selecione Windows, macOS, Linux, Android ou WebGL, e pressione `Build`. Instale pelo Unity Hub os módulos Android/WebGL antes de gerar esses alvos. Para build automatizado via CLI, use `ProjectSetup.BuildFromCommandLine`; ele garante que a cena inicial esteja registrada antes de compilar o player.

O script `Assets/Editor/ProjectSetup.cs` cria a cena inicial e a registra nas cenas de build. A versão web original continua na raiz deste repositório.
