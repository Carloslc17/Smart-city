import ContainerDetail from "../../components/containers/ContainerDetail";
import ContainerFilters from "../../components/containers/ContainerFilters";
import ContainersTable from "../../components/containers/ContainersTable";
import ContainerTypesChart from "../../components/containers/ContainerTypesChart";
import SummaryCards from "../../components/containers/SummaryCards";
import useContainers from "../../hooks/useContainers";

export default function ContainersDashboard() {
  const data = useContainers();

  return (
    <section>
      <p className="eyebrow">Residuos</p>
      <h2>Contenedores</h2>
      <p>Inventario de ubicaciones y contenedores de la ciudad.</p>

      <ContainerFilters
        filters={data.draftFilters}
        options={data.options}
        loading={data.optionsLoading}
        error={data.optionsError}
        onChange={data.changeFilter}
      />

      <SummaryCards summary={data.summary} loading={data.loading} error={data.error} />

      <ContainerTypesChart
        types={data.summary?.tipos}
        loading={data.loading}
        error={data.error}
      />

      <ContainersTable
        rows={data.rows}
        pagination={data.pagination}
        loading={data.loading}
        error={data.error}
        selectedId={data.selectedId}
        onPageChange={data.goToPage}
        onSelect={data.selectRow}
      />

      {data.selectedId && (
        <ContainerDetail
          detail={data.detail}
          loading={data.detailLoading}
          error={data.detailError}
          onClose={data.closeDetail}
          onRetry={data.retryDetail}
        />
      )}
    </section>
  );
}
