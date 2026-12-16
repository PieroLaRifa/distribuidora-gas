// src/hooks/useApiData.js
// Hook reutilizable para cargar datos desde la API REST con estados de
// carga y error, más una función para volver a consultar.
import { useCallback, useEffect, useRef, useState } from "react";

export default function useApiData(loader, initialData, deps = []) {
  const [version, setVersion] = useState(0);
  // Clave de la consulta actual: cambia con las dependencias o al recargar.
  const requestKey = `${JSON.stringify(deps)}#${version}`;
  const [result, setResult] = useState({ key: null, data: initialData, error: "" });

  // Se guarda el último loader para no exigir que sea estable entre renders.
  const loaderRef = useRef(loader);
  useEffect(() => {
    loaderRef.current = loader;
  });

  useEffect(() => {
    let active = true;

    loaderRef
      .current()
      .then((data) => {
        if (active) setResult({ key: requestKey, data, error: "" });
      })
      .catch((err) => {
        if (active) {
          setResult((prev) => ({
            key: requestKey,
            data: prev.data,
            error: err.message || "No fue posible cargar la información.",
          }));
        }
      });

    return () => {
      active = false;
    };
  }, [requestKey]);

  const setData = useCallback((updater) => {
    setResult((prev) => ({
      ...prev,
      data: typeof updater === "function" ? updater(prev.data) : updater,
    }));
  }, []);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  return {
    data: result.data,
    setData,
    loading: result.key !== requestKey,
    error: result.key === requestKey ? result.error : "",
    reload,
  };
}
