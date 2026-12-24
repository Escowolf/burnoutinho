import playerSheet from "@/assets/game/player.png";
import { Overlay, PanelTitle, PixelButton } from "./ui";

export const PALETTES = [
  { label: "Original", hue: 0 },
  { label: "Azul", hue: 170 },
  { label: "Verde", hue: 85 },
  { label: "Rosa", hue: 285 },
] as const;

export interface Character {
  name: string;
  hue: number;
}

export const DEFAULT_CHARACTER: Character = { name: "Neri", hue: 0 };

export function CharacterPanel({
  character,
  onChange,
  onClose,
  onPlay,
}: {
  character: Character;
  onChange: (character: Character) => void;
  onClose?: (() => void) | undefined;
  onPlay?: (() => void) | undefined;
}) {
  return (
    <Overlay label="Personalizar personagem">
      <PanelTitle eyebrow="Seu personagem">Personalize sua jornada</PanelTitle>
      <p className="mt-2 text-sm text-muted-foreground">Escolha um nome e uma paleta para o personagem.</p>
      <div className="mx-auto mt-4 grid h-48 w-32 place-items-center rounded-md border-2 border-ink bg-secondary">
        <div
          role="img"
          aria-label="Prévia do personagem"
          className="h-[176px] w-[84px]"
          style={{
            backgroundImage: `url("${playerSheet}")`,
            backgroundSize: "512px 512px",
            backgroundPosition: "-24px -56px",
            backgroundRepeat: "no-repeat",
            imageRendering: "pixelated",
            filter: `hue-rotate(${character.hue}deg)`,
          }}
        />
      </div>
      <label htmlFor="character-name" className="mt-4 block text-left font-display text-sm font-bold">
        Nome
      </label>
      <input
        id="character-name"
        type="text"
        maxLength={18}
        value={character.name}
        onChange={(event) => onChange({ ...character, name: event.target.value })}
        className="mt-1 w-full rounded-md border-2 border-ink bg-background px-3 py-2 text-foreground focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
      />
      <p className="mt-4 text-left font-display text-sm font-bold">Paleta</p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {PALETTES.map((palette) => (
          <PixelButton
            key={palette.label}
            variant={character.hue === palette.hue ? "accent" : "ghost"}
            aria-pressed={character.hue === palette.hue}
            onClick={() => onChange({ ...character, hue: palette.hue })}
          >
            {palette.label}
          </PixelButton>
        ))}
      </div>
      <div className="mt-5 grid gap-2">
        {onPlay ? <PixelButton onClick={onPlay}>Começar jornada</PixelButton> : null}
        {onClose ? <PixelButton variant="ghost" onClick={onClose}>Voltar ao jogo</PixelButton> : null}
      </div>
    </Overlay>
  );
}
