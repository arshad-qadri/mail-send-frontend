const environments = {
  local: import.meta.env.VITE_API_LOCAL_URL,
  production: import.meta.env.VITE_API_PRODUCTION_URL,
};

const environment = import.meta.env.VITE_ENVIRONMENT;

export const baseUrl = environments[environment];

export const googleLoginPath =
  import.meta.env.VITE_GOOGLE_LOGIN_PATH 
