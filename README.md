# Primos Estética

Site do lava-jato **Primos Estética**: lavagem de carro e moto com leva e traz.
Sábado e domingo, das 8h às 15h.

## Como editar

- **Preços e itens dos planos:** `index.html`, seção `PLANOS`.
- **Telefones:** procure por `93300-3583` e `9327-2048` no `index.html` (e os números `5583933003583` / `558393272048` nos links do WhatsApp).
- **Cores:** variáveis no topo de `css/style.css` (`--vermelho`, `--preto`...).
- **Som do motor:** `audio/motor.mp3` (troque por outro arquivo com o mesmo nome).

Os navegadores só deixam o som tocar sozinho quando o visitante já interagiu com o site antes;
por isso, se o som for bloqueado, aparece o botão **ENGINE START** e o motor ronca no primeiro toque.

## Rodar no computador

```sh
python3 -m http.server 8000
# abra http://localhost:8000
```
