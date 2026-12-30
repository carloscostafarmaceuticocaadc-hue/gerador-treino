# Vídeos próprios dos exercícios

Para o site tocar um vídeo seu no lugar da animação:

1. Grave o exercício no celular, de 5 a 15 segundos, na horizontal, sem som (o vídeo toca em repetição).
2. Salve em **MP4 (H.264)**, de preferência com menos de 10 MB. O GitHub aceita até 100 MB por arquivo.
3. Dê um nome simples, sem acento nem espaço. Exemplo: `supino-reto.mp4`.
4. Envie o arquivo para esta pasta (`videos/`) do repositório.
5. Edite o arquivo `videos.json` e ligue o nome do exercício ao arquivo, exatamente como aparece no site:

```json
{
  "Supino reto": "videos/supino-reto.mp4",
  "Agachamento livre": "videos/agachamento-livre.mp4"
}
```

O exercício passa a mostrar a etiqueta **MP4** e o vídeo abre ao tocar nele. Exercícios sem vídeo continuam com a animação.
