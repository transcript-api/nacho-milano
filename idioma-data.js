/* Nacho Milano: hand-edited es-UY / pt-BR display copy. Keys never participate in inventory, URLs or checkout.
   Columns: Spanish | Brazilian Portuguese | optional original catalog spelling. */
(() => {
'use strict';
const rows = `
Arrastrá para girar|Arraste para girar
Girar el maniquí|Girar o manequim
Volver al frente|Voltar à frente
Tres cuartos de frente|Três quartos de frente
Tres cuartos de espalda|Três quartos de costas
Giro ilustrativo|Giro ilustrativo
Ver el look en 360°|Ver o look em 360°
Este conjunto solo tiene vista de frente.|Este conjunto só tem vista de frente.
El look puesto|O look no corpo
Vista editorial del conjunto|Vista editorial do conjunto
Cerrar giro del look|Fechar giro do look
Vistas del look|Vistas do look
Arrastrá para girar o elegí un ángulo.|Arraste para girar ou escolha um ângulo.
Ángulo siguiente|Próximo ângulo
Ángulo anterior|Ângulo anterior
Perfil derecho|Perfil direito
Perfil izquierdo|Perfil esquerdo
Esta vista no se pudo cargar.|Não foi possível carregar esta vista.
Cargando vista…|Carregando vista…
Medios de pago|Formas de pagamento
Referencia de Mercado Pago. Pagos online todavía no habilitados.|Referência do Mercado Pago. Pagamentos online ainda não disponíveis.
Ver condiciones de las cuotas estimadas|Ver condições das parcelas estimadas
* Cuotas estimadas. Pagos online todavía no habilitados.|* Parcelas estimadas. Pagamentos online ainda não disponíveis.
Simular cuotas (estimado)|Simular parcelas (estimativa)
Cantidad de cuotas|Número de parcelas
Ejemplo sobre el precio de muestra, sin sumar intereses. Las cuotas disponibles y el importe final dependen de la tarjeta y de Mercado Pago.|Simulação com o preço de exemplo, sem adicionar juros. As parcelas disponíveis e o valor final dependem do cartão e do Mercado Pago.
Ir al contenido|Pular para o conteúdo
Nacho Milano, inicio|Nacho Milano, início
Ropa|Roupas
Inicio|Início
Abrir menú|Abrir menu
Cerrar menú|Fechar menu
Mi cuenta|Minha conta
Carrito, vacío|Carrinho vazio
Categorías de la colección|Categorias da coleção
Pantalones|Calças
Remeras|Camisetas
Cargando imagen…|Carregando imagem…
Ruta del producto|Navegação do produto
Catálogo|Catálogo
Primera colección|Primeira coleção
Ficha en preparación. Sin talles, precio ni stock confirmado.|Página em preparação. Tamanhos, preço e estoque ainda não confirmados.
Novedades sobre lanzamientos, reposiciones y eventos.|Novidades sobre lançamentos, reposições e eventos.
Tu correo electrónico|Seu e-mail
Acepto recibir novedades por correo.|Aceito receber novidades por e-mail.
Suscribirme|Quero receber
Suscripciones todavía no habilitadas.|As inscrições ainda não estão disponíveis.
Contacto|Contato
Correo|E-mail
Atención al cliente|Atendimento
Sugerencias|Sugestões
Rastreá tu pedido|Rastrear meu pedido
La marca|A marca
Cambios y devoluciones|Trocas e devoluções
Política de privacidad|Política de privacidade
Política de envíos|Política de envio
Términos y condiciones|Termos e condições
Local|Loja física
Redes|Redes sociais
Nacho Milano · Uruguay|Nacho Milano · Uruguai
Tu bolsa|Sua sacola
Tu carrito|Seu carrinho
Cerrar panel|Fechar painel
Ver foto ampliada|Ver foto ampliada
Cerrar ampliación|Fechar ampliação
Buscar ropa|Buscar roupas
Cerrar búsqueda|Fechar busca
Prenda o color|Peça ou cor
Polo, marfil, pantalón…|Polo, marfim, calça…
Camisa, negro, pantalón…|Camisa, preto, calça…
Camisa, lino, negro…|Camisa, linho, preto…
Camisa, short, pantalón…|Camisa, short, calça…
Guía de talles|Guia de tamanhos
Cerrar guía|Fechar guia
Navegación de Nacho Milano|Navegação da Nacho Milano
Navegación móvil|Navegação no celular
Vestimenta|Vestuário
Prendas de Nacho Milano|Peças da Nacho Milano
Deslizá para ver más prendas|Deslize para ver mais peças
Seguimiento de pedido|Rastreamento do pedido
Usá el correo con el que compraste y el número de confirmación que recibiste.|Use o e-mail da compra e o número de confirmação que você recebeu.
Datos para la consulta cuando se habilite|Dados para a consulta quando estiver disponível
Número de confirmación|Número de confirmação
Tu número de confirmación|Seu número de confirmação
Correo electrónico|E-mail de contato
Ver mi envío|Acompanhar meu envio
El seguimiento de pedidos todavía no está habilitado. Acá no se guardan tus datos.|O rastreamento de pedidos ainda não está disponível. Seus dados não são salvos aqui.
Abrir verificación de Shopify|Abrir verificação da Shopify
Ver mis pedidos|Ver meus pedidos
¿Ya tenés número de rastreo de DAC?|Já tem o código de rastreamento da DAC?
Es el que figura en el comprobante de envío. Podés consultarlo en la web de DAC. No es necesariamente el mismo que el número de compra.|É o código que aparece no comprovante de envio. Você pode consultá-lo no site da DAC. Ele pode ser diferente do número da compra.
Rastrear en DAC|Rastrear na DAC
¿No encontrás el número?|Não encontrou o código?
Buscá el correo de confirmación o de despacho, incluso en correo no deseado. Si precisás ayuda, revisá nuestros canales de contacto.|Procure o e-mail de confirmação ou de envio, inclusive na pasta de spam. Se precisar de ajuda, consulte nossos canais de contato.
Ir a Contacto|Ir para contato
Información de compra|Informações de compra
Por ahora podés explorar la colección y armar tu bolsa. La tienda todavía no toma pedidos.|Por enquanto, você pode explorar a coleção e montar sua sacola. A loja ainda não recebe pedidos.
Talles|Tamanhos
Los talles que ves son de muestra. Antes de abrir la tienda, cada ficha va a incluir las medidas de la prenda.|Os tamanhos exibidos são de referência. Antes da abertura da loja, cada página de produto incluirá as medidas da peça.
Para comparar cuando estén disponibles, medí en plano una prenda que ya te quede bien, sin estirar la tela.|Quando as medidas estiverem disponíveis, compare com uma peça sua que vista bem. Meça sobre uma superfície plana, sem esticar o tecido.
Envíos y retiro|Envio e retirada
Todavía no hay envíos ni retiro habilitados. Publicaremos las zonas y los plazos antes de abrir la tienda.|O envio e a retirada ainda não estão disponíveis. As regiões atendidas e os prazos serão publicados antes da abertura da loja.
Las condiciones y el canal para pedir un cambio estarán disponibles antes de que la tienda tome pedidos.|As condições e o canal para solicitar uma troca estarão disponíveis antes de a loja começar a receber pedidos.
Seguimiento de pedidos|Rastreamento de pedidos
La versión actual no genera pedidos. El seguimiento estará disponible cuando se habiliten las compras.|Esta versão não gera pedidos. O rastreamento estará disponível quando as compras forem liberadas.
Volver a la ropa|Voltar para as roupas
Consultas sobre prendas, pedidos y atención.|Dúvidas sobre peças, pedidos e atendimento.
Todavía no hay un número oficial publicado.|Ainda não há um número oficial divulgado.
Abrir WhatsApp|Abrir WhatsApp
El correo de atención todavía no está publicado.|O e-mail de atendimento ainda não foi divulgado.
Escribir un correo|Enviar um e-mail
Cuando esté habilitado el correo de atención, vas a poder escribirnos por ese canal.|Quando o e-mail de atendimento estiver disponível, você poderá falar com a gente por lá.
Enviar una sugerencia|Enviar uma sugestão
Los perfiles oficiales aparecerán acá cuando estén listos.|Os perfis oficiais aparecerão aqui quando estiverem disponíveis.
Polo de punto marino de la colección sobre un pantalón crudo|Polo de tricô azul-marinho da coleção com calça em tom cru
Ropa de hombre de inspiración italiana.|Moda masculina de inspiração italiana.
Ver la colección|Ver a coleção
Campaña Nacho Milano|Campanha Nacho Milano
Fotos de la colección|Fotos da coleção
COLECCIÓN 01 / URUGUAY|COLEÇÃO 01 / URUGUAI
Ir a la colección|Ir para a coleção
Activar avance automático|Ativar avanço automático
Pausar avance automático|Pausar avanço automático
Prendas de la colección|Peças da coleção
Ver prenda|Ver peça
Prenda anterior|Peça anterior
Prenda siguiente|Próxima peça
Cerrar|Fechar
Espalda|Costas
Prendas de la primera colección|Peças da primeira coleção
Buscar prendas|Buscar peças
Polo, camisas, marino…|Polo, camisas, azul-marinho…
Guardados|Favoritos
Ordenar|Ordenar
Orden predeterminado|Ordem padrão
Nombre A–Z|Nome A–Z
Nombre Z–A|Nome Z–A
Filtrar por categoría|Filtrar por categoria
No encontramos prendas.|Nenhuma peça encontrada.
Limpiar filtros|Limpar filtros
Armá tu look|Monte seu look
Looks de la colección|Looks da coleção
Look anterior|Look anterior
Look siguiente|Próximo look
Ver todos|Ver todos
Ver la apertura|Ver a abertura
Activá JavaScript para ver las prendas y sus talles.|Ative o JavaScript para ver as peças e seus tamanhos.
Políticas de compra|Políticas de compra
Las condiciones finales se publicarán antes de que la tienda empiece a tomar pedidos.|As condições finais serão publicadas antes de a loja começar a receber pedidos.
Todavía no hay una política publicada.|A política ainda não foi publicada.
Las zonas, costos, plazos y condiciones de retiro están pendientes de confirmación.|As regiões atendidas, os custos, os prazos e as condições de retirada ainda aguardam confirmação.
La política de la tienda se publicará antes de activar cuentas, compras o suscripciones.|A política da loja será publicada antes de liberar contas, compras ou inscrições.
Los términos de compra todavía no están publicados.|Os termos de compra ainda não foram publicados.
Dirección, horarios y retiro.|Endereço, horários e retirada.
Dónde encontrarnos|Onde nos encontrar
Todavía no hay una dirección publicada.|O endereço ainda não foi divulgado.
Horarios pendientes de confirmación.|Horários a confirmar.
Cómo llegar|Como chegar
Accedé a tus pedidos cuando abra la tienda.|Acesse seus pedidos quando a loja abrir.
Las cuentas todavía no están habilitadas en esta demo.|As contas ainda não estão disponíveis nesta demonstração.
Iniciar sesión|Entrar
Agregado a tu bolsa.|Adicionado à sua sacola.
Agregar|Adicionar
Agregar a la bolsa|Adicionar à sacola
Agregar al carrito|Adicionar ao carrinho
Agregar look al carrito|Adicionar look ao carrinho
Agregar las dos prendas|Adicionar as duas peças
Tu look|Seu look
Este look no está disponible completo.|Este look não está disponível completo.
Elegí el talle de cada prenda que lo requiere.|Selecione o tamanho de cada peça que precisa de um.
No pudimos guardar el look. Probá de nuevo.|Não foi possível salvar o look. Tente novamente.
No se agregó el look: una de las prendas ya tiene 9 unidades en el carrito.|O look não foi adicionado: uma das peças já tem 9 unidades no carrinho.
Se agregan las dos prendas en los colores de este look.|As duas peças serão adicionadas nas cores deste look.
Agregamos las dos prendas del look.|Adicionamos as duas peças do look.
Armar el look|Montar o look
Aumentar cantidad|Aumentar quantidade
Cantidad|Quantidade
Cantidad elegida|Quantidade selecionada
Cerrar detalle|Fechar detalhe
Color|Cor
Color seleccionado|Cor selecionada
Colores del catálogo|Cores do catálogo
1 color|1 cor
Completá el look|Complete o look
Detalle|Detalhe
ELEGÍ EL COLOR|ESCOLHA A COR
ELEGÍ EL TALLE|ESCOLHA O TAMANHO
El máximo es de 9 unidades por color y talle.|O limite é de 9 unidades por cor e tamanho.
Elegir talle|Escolher tamanho
Elegí un talle antes de agregar|Selecione um tamanho antes de adicionar
Elegí un talle por cada prenda que quieras agregar.|Selecione o tamanho de cada peça que deseja adicionar.
Fotos del producto|Fotos do produto
Fotos pendientes|Fotos em breve
Guardado en favoritos|Salvo nos favoritos
Guardar en favoritos|Salvar nos favoritos
La bolsa está vacía.|Sua sacola está vazia.
Looks con esta prenda|Looks com esta peça
Producto de muestra. No está a la venta.|Peça de demonstração. Não está à venda.
Puesto|No corpo
Quitar|Remover
Recomendación anterior|Sugestão anterior
Recomendación siguiente|Próxima sugestão
Reducir cantidad|Diminuir quantidade
Reducir|Diminuir
Seguir comprando|Continuar comprando
Sin elegir|Não selecionado
Talle|Tamanho
También te puede gustar|Você também pode gostar
Todavía no hay compra en línea.|As compras online ainda não estão disponíveis.
Todo|Tudo
Ver bolsa|Ver sacola
Ver carrito|Ver carrinho
Ver ficha|Ver produto
Ver prendas del look|Ver peças do look
Vistas del producto|Ângulos do produto
Volver a la bolsa|Voltar para a sacola
Ya llegaste al máximo de unidades de este color.|Você atingiu o limite de unidades desta cor.
Ya llegaste al máximo de unidades para estos talles.|Você atingiu o limite de unidades para esses tamanhos.
Ver otras prendas|Ver outras peças
No se pudo cargar esa variante. Probá de nuevo.|Não foi possível carregar essa variação. Tente novamente.
No se pudo cargar la vista de esta prenda.|Não foi possível carregar a imagem desta peça.
Pantalón o short|Calça ou short
Pantalones y shorts|Calças e shorts
Pantalón de lino|Calça de linho
Short de lino|Short de linho
Probador|Provador
Ampliar conjunto|Ampliar combinação
Vestuario|Guarda-roupa
Probá cómo combinar esta prenda.|Experimente como combinar esta peça.
Elegí con qué prenda querés armar el look.|Escolha a peça com que quer montar o look.
Combiná tu prenda con otra y agregá solo la nueva.|Combine sua peça com outra e adicione apenas a nova.
Ya está en tu carrito|Já está no seu carrinho
Sumar esta prenda al carrito|Adicionar esta peça ao carrinho
Probar sin prenda base|Experimentar sem peça de base
La prenda base ya no está en el carrito.|A peça de base não está mais no carrinho.
Esa variante ya está en tu carrito.|Essa variação já está no seu carrinho.
La prenda elegida no está disponible en el vestuario.|A peça escolhida não está disponível no guarda-roupa.
Color elegido:|Cor escolhida:
Arrastrá una prenda al maniquí o tocala para probártela.|Arraste uma peça até o manequim ou toque nela para experimentar.
Soltá para probar|Solte para experimentar
Soltá la camisa en el torso.|Solte a camisa sobre o tronco.
Soltá la prenda en las piernas.|Solte a peça sobre as pernas.
Prenda colocada.|Peça vestida.
Arrastre cancelado.|A ação de arrastar foi cancelada.
No encontramos prendas con ese nombre.|Não encontramos peças com esse nome.
Probá con el nombre de una prenda o un color.|Tente o nome de uma peça ou de uma cor.
Enviando…|Enviando…
Revisá tu correo para confirmar la suscripción.|Confira seu e-mail para confirmar a inscrição.
No pudimos registrar tu solicitud. Probá de nuevo más tarde.|Não foi possível registrar sua solicitação. Tente novamente mais tarde.
Ancho: medí de axila a axila.|Largura: meça de uma axila à outra.
Cintura: medí de lado a lado a la altura de la pretina.|Cintura: meça de um lado ao outro na altura do cós.
Largo: medí desde el hombro hasta el borde inferior.|Comprimento: meça do ombro até a barra.
Largo: medí desde la cintura hasta el ruedo.|Comprimento: meça do cós até a barra.
Las medidas de esta prenda todavía no están publicadas.|As medidas desta peça ainda não foram publicadas.
Para comparar cuando estén las medidas, apoyá una prenda que te quede bien sobre una superficie plana, sin estirarla.|Quando as medidas estiverem disponíveis, coloque uma peça sua que vista bem sobre uma superfície plana, sem esticá-la.
Colección 01|Coleção 01
Colección 01 de Nacho Milano. Moda masculina de inspiración italiana.|Coleção 01 da Nacho Milano. Moda masculina de inspiração italiana.
carrusel|carrossel
Imagen ilustrativa|Imagem ilustrativa
Swell y lino|Swell e linho
Camisa Swell negra con pantalón de lino blanco.|Camisa Swell preta com calça de linho branca.
Rústic y short de lino|Rústic e short de linho
Camisa Rústic Safari con short de lino Natural.|Camisa Rústic Safari com short de linho natural.
Swell Off y pantalón negro|Swell off-white e calça preta
Camisa Swell Off con pantalón de lino negro.|Camisa Swell off-white com calça de linho preta.
Azul claro y lino natural|Azul-claro e linho natural
Camisa Rústic Azul Claro con short de lino Natural.|Camisa Rústic azul-clara com short de linho natural.
Camisa Swell y pantalón de lino|Camisa Swell e calça de linho
Camisa Swell en crudo con pantalón de lino natural.|Camisa Swell off-white com calça de linho natural.
Short de lino Ultra Premium|Short de linho Ultra Premium|Short Linho Ultra Premium
Pantalón de lino con elastano|Calça de linho com elastano|Calça de Linho com Elastano
Bermuda Champy|Bermuda Champy
Negro|Preto
Blanco|Branco
Arena|Areia
Beige|Bege
Marrón|Mascavo
Verde|Verde
Azul claro|Azul-claro|Azul Claro
Blanco roto|Off-white|OFF
Natural|Natural
Safari|Safari
Confeccionada en gasa doble 100% algodón, un tejido liviano y respirable con una sensación térmica que no ofrece ninguna otra camisa. Su textura sofisticada le da un aire elegante, ideal si valorás la comodidad sin renunciar al estilo.|Confeccionada em gaze dupla 100% algodão, um tecido leve, respirável e com uma sensação térmica única que nenhuma outra camisa oferece. Sua textura sofisticada confere um ar elegante, perfeito para quem valoriza conforto sem abrir mão do estilo.
Camisa de puro algodón con trama rústica y textura marcada.|Camisa de algodão com trama rústica e textura marcante.|É uma camisa 100% algodão com trama de aspecto rústico. Traz textura e personalidade para um look casual elegante.
Short de lino y viscosa, suave y liviano, con cintura ajustable.|Short de linho com viscose, toque macio, caimento leve e cintura ajustável.|É um short de linho com viscose, com toque macio, caimento leve e cintura ajustável. Ideal para um visual de verão mais elegante.
Pantalón de lino con elastano, de caída suave y cómodo para moverse.|Calça de linho com elastano, com caimento leve e liberdade de movimento.|É uma calça de linho com elastano, que combina uma aparência arrumada com liberdade de movimento.
Guía de medidas|Guia de medidas
Medidas de la prenda en plano (cm)|Medidas da peça estendida (cm)
Cintura (ancho)|Cintura (largura)
Largo|Comprimento
Bermuda de textura acanalada vertical, con cordón para ajustar la cintura.|Bermuda com textura canelada vertical e cordão de ajuste na cintura.
Acceso a tus pedidos de Nacho Milano.|Acesso aos seus pedidos da Nacho Milano.
Canales de atención de Nacho Milano.|Canais de atendimento da Nacho Milano.
Consultá el estado de tu pedido y rastreá tu envío.|Consulte o status do pedido e acompanhe o envio.
Dirección, horario y opciones de retiro.|Endereço, horários e opções de retirada.
Envíos, cambios, privacidad y términos de Nacho Milano.|Envio, trocas, privacidade e termos da Nacho Milano.
Explorá las prendas de Nacho Milano por categoría.|Explore as peças da Nacho Milano por categoria.
Nacho Milano es una boutique masculina de inspiración italiana.|A Nacho Milano é uma boutique masculina de inspiração italiana.
Revisá las prendas y los talles que elegiste.|Confira as peças e os tamanhos que você escolheu.
Talles, envíos, cambios y estado de la tienda.|Tamanhos, envio, trocas e informações sobre a loja.
Subtotal|Subtotal
Pantalón|Calça
Prenda|Peça
Comprar|Comprar
Envíos|Envios
Cuello|Gola
Puño|Punho
Botones|Botões
Costura|Costura
Bolsillo|Bolso
Cintura|Cintura
Cordón|Cordão
Manga|Manga
Ruedo|Barra
Etiqueta|Etiqueta
Terminación|Acabamento
Primer plano|Detalhe
Acercamiento|Ampliação
tu@email.com|voce@email.com
Tu correo|Seu e-mail
Guía de compra|Guia de compra
Precio y disponibilidad pendientes de confirmación.|Preço e disponibilidade a confirmar.
Las medidas disponibles están en la ficha de cada prenda.|As medidas disponíveis estão na página de cada peça.
Para comparar, medí en plano una prenda que te quede bien, sin estirar la tela.|Para comparar, meça uma peça que vista bem sobre uma superfície plana, sem esticar o tecido.
Camisa Swell Off con pantalón negro|Camisa Swell off-white com calça preta
Swell y Bermuda Champy|Swell e Bermuda Champy
Camisa Swell marrón con Bermuda Champy blanca.|Camisa Swell mascavo com Bermuda Champy branca.
Blanco y beige|Branco e bege
Camisa Rústic blanca con pantalón de lino beige.|Camisa Rústic branca com calça de linho bege.
Swell verde y lino|Swell verde e linho
Camisa Swell verde con short de lino Natural.|Camisa Swell verde com short de linho natural.
Arena y negro|Areia e preto
Camisa Rústic Arena con pantalón de lino negro.|Camisa Rústic areia com calça de linho preta.
Perfil|Perfil
Textura|Textura
Vistas de la prenda|Vistas da peça
Cerrar vista de la prenda|Fechar visualização da peça
Foto ampliable|Foto com ampliação
Ampliar foto|Ampliar foto
Acercar foto|Aproximar foto
Ajustar|Ajustar
Ajustar foto a la pantalla|Ajustar foto à tela
Talle por confirmar|Tamanho a confirmar
Ya llegaste al máximo de unidades de esta variante.|Você já atingiu o limite de unidades desta variante.
Precio de muestra|Preço de demonstração
Promo de muestra|Promoção de demonstração
`.trim().split('\n').map(s=>s.split('|'));
window.NM_COPY=Object.freeze(rows.map(Object.freeze));
})();
