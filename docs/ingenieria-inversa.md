# Ingeniería inversa · XE

> Historia H1.1. Estudia el sitio con las DevTools del navegador (F12) y documenta al menos
> 10 hallazgos con capturas. Guarda las capturas en `docs/img/`.
>
> Reglas: se recrea la experiencia, no la marca. No descargues sus archivos; no recrees
> pantallas de inicio de sesión ni de pago.

## 1. Estructura (pestaña Elements)

- **Etiquetas semánticas:** Durante la inspección del código HTML se identificaron las etiquetas `header`, `nav`, `main`, `section` y `footer`, utilizadas para organizar las diferentes áreas del sitio web.

- **Organización del layout:** Se inspeccionaron elementos de la interfaz mediante DevTools y se observó que algunos contenedores utilizan `display: block`. No se determinó de forma global si la página utiliza Flexbox o Grid, ya que esto requiere revisar los contenedores y sus propiedades específicas.

## 2. Sistema de diseño (pestaña Elements → Computed)

| Elemento | Valor |
|---|---|
| Color principal | Azul `#0533ff` |
| Color de fondo | Blanco `#ffffff` y gris claro `#f9fafb` |
| Tipografía de títulos | Zalando Sans |
| Tipografía de texto | Zalando Sans |
| Tamaño base del texto | 1rem (16px) |
| Espaciado típico | 0.25rem (4px) como unidad base |
| Radio de bordes | 0.375rem (6px) y 0.5rem (8px) |


## 3. Red (pestaña Network → Fetch/XHR)

- **Peticiones al cargar:** Durante la inspección de Network se observaron solicitudes Fetch/XHR relacionadas con configuraciones del sitio. No se registraron todas las URL completas de las solicitudes.

- **Formato de los datos:** Se identificaron respuestas con formato JSON. Entre los datos observados se encuentra una respuesta de configuración con listas vacías y otra relacionada con una configuración de seguimiento automático.

Ejemplo de respuesta JSON:

```json
{"sortedAudienceConfigs":[],"requestedConfigs":[],"gates":[]}
```

- **Comportamiento al modificar datos:** Al cambiar la cantidad ingresada en el conversor, el resultado de la conversión se actualizó en pantalla. Durante la inspección no se identificó una respuesta de red que mostrara directamente las tasas de cambio utilizadas.

## 4. Estado (pestaña Application)

- **Información almacenada en la URL:** Se identificaron los parámetros `from=USD` y `to=EUR`, los cuales indican las monedas de origen y destino utilizadas en el gráfico histórico.

- **Cookies y Local Storage:** Durante la inspección se observó que el sitio utiliza cookies y almacenamiento local del navegador. Entre las cookies identificadas se encuentran `__cf_bm`, `__hssc`, `__hssrc` y `__hstc`, relacionadas con mecanismos de seguridad, sesiones y seguimiento de visitas. También se constató la presencia de registros en Local Storage.

Al inspeccionar la pestaña Application se observó que el sitio almacena información en Local Storage y utiliza cookies en el navegador. Entre las cookies identificadas se encuentran `__cf_bm`, relacionada con mecanismos de seguridad y protección contra tráfico automatizado, y `__hssc`, `__hssrc` y `__hstc`, asociadas al control de sesiones y al seguimiento de visitas. Se observó una cantidad considerable de registros, lo que evidencia el uso de mecanismos de almacenamiento para funciones de seguridad, seguimiento y funcionamiento del sitio web. 

## 5. Rendimiento y accesibilidad (pestaña Lighthouse)

| Métrica | Sitio original | Mi versión |
|---|---:|---:|
| Rendimiento | 48 | Pendiente |
| Accesibilidad | 88 | Pendiente |
| Buenas prácticas | 96 | Pendiente |
| SEO | 100 | Pendiente |

## 6. Hallazgos


## 6. Hallazgos

| # | Hallazgo | Captura |
|---|---|---|
| 1 | Se identificaron elementos de la estructura HTML del sitio mediante DevTools. | [Captura 01](img/01-estructura-elements.jpg) |
| 2 | Se verificó la presencia de etiquetas semánticas como header, nav, main, section y footer. | [Captura 02](img/02-etiquetas-semanticas.jpg) |
| 3 | Se inspeccionaron elementos de la interfaz para observar características de presentación y tipografía. | [Captura 03](img/03-etiquetas-semanticas.jpg) |
| 4 | Se comprobó mediante estilos calculados que el contenedor seleccionado utiliza display: block. | [Captura 04](img/04-contenedor-display-block.jpg) |
| 5 | Se observó una respuesta de tipo JSON en las solicitudes de red del sitio. | [Captura 05](img/05-respuesta-network-json.jpg) |
| 6 | Se identificó otra respuesta JSON relacionada con configuraciones del sitio durante la inspección de Network. | [Captura 06](img/06-network-config-response.jpg) |
| 7 | Se comprobó que al modificar la cantidad ingresada en el conversor, el resultado se actualiza. | [Captura 07](img/07-conversion-cambio-cantidad.jpg) |
| 8 | Se verificó que el selector de monedas despliega una lista de opciones para seleccionar diferentes divisas. | [Captura 08](img/08-selector-monedas.jpg) |
| 9 | Se comprobó que los gráficos históricos permiten visualizar el comportamiento de un par de monedas y seleccionar un período de un año. | [Captura 09](img/09-grafico-historico.jpg) |
| 10 | Al posicionar el cursor sobre un punto del gráfico histórico, se muestra información específica correspondiente a ese punto. | [Captura 10](img/10-consulta-punto-grafico.jpg) |


## 7. Tres mejoras que hice en mi versión (H1.3)

1.Enfoque en la economía venezolana: el sistema estará orientado a la conversión entre bolívares y dólares estadounidenses, facilitando el acceso a información cambiaria de utilidad para el contexto nacional.
2.Consulta de valores históricos por fecha: permitirá consultar los valores de cambio registrados en fechas específicas, facilitando la comparación y el análisis de la variación de la moneda a lo largo del tiempo.
3.Visualización gráfica optimizada: se incorporará un gráfico desarrollado mediante Canvas que permita visualizar el comportamiento histórico de la tasa de cambio, acompañado de un mecanismo de búsqueda binaria para localizar datos correspondientes a fechas determinadas.
