# Datos de los paneles de Smart City Management

La portada enlaza a tres paneles. Tráfico y Aire muestran mediciones sucesivas de un mismo lugar. Seguridad vial muestra sucesos individuales. Esta diferencia determina qué representa una fila y cómo se construye cada gráfico.

## Tráfico · GET /api/trafico

Una fila representa un intervalo de medición de un **punto de medida**. Por ejemplo, `idelem=1001` selecciona un lugar concreto y `tipo_elem=M30` selecciona el conjunto de puntos de esa red. Varios registros del punto 1001 corresponden a observaciones del mismo lugar en diferentes momentos.

| Campo JSON | Qué significa |
| --- | --- |
| `_id` | Identificador del registro individual en MongoDB. |
| `ts` | Fecha y hora de la medición. El cliente las muestra en UTC. |
| `meta.idelem` | Identificador numérico del punto donde se mide el tráfico. |
| `meta.tipo_elem` | Red a la que pertenece el punto. El histórico municipal distingue los puntos urbanos y los de la M-30. |
| `intensidad` | Flujo expresado en vehículos por hora. Por ejemplo, 264 veh/h equivalen a 66 vehículos durante el intervalo de 15 minutos. |
| `vmed` | Velocidad media en km/h. El histórico municipal proporciona esta medida para puntos de la M-30. |
| `ocupacion` | Porcentaje del intervalo durante el que el detector estuvo ocupado por vehículos. |
| `carga` | Estimación de congestión entre 0 y 100. En muchos puntos de la M-30 se publica 0 porque allí no se calcula. |
| `error` | Calidad de las muestras del intervalo. `N` indica muestras sin incidencias, `E` señala calidad reducida y `S` indica que se descartó alguna muestra errónea. |
| `periodo_integracion` | Número de muestras consideradas para obtener el registro. Un valor de 5 significa cinco muestras. |

El histórico municipal usa valores negativos para señalar medidas ausentes en intensidad, velocidad, ocupación y carga. Conviene tenerlo en cuenta al leer los datos numéricos que devuelve la API. [Diccionario municipal del histórico de tráfico](https://datos.madrid.es/FWProjects/egob/Catalogo/Transporte/Trafico/ficheros/Estructura_DS_Contenido_Trafico_Historico.pdf)

**En pantalla.** Puedes filtrar por fechas, ID del punto y tipo de punto. Para ver una serie temporal, aplica el filtro de ID. El selector de métrica alterna entre intensidad y velocidad usando las filas ya descargadas.

## Calidad del aire · GET /api/aire

Una fila representa una medición horaria de una magnitud en una estación.

| Campo JSON | Qué significa |
| --- | --- |
| `_id` | Identificador de la medición. |
| `ts` | Fecha y hora de la observación. |
| `meta.estacion_id` | Código de la estación de medición, por ejemplo `28079004`. La API lo trata como texto. |
| `meta.magnitud` | Qué se midió. Por ejemplo, `SO2` identifica el dióxido de azufre. |
| `meta.magnitud_cod` | Código numérico de esa magnitud. En el ejemplo de SO2 vale `1`. |
| `meta.tecnica` | Código de la técnica de medición empleada. |
| `valor` | Resultado numérico. La unidad depende de la magnitud y el registro carece de un campo de unidad. |

**En pantalla.** Filtra por fechas, estación y magnitud. Para ver el gráfico de SO2, introduce la estación y escribe `SO2` en «Magnitud» o `1` en «Código de magnitud». Pulsa **Aplicar filtros**. Si rellenas ambos campos, el servidor exige que coincidan los dos.

## Seguridad vial · GET /api/accidentes

Una fila representa un accidente, que puede involucrar a varias personas.

| Campo JSON | Qué significa |
| --- | --- |
| `_id` | Identificador del accidente. |
| `fecha`, `franja_hora` | Fecha del suceso y código numérico de su franja horaria. El gráfico agrupa por día UTC de `fecha`. |
| `calle`, `numero` | Calle y número registrados como ubicación del accidente. |
| `distrito`, `distrito_cod` | Nombre del distrito y código numérico correspondiente. |
| `tipo_accidente` | Categoría del suceso registrada en el dataset. |
| `estado_meteorologico` | Condiciones meteorológicas registradas durante el accidente. |
| `n_afectados` | Número de personas afectadas por ese accidente. |
| `gravedad_max` | Mayor gravedad registrada entre los afectados. |
| `location.type`, `location.coordinates` | Punto GeoJSON con coordenadas en orden longitud, latitud. |
| `afectados[]` | Detalle por persona. Cada entrada puede contener su papel en el accidente (`tipo_persona`), el tipo de vehículo asociado (`tipo_vehiculo`), el sexo registrado (`sexo`) y la gravedad de sus lesiones (`lesividad`). |

**En pantalla.** Puedes filtrar por fechas, distrito, código de distrito, tipo de accidente y gravedad máxima. Un accidente con tres afectados suma uno a la barra de accidentes de ese día. La tabla permite consultar el número de afectados por separado.

## Cómo llega la información a la pantalla

1. El router de React conecta las rutas protegidas `/trafico`, `/aire` y `/seguridad-vial` con sus páginas en `client/src/pages/`. Cada página conserva en `useState` los valores que escribes.
2. Al abrir un panel, el formulario y la consulta empiezan con el año **2051 completo**, del 1 de enero al 31 de diciembre en UTC. Puedes cambiar ambos extremos. **Aplicar filtros** valida el orden y envía el intervalo incluyendo el último día completo. **Limpiar** borra los filtros y permite explorar otros años. Por ejemplo, una lectura del 31 de diciembre de 2050 a las 23:00 UTC queda fuera del intervalo inicial.
3. El hook `usePagedData` pide 20 registros por página mediante las funciones de `client/src/api/urbanData.api.js`. Una consulta de tráfico puede ser `GET /api/trafico?idelem=1001&desde=2051-01-01T00:00:00.000Z&hasta=2051-12-31T23:59:59.999Z&page=1&limit=20`.
4. La API devuelve `data` con las filas y `pagination` con `page` (página actual), `limit` (máximo de filas por página) y `hasMore` (quedan más registros). El hook conserva el resultado y cancela la petición anterior si cambias de consulta.
5. Los componentes de `UrbanDashboard.jsx` usan esas filas para construir la tabla y el gráfico. **Ambos representan únicamente la página actual**. Al pulsar **Siguiente** se consulta otra página con los mismos filtros. Al aplicar otros filtros se vuelve a la primera.
