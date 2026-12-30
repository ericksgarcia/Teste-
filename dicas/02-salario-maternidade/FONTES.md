# Salário-maternidade para quem estava sem emprego

## Legenda do post
Teve bebê e estava sem emprego? O INSS pode te pagar 4 meses de salário-maternidade. 👶

Você precisa ter:
1️⃣ Certidão de nascimento do bebê
2️⃣ Carteira de trabalho (papel ou celular): olhe o dia em que saiu do último emprego
3️⃣ Documento com CPF e a senha do gov.br

⏳ Da saída do emprego até o parto: até 1 ano. Com seguro-desemprego ou cadastro no Sine, até 2. Com mais de 120 contribuições, o prazo pode ser maior.

📱 Meu INSS → "Salário-maternidade urbano". Ou ligue 135 (segunda a sábado, das 7h às 22h). É de graça.

O pedido pode ser feito até 5 anos depois do parto. MEI e autônoma também podem ter direito, com regras próprias. Quem decide é o INSS, caso a caso.

Salve e mande pra uma mãe. 💛

## De onde vem cada afirmação (páginas do INSS lidas em 30/12/2026)
| No vídeo | Fonte |
|---|---|
| Desempregada pode receber, se ainda tiver qualidade de segurada | gov.br/inss, "Salário-Maternidade" e "Trabalhadora desempregada pode ter direito ao salário-maternidade" (atualizada em 26/10/2026) |
| 4 meses | 120 dias no caso de parto (mesma página) |
| Até 5 anos para pedir | gov.br/pt-br/servicos/solicitar-salario-maternidade-urbano |
| Até 1 ano; mais 1 ano com seguro-desemprego ou Sine | Página da desempregada e página "Qualidade de segurado" |
| Certidão, documento, CPF e carteira | As duas páginas do serviço. O INSS pede a carteira quando precisa |
| Senha do gov.br, Meu INSS, 135, gratuito | Página do serviço |
| Pelo menos um salário mínimo por mês | Fontes secundárias (piso da Lei 8.213/1991, art. 73). Texto da lei não aberto: Planalto bloqueado neste ambiente |

## Cuidados
- A página do serviço no gov.br ainda cita carência de 10 meses para autônoma, facultativa e rural. A página do benefício e a Instrução Normativa 188/2025 dizem que não há mais carência. O vídeo não entra nesse ponto.
- O tempo é contado até a data do parto, não até a data do pedido.
- Quem já recebia auxílio por incapacidade não acumula os dois benefícios.
- Quem está empregada recebe pela empresa; o vídeo não é para esse caso.

## Como foi feito
Tudo por código, sem foto, sem 3D e sem imagem de IA. Desenho em xilogravura de cordel (`arte.js`), animação (`filme.js`), trilha sintetizada (`som.py`). Bibliotecas abertas: GSAP e perfect-freehand; letras Alfa Slab One e Zilla Slab. Voz: Gemini (IA), informada no vídeo.
Datas, CPF e documentos mostrados são fictícios.

Para refazer: `npm install`, gerar as falas com `voz.py` e normalizar em `n0..n9.wav`, depois `node rend.js i`, `python3 som.py` e `bash monta.sh`.
