# Página de vendas do Altta Summit — protótipo

Arquivo único: `index.html` (HTML, CSS e JavaScript juntos, sem dependências, a não ser as fontes do Google). Abre direto no navegador.

## Como o time usa

1. **Links de checkout:** no fim do arquivo, no objeto `CHECKOUT`, cole o link de cada plano. Enquanto vazio, os botões levam à seção de ingressos.
2. **Textos e valores** estão no próprio HTML. Os planos seguem a seção 6 de `planos-e-ingressos.md`.
3. **Paleta:** verde floresta `#10241C`, creme `#F2ECDD` e dourado `#C9A961`. A marca das montanhas está embutida no arquivo.

## O que a página já tem (v5)

Abertura em tela cheia com o render do auditório ao fundo, a promessa, o botão dourado e a faixa de números (**+R$ 10 milhões em vendas na HOF em 2026**, 120 lugares, 4 horas, data, 100% presencial); faixa de urgência do lote 1; **mosaico de resultados** (7 fotos pequenas de clientes com a placa de faturamento); "Você reconhece essa rotina?"; **a tese em pirâmide**; **"Por que o Altta Summit" em 6 cartões**; **seção do palestrante oficial (Dr. Bruno Velasco)**, com arco e foto recortada; **programação** em fundo claro, com a lista de horários ao lado; **"Para quem é / não é" em cartões**; os três planos (Prata como "Recomendado"); data e local; perguntas frequentes e fechamento. Alterna seções escuras e claras e tem botão fixo de compra no celular.

**As fontes (Cormorant Garamond e Jost) estão embutidas no arquivo**, então a página aparece igual mesmo sem internet ou com bloqueio do Google Fonts.

As fotos estão embutidas no `index.html` e também salvas em `../assets/resultados/` para o time reaproveitar.

## O que ainda falta (não inventei)

- **Texto do palestrante:** a seção do Dr. Bruno Velasco traz um texto neutro (comentário `BIO` no HTML). Troque pela bio aprovada por ele. **Autorização do Dr. Bruno Velasco** para usar a foto e o nome dele na seção do palestrante (arquivos em `../assets/bruno-velasco-recorte.png` e `bruno-velasco-retrato.jpg`).
- **O fundo da abertura é um render**, e as telas dele mostram "Evento Altta 2027" (desfocadas na página). Troque por foto real do evento quando existir.
- **Autorização de uso de imagem** das pessoas que aparecem nas 7 fotos (em duas aparece o nome de uma clínica). As legendas trazem só o marco de faturamento, sem nomes.
- **Comprovação do número de R$ 10 milhões** (planilha ou relatório), e a confirmação de que são vendas que os clientes da Altta geraram na HOF em 2026.
- **Prints de depoimento** (sem dados de pacientes) para uma faixa perto dos ingressos.
- **Links de checkout** e a plataforma de venda (parcelamento, cupom por embaixador e link por divulgador).
- **Endereço do local.** A página diz que o endereço é enviado aos inscritos.
- **Outros números de prova** (R$ 5 milhões, R$ 1 milhão por ano) seguem fora até você confirmar.
- **Nome do Dr. Bruno Velasco:** aparece só como texto, sem foto. Precisa da autorização dele.
- **Prazo do replay** e conteúdo do kit premium.
- **Política de privacidade, termos de compra e contato** (rodapé).
- **Pixel e métricas**, se vão usar.
- **Revisão da advogada** da página: texto de cancelamento (7 dias), menção à mentoria do Dr. Bruno e uso de resultados e imagens (publicidade na área da saúde).
- O texto diz "Lote 1, até 31/01": confirme as datas dos lotes. Só mantenha a faixa de urgência se for verdade.

## v6 (18/12/2026)

- **Cases com plaquinha:** no computador, as 7 fotos em grade de quadradinhos à esquerda (mais um quadrado dourado com "+R$ 10 mi na HOF em 2026") e o texto à direita. No celular, só 3 fotos: R$ 1 milhão e dois de R$ 500 mil.
- **Tema Everest nos ingressos:** título "Rumo ao cume · 8.849 m", lotes tratados como "Campo 1" e o cume ao fundo. A seção final usa a mesma cena.
- **Foto do Everest:** `assets/everest-foto.webp` é a foto do cume ao pôr do sol enviada pelo Arthur, com leve ajuste de cor. **A licença e o crédito da foto precisam ser confirmados antes de publicar.** Para trocar, substitua o arquivo e a variável `--cume` no CSS.
- Prévias novas: `previa-desktop-resultados.png`, `previa-desktop-ingressos.png`, `previa-celular-resultados.png`, `previa-celular-ingressos.png`.

## v7 (18/12/2026)

- **Celular, cases:** a terceira foto agora é a do quadro de R$ 500 mil com três pessoas (`assets/resultados/resultado-celular-500k.jpg`). Ela aparece só no celular; no computador a grade segue com as 7 fotos de antes.
- **Dr. Bruno Velasco:** novo recorte, com os dois braços inteiros (`assets/bruno-velasco-recorte.png`). O recorte é automático. Se o time de design tiver um recorte profissional, é só trocar o arquivo.
- **Nova seção "O que você vai aprender"** (`#aprender`), antes do palestrante: Marketing, Posicionamento, Vendas e "O Full Face Perfeito com Dr. Bruno Velasco". Cada cartão tem uma altitude (5.364 m a 8.849 m, o cume) e uma barra de progresso, e no computador os cartões sobem em degraus. As descrições curtas foram escritas por nós e precisam de aprovação; a frase do Dr. Bruno deve ser confirmada com ele.
- **Fundo da seção "O que você vai aprender":** foto aérea do Everest enviada pelo Arthur (`assets/everest-aerea.webp`), escurecida e com tom ajustado à paleta. No celular ela aparece só atrás do título, porque os cartões ocupam a tela. **Licença e crédito da foto precisam ser confirmados antes de publicar.**

## v8 (23/12/2026): ingresso único

- Acabaram os planos Bronze, Prata e Ouro. Agora há **um ingresso padrão** com preço por campo (lote) e a opção de **2 ingressos** (a segunda pessoa paga menos), mais o **convite Obsidian** (convidado, não vendido).
- **Valores:** Campo 1, até 31/01: R$ 297 (2 por R$ 497). Campo 2, 01/02 a 28/02: R$ 397 (2 por R$ 697). Campo 3, 01/03 a 18/03: R$ 497 (2 por R$ 897). Os valores da dupla nos campos 2 e 3 são extensão nossa do exemplo do campo 1 e precisam de confirmação.
- **Entregáveis do ingresso (a confirmar):** acesso, comida e bebida, kit de boas-vindas e o Guia de Posicionamento, Aquisição e Vendas (digital). Replay, voucher, cobertura e condição na mentoria saíram do ingresso.
- **Checkout:** o objeto `CHECKOUT` no fim do arquivo agora tem `individual`, `dupla` e `obsidian` (link de confirmação de presença).
