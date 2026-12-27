export async function consultarPagina(Model, filtro, orden, page, limit) {
    // Consulta la página y el total a la vez; limit + 1 permite saber si hay más páginas.
    const [registros, total] = await Promise.all([
        Model.find(filtro)
            .sort(orden)
            .skip((page - 1) * limit)
            .limit(limit + 1)
            .lean(),
        Model.countDocuments(filtro),
    ]);

    // Elimina el registro extra usado solo para detectar una página siguiente.
    const hasMore = registros.length > limit;
    if (hasMore) registros.pop();

    return {
        data: registros,
        pagination: { page, limit, total, hasMore },
    };
}
