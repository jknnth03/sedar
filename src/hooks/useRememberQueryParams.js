import { useSearchParams } from "react-router";

/**
 * Keeps page/filter state in the URL query string.
 * Returns [currentParams, setQueryParams(params, { retain }), removeQueryParams(key | keys)].
 */
export const useRememberQueryParams = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentParams = Object.fromEntries(searchParams.entries());

  const setQueryParams = (params, config = { retain: false }) => {
    const newParams = {
      ...(config.retain ? Object.fromEntries(searchParams.entries()) : {}),
    };

    Object.entries(params).forEach(([key, value]) => {
      if (value === null || value === undefined) {
        delete newParams[key];
      } else {
        newParams[key] = String(value);
      }
    });

    setSearchParams(newParams);
  };

  const removeQueryParams = (paramKey) => {
    if (!paramKey) {
      setSearchParams({});
      return;
    }

    const newParams = Object.fromEntries(searchParams.entries());

    const keysToRemove = Array.isArray(paramKey) ? paramKey : [paramKey];

    keysToRemove.forEach((key) => {
      delete newParams[key];
    });

    setSearchParams(newParams);
  };

  return [currentParams, setQueryParams, removeQueryParams];
};
