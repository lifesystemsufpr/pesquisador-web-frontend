import merakiIcone from '../assets/meraki-icone.png';

type LogoMerakiProps = {
  className?: string;
  /** Tamanho em pixels (largura e altura; a imagem é 1:1). */
  tamanho?: number;
};

/** Ícone da marca Meraki (mesmo arquivo visual do app do participante). */
export function LogoMeraki({ className, tamanho }: LogoMerakiProps) {
  return (
    <img
      src={merakiIcone}
      alt="Meraki"
      className={className}
      width={tamanho}
      height={tamanho}
      decoding="async"
    />
  );
}
