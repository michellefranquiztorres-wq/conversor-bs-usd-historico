# Arquitectura · CambioVenezuela

## 1. Enfoque arquitectónico

CambioVenezuela utiliza el enfoque de Screaming Architecture (arquitectura que grita), cuyo propósito es organizar el código de acuerdo con las funcionalidades principales del producto y no solamente según aspectos técnicos.

La estructura permite identificar que el sistema está orientado a la conversión de monedas, consulta de tasas de cambio, visualización del historial y representación gráfica de los valores históricos.

## 2. Estructura del proyecto

```text
src/
├── conversions/
│   ├── conversions.model.ts
│   └── conversions.view.ts
│
├── exchange-rates/
│   ├── exchange-rates.model.ts
│   ├── exchange-rates.api.ts
│   ├── exchange-rates.repository.ts
│   └── exchange-rates.routes.ts
│
├── history/
│   ├── history.model.ts
│   └── history.view.ts
│
├── charts/
│   ├── charts.model.ts
│   └── charts.view.ts
│
├── shared/
│   ├── config.ts
│   ├── db.ts
│   ├── http-client.ts
│   ├── logger.ts
│   ├── operation-log.ts
│   ├── algorithms/
│   └── structures/
│
└── app/
    ├── create-app.ts
    ├── server.ts
    └── web/
        ├── index.html
        ├── main.ts
        └── styles.css
```

## 3. Descripción de las funcionalidades

**Conversions (conversiones):** permite introducir cantidades y calcular su equivalencia entre bolívares y dólares, utilizando la tasa de cambio disponible.

**Exchange-rates (tasas de cambio):** administra las tasas históricas mediante una API REST. Incluye modelos, consultas SQL parametrizadas, repositorio y rutas para registrar, consultar, modificar y eliminar tasas.

**History (historial):** permite consultar y presentar los registros históricos de las tasas de cambio, organizados por fecha.

**Charts (gráficos):** representa gráficamente la evolución histórica de las tasas mediante Canvas.

## 4. Elementos compartidos

La carpeta `shared/` contiene recursos técnicos reutilizables que pueden ser utilizados por las funcionalidades sin depender de las reglas particulares de cada una.

- `config.ts`: configuración general.
- `db.ts`: conexión con PostgreSQL.
- `http-client.ts`: cliente para solicitudes HTTP.
- `logger.ts`: registro de eventos y mensajes de depuración.
- `operation-log.ts`: registro de operaciones.
- `structures/`: estructuras de datos como pilas, listas, colas y tablas hash.
- `algorithms/`: algoritmos de búsqueda, ordenamiento y benchmark.

## 5. Aplicación principal

La carpeta `app/` conecta los componentes del sistema y permite iniciar su funcionamiento.

- `server.ts`: inicia el servidor.
- `create-app.ts`: configura la aplicación y monta las rutas de la API.
- `web/index.html`: estructura de la interfaz.
- `web/main.ts`: conecta e inicia las vistas de las funcionalidades.
- `web/styles.css`: define los estilos visuales.

## 6. Reglas de organización

| Regla | Aplicación en el proyecto |
|---|---|
| Una carpeta por funcionalidad | Se utilizan conversions, exchange-rates, history y charts. |
| Cada funcionalidad tiene su modelo | Cada carpeta dispone de su archivo *.model.ts. |
| Evitar carpetas por capas técnicas | No se utilizan carpetas generales como controllers, models o services. |
| Independencia de shared | Los recursos compartidos no dependen de las funcionalidades. |
| Separación de responsabilidades | app conecta las funcionalidades sin contener sus reglas de negocio. |
| Migraciones centralizadas | Las migraciones SQL se encuentran en db/migrations/. |

## 7. Comunicación entre componentes

La interfaz utiliza las funciones de las funcionalidades para obtener y presentar información. La API de tasas de cambio recibe las solicitudes HTTP, valida los datos y utiliza el repositorio para ejecutar consultas parametrizadas en PostgreSQL.

El historial y los gráficos utilizan los datos obtenidos de las tasas de cambio para presentar la información correspondiente.

## 8. Diagrama de arquitectura

```mermaid
flowchart TD
    U[Usuario] --> W[Interfaz web]
    W --> A[app/web/main.ts]
    A --> C[Conversions]
    A --> H[History]
    A --> G[Charts]
    A --> E[Exchange Rates API]
    E --> R[Exchange Rates Repository]
    R --> D[(PostgreSQL)]
    H --> E
    G --> E
    E --> S[Shared]
```

## 9. Verificación de arquitectura

La organización del proyecto se comprueba mediante las pruebas automatizadas ubicadas en `tests/unit/architecture.test.ts`, ejecutadas con el comando `npm test`.

Estas pruebas permiten verificar las reglas de organización, la separación entre funcionalidades y la independencia de los elementos compartidos.

**Conclusión:** la arquitectura de CambioVenezuela organiza el sistema de acuerdo con sus funcionalidades principales, facilitando su comprensión, mantenimiento y ampliación.
