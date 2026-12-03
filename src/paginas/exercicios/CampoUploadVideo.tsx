import React from 'react';

import { IconeArquivo, IconeNuvemUpload } from '../../componentes/icones';

const FORMATOS_VIDEO_ACEITOS = 'video/mp4,video/webm,video/quicktime';

type CampoUploadVideoProps = {
  /** Rótulo acima da área (ex.: "Avatar feminino"). */
  rotulo: string;
  arquivo: File | null;
  /** Na edição: já existe um vídeo salvo para este avatar. */
  jaCadastrado: boolean;
  /** Destaca a área quando o vídeo é obrigatório e não foi enviado. */
  comErro: boolean;
  onSelecionar: (arquivo: File) => void;
};

/** Área de upload (clique ou arraste) para o vídeo de um dos avatares. */
export function CampoUploadVideo({ rotulo, arquivo, jaCadastrado, comErro, onSelecionar }: CampoUploadVideoProps) {
  const [arrastando, setArrastando] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const selecionar = (selecionado: File | undefined | null) => {
    if (selecionado) {
      onSelecionar(selecionado);
    }
  };

  const classes = [
    'area-upload',
    arrastando ? 'area-upload--ativa' : '',
    arquivo || jaCadastrado ? 'area-upload--preenchida' : '',
    comErro ? 'area-upload--erro' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="upload-avatar">
      <span className="upload-avatar__rotulo">{rotulo}</span>
      <div
        className={classes}
        role="button"
        tabIndex={0}
        aria-label={`Selecionar vídeo – ${rotulo}`}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(evento) => {
          if (evento.key === 'Enter' || evento.key === ' ') {
            evento.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(evento) => {
          evento.preventDefault();
          setArrastando(true);
        }}
        onDragLeave={() => setArrastando(false)}
        onDrop={(evento) => {
          evento.preventDefault();
          setArrastando(false);
          selecionar(evento.dataTransfer.files[0]);
        }}
      >
        {arquivo ? (
          <>
            <IconeArquivo className="area-upload__icone" />
            <span className="area-upload__texto">{arquivo.name}</span>
            <span className="area-upload__dica">Clique para trocar o vídeo</span>
          </>
        ) : jaCadastrado ? (
          <>
            <IconeArquivo className="area-upload__icone" />
            <span className="area-upload__texto">Vídeo já cadastrado</span>
            <span className="area-upload__dica">Clique ou arraste para substituir</span>
          </>
        ) : (
          <>
            <IconeNuvemUpload className="area-upload__icone" />
            <span className="area-upload__texto">Arraste e solte o vídeo aqui</span>
            <span className="area-upload__dica">MP4, WebM ou MOV (Máx. 50MB)</span>
          </>
        )}
        <input
          ref={inputRef}
          type="file"
          accept={FORMATOS_VIDEO_ACEITOS}
          className="area-upload__input"
          onChange={(evento) => selecionar(evento.target.files?.[0])}
        />
      </div>
    </div>
  );
}
