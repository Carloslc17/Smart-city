/**
 * Ejecuta una consulta paginada reutilizable.
 * Consulta registros y total en paralelo y usa un elemento adicional para detectar otra página.
 */
export async function consultarPagina(Model, filtro, orden, page, limit) {
    const [registros, total] = await Promise.all([
        Model.find(filtro)
            .sort(orden)
            .skip((page - 1) * limit)
            .limit(limit + 1)
            .lean(),
        Model.countDocuments(filtro),
    ]);

    const hasMore = registros.length > limit;
    if (hasMore) registros.pop();

    return {
        data: registros,
        pagination: { page, limit, total, hasMore },
    };
}
