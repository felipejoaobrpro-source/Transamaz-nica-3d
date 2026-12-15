# Transamazônica 4x4 3D

Off-road 3D na BR-230 com dois carros (Troller T4 e L200 Triton) (Marabá → Lábrea) feito com three.js + física própria: motor com curva de torque, embreagem, câmbio manual 5 marchas + ré (alavanca em H), transfer 2H/4H/4L, travas de diferencial (centro, dianteiro, traseiro), suspensão e tração independentes nas 4 rodas, direção, atoleiros por faixa (esquerda/direita) com afundamento das rodas e subidas íngremes.

## Controles
- **Alavanca**: arraste na caixa do câmbio. Sem "Emb. auto", pise na embreagem antes de engatar.
- **Direção**: botões ◀ ▶ (ou A/D, setas).
- Teclado: W/↑ acelera · S/↓ freia · Shift/Espaço embreagem · 1-5, R, N marchas · T transfer · C/F/V travas centro/diant./tras. · Q embreagem auto · E ligar · K câmera · X voltar ao checkpoint.
- 4L só engata com câmbio em neutro. Atoleiro de um lado só? Desvie para a outra faixa ou trave os diferenciais.
- Roda azul no HUD = no ar; verde = aderindo; laranja/vermelho = patinando.

## Publicar no GitHub Pages
1. Crie um repositório e envie todos os arquivos desta pasta na raiz.
2. Settings → Pages → Deploy from a branch → `main` / `(root)`.
3. Abra `https://SEU-USUARIO.github.io/NOME-DO-REPO/` no celular (1ª vez com internet, para baixar o three.js) e use "Adicionar à tela inicial". Depois funciona offline.

## Carros (botão "Carro" ou tecla B)
- **Troller T4**: curta e leve, 3 travas (centro, diant., tras.), tração 50/50 em 4H.
- **L200 Triton**: mais longa e pesada, mais torque em baixa, sem trava dianteira (tem trava central e traseira), tração 40/60 em 4H, pneus um pouco menos agressivos.

## Som
Motor sintetizado em tempo real (pulso de combustão por cilindro: 5 cil. no Troller, 4 cil. na L200), marcha lenta irregular, "batida" de diesel, turbina e barulho de terra/lama quando a roda patina. Botão "Som" liga/desliga. O som só inicia depois do primeiro toque.
