# Armazém Bertolotti

## Rodar
As imagens usadas pelo site já ficam em `fotos/` com os nomes referenciados no HTML.
Nesta pasta: `python -m http.server` e abra http://localhost:8000.

## Cardápio digital
A rota `/cardapio-digital/` apresenta os produtos de `cardapio.json`, com busca e filtros por categoria. O catálogo extraído contém 82 itens ativos em 9 categorias e 78 fotos locais otimizadas em `fotos/cardapio/`. Quatro itens não tinham foto publicada na fonte e aparecem sem imagem. O catálogo é uma cópia estática; atualize o JSON e as fotos quando o cardápio mudar. A página usa GSAP e ScrollTrigger para entradas discretas, respeitando a preferência por movimento reduzido.

## Reservas pelo WhatsApp
O formulário abre uma conversa com o Armazém e preenche a mensagem com os dados do pedido. A reserva não é gravada no banco; a mesa só fica garantida após a confirmação da equipe. Supabase não é necessário para esse fluxo. Os horários exibidos seguem a programação local e não consultam lotação ou bloqueios.

## Supabase e painel de administração (opcional)
1. Crie um projeto em supabase.com e execute `banco.sql` no SQL Editor.
2. Em Authentication, crie o usuário do proprietário e desative o cadastro público.
3. No SQL Editor: `insert into admins select id from auth.users where email='EMAIL';`
4. Preencha `url` e `key` (anon) no `config.js`.
O banco e o painel são independentes do formulário: pedidos enviados pelo WhatsApp não aparecem automaticamente no painel.

## Operação do painel
Painel em `/admin.html`. Horários, capacidade, limite de pessoas e antecedência são editados nas tabelas `horarios` e `config` (Table Editor).

## Publicar
Envie a pasta para Netlify, Vercel ou outra hospedagem estática com HTTPS.

## Validar com o cliente
- Capacidade (20 por horário), limite (12), antecedência (3 h) e último horário (15h; 16h no fim de semana).
- Endereço: o Google também mostra "Est. Mun. Vereador Lamartine José de Oliveira".
- Abertura: o Google mostra 08:30; o site usa 11h30.
- História, prêmios e telefone do WhatsApp.

## Ainda não incluído
Telas para horários e relatórios; calendário; edição de reservas; confirmação automática; proteção contra spam; sitemap e robots.txt (dependem do domínio).

## Animações
As animações de entrada, rolagem e interação ficam em `animacoes.js`, usando GSAP e ScrollTrigger via CDN. O movimento é desligado quando o visitante prefere movimento reduzido. Abra pelo Live Server: abrir o arquivo direto não carrega o módulo. Precisa de internet para baixar as bibliotecas.
