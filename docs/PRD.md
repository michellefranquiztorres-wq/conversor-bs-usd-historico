# PRD — Conversor Bs/USD con histórico

**Alumno:** Yennifer Torres  
**Proyecto n.º:** Pendiente de confirmar  
**Sitio de referencia:** https://www.xe.com/  
**Compañero revisor:** Pendiente de confirmar  
**URL desplegada:** Pendiente (Sprint 5)

## 1. Problema

Las personas que necesitan convertir bolívares a dólares o dólares a bolívares requieren conocer el valor de cambio utilizado y consultar cuánto representaba su dinero en fechas anteriores. Muchas herramientas permiten conversiones puntuales, pero no siempre ofrecen una consulta histórica sencilla y una visualización clara de la variación de la tasa. Este proyecto busca reunir la conversión de monedas y la consulta de tasas históricas en una aplicación sencilla, accesible y fácil de utilizar.

## 2. Usuarios

- **Usuario principal:** Personas que necesitan consultar y convertir montos entre bolívares (Bs) y dólares estadounidenses (USD), desde computadoras, tabletas o teléfonos móviles.
- **Usuario secundario:** Estudiantes, comerciantes y personas que necesitan consultar valores de cambio anteriores y analizar su evolución.

## 3. Objetivo y métrica de éxito

Desarrollar una aplicación web que permita convertir bolívares y dólares de manera sencilla, consultar tasas de cambio históricas y visualizar su evolución, obteniendo resultados claros y en menos de 5 segundos por consulta, bajo condiciones normales de funcionamiento.

## 4. Alcance del MVP

1. Convertir bolívares a dólares estadounidenses.
2. Convertir dólares estadounidenses a bolívares.
3. Mostrar la tasa de cambio utilizada en cada conversión.
4. Consultar tasas históricas por fecha.
5. Visualizar la evolución de las tasas mediante un gráfico histórico en Canvas.
6. Buscar tasas correspondientes a fechas específicas de manera eficiente.
7. Guardar y consultar los registros históricos de tasas de cambio.

### Funcionalidades → carpetas de `src/`

| Funcionalidad | Carpeta |
|---|---|
| Conversiones de monedas | `src/conversions/` |
| Tasas de cambio | `src/exchange-rates/` |
| Historial de tasas | `src/history/` |
| Gráficos históricos | `src/charts/` |

## 5. Fuera de alcance

- Operaciones bancarias y transferencias de dinero reales.
- Compra o venta de divisas.
- Gestión de cuentas de usuario y autenticación en la primera versión.
- Aplicación móvil nativa.
- Predicción automática de tasas futuras.
- Integración con entidades bancarias.

## 6. Requisitos funcionales

| ID | Requisito | Prioridad |
|---|---|---|
| RF-01 | El sistema deberá convertir bolívares a dólares utilizando la tasa de cambio disponible. | Alta |
| RF-02 | El sistema deberá convertir dólares a bolívares utilizando la tasa de cambio disponible. | Alta |
| RF-03 | El sistema deberá mostrar la tasa de cambio utilizada en cada operación. | Alta |
| RF-04 | El sistema deberá permitir consultar tasas de cambio históricas por fecha. | Alta |
| RF-05 | El sistema deberá representar gráficamente la evolución histórica de las tasas mediante Canvas. | Alta |
| RF-06 | El sistema deberá localizar una tasa histórica correspondiente a una fecha mediante búsqueda binaria. | Alta |
| RF-07 | El sistema deberá almacenar y recuperar las tasas de cambio históricas. | Alta |

## 7. Requisitos no funcionales

- Diseño responsive, móvil primero, compatible con resoluciones de 375 px y 1280 px.
- Lighthouse igual o superior a 90 en Accesibilidad y Buenas prácticas.
- Cero errores en la consola del navegador.
- Capacidad de trabajar con 10.000 registros sin congelar la interfaz.
- Validación de los datos ingresados por el usuario.
- Uso de PostgreSQL para el almacenamiento de datos.
- Interfaz intuitiva y de fácil utilización.

## 8. Modelo de datos

### Entidad: Tasa de cambio

| Campo | Tipo | Restricción |
|---|---|---|
| id | SERIAL | PK |
| fecha | DATE | NOT NULL, UNIQUE |
| tasa | NUMERIC(18,6) | NOT NULL, mayor que cero |
| moneda_origen | VARCHAR(3) | NOT NULL |
| moneda_destino | VARCHAR(3) | NOT NULL |
| fuente | TEXT | Opcional |

La entidad almacenará los valores históricos de las tasas de cambio para permitir conversiones y consultas por fecha.

```mermaid
erDiagram
    TASA_CAMBIO {
        int id PK
        date fecha UK
        numeric tasa
        varchar moneda_origen
        varchar moneda_destino
        text fuente
    }
```

## 9. Reto técnico distintivo

El reto técnico asignado consiste en desarrollar un gráfico histórico mediante Canvas y realizar búsquedas de tasas por fecha utilizando búsqueda binaria.

Para el gráfico se utilizará Canvas, permitiendo representar visualmente los cambios de las tasas de cambio a través del tiempo. Para las consultas históricas se empleará búsqueda binaria sobre los registros ordenados por fecha, reduciendo la cantidad de comparaciones necesarias para localizar una tasa.

## 10. Riesgos y preguntas abiertas

- Disponibilidad y confiabilidad de la fuente de las tasas de cambio.
- Diferencias entre tasas de cambio publicadas por distintas fuentes.
- Manejo de fechas en las que no exista un registro de tasa.
- Precisión de los cálculos y redondeo de los resultados.
- Rendimiento del gráfico cuando se consulten grandes cantidades de registros.
- Definir el mecanismo de actualización y carga de las tasas históricas.

## Modelo entidad-relación (H10.1)

```mermaid
erDiagram
    CURRENCIES ||--o{ SOURCE_CURRENCIES : relaciona
    RATE_SOURCES ||--o{ SOURCE_CURRENCIES : ofrece
    CURRENCIES ||--o{ EXCHANGE_RATES : moneda_base
    CURRENCIES ||--o{ EXCHANGE_RATES : moneda_destino
    RATE_SOURCES ||--o{ EXCHANGE_RATES : publica
    CURRENCIES ||--o{ CONVERSIONS : origen
    CURRENCIES ||--o{ CONVERSIONS : destino

    CURRENCIES {
        int id PK
        varchar code UK
        varchar name UK
    }

    RATE_SOURCES {
        int id PK
        varchar name UK
        text url
    }

    SOURCE_CURRENCIES {
        int source_id PK, FK
        int currency_id PK, FK
    }

    EXCHANGE_RATES {
        int id PK
        int base_currency_id FK
        int quote_currency_id FK
        decimal rate
        date rate_date
        int source_id FK
    }

    CONVERSIONS {
        int id PK
        decimal amount
        int source_currency_id FK
        int target_currency_id FK
        decimal exchange_rate
        decimal converted_amount
        timestamp created_at
    }
```
