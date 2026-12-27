import { useEffect, useState } from "react";
import {
  getContainerDetail,
  getContainerFilters,
  getContainers,
  getContainersSummary,
} from "../api/containers.api";
import { getErrorMessage } from "../utils/errors";

const PAGE_SIZE = 20;
const EMPTY_FILTERS = { tipo: "", distrito_cod: "", calle: "" };

function setAppliedValue(filters, name, value) {
  const next = { ...filters };
  if (value) next[name] = value;
  else delete next[name];
  return next;
}

export default function useContainers() {
  const [draftFilters, setDraftFilters] = useState(EMPTY_FILTERS);
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(1);
  const [summary, setSummary] = useState(null);
  const [list, setList] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [options, setOptions] = useState({ tipos_contenedor: [] });
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [optionsError, setOptionsError] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [detailRetryCount, setDetailRetryCount] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setFilters((current) => {
        const withDistrito = setAppliedValue(
          current,
          "distrito_cod",
          draftFilters.distrito_cod.trim(),
        );
        return setAppliedValue(withDistrito, "calle", draftFilters.calle.trim());
      });
      setPage(1);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [draftFilters.distrito_cod, draftFilters.calle]);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError("");
      setSummary(null);
      setList(null);

      try {
        const [summaryResult, listResult] = await Promise.all([
          getContainersSummary(filters, controller.signal),
          getContainers(
            { ...filters, page, limit: PAGE_SIZE },
            controller.signal,
          ),
        ]);
        if (!controller.signal.aborted) {
          setSummary(summaryResult);
          setList(listResult);
        }
      } catch (requestError) {
        if (!controller.signal.aborted) setError(getErrorMessage(requestError));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, [filters, page, retryCount]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadOptions() {
      setOptionsLoading(true);
      setOptionsError("");

      try {
        const result = await getContainerFilters(controller.signal);
        if (!controller.signal.aborted) setOptions(result);
      } catch (requestError) {
        if (!controller.signal.aborted) setOptionsError(getErrorMessage(requestError));
      } finally {
        if (!controller.signal.aborted) setOptionsLoading(false);
      }
    }

    loadOptions();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!selectedId) return undefined;

    const controller = new AbortController();

    async function loadDetail() {
      setDetailLoading(true);
      setDetailError("");
      setDetail(null);

      try {
        const result = await getContainerDetail(selectedId, controller.signal);
        if (!controller.signal.aborted) setDetail(result);
      } catch (requestError) {
        if (!controller.signal.aborted) setDetailError(getErrorMessage(requestError));
      } finally {
        if (!controller.signal.aborted) setDetailLoading(false);
      }
    }

    loadDetail();
    return () => controller.abort();
  }, [selectedId, detailRetryCount]);

  function changeFilter(name, value) {
    setDraftFilters((current) => ({ ...current, [name]: value }));
    if (name !== "distrito_cod" && name !== "calle") {
      setFilters((current) => setAppliedValue(current, name, value));
      setPage(1);
    }
  }

  function clearFilters() {
    setDraftFilters(EMPTY_FILTERS);
    setFilters({});
    setPage(1);
  }

  return {
    draftFilters,
    summary,
    rows: list?.data ?? [],
    pagination: list?.pagination,
    options,
    optionsLoading,
    optionsError,
    loading,
    error,
    detail,
    detailLoading,
    detailError,
    selectedId,
    changeFilter,
    clearFilters,
    goToPage: setPage,
    retry: () => setRetryCount((count) => count + 1),
    selectRow: setSelectedId,
    closeDetail: () => {
      setSelectedId(null);
      setDetail(null);
      setDetailError("");
      setDetailLoading(false);
    },
    retryDetail: () => setDetailRetryCount((count) => count + 1),
  };
}
