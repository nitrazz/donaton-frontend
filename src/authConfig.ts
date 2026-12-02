
import { UserManager, WebStorageStateStore } from 'oidc-client-ts';

export const cognitoConfig = {
  authority: import.meta.env.VITE_COGNITO_AUTHORITY,
  client_id: import.meta.env.VITE_COGNITO_CLIENT_ID,
  redirect_uri: `${window.location.origin}/`,
  response_type: 'code',
  scope: 'openid email donaton-api/access',
  automaticSilentRenew: true,
  monitorSession: false,
  loadUserInfo: false,
  userStore: new WebStorageStateStore({
    store: window.sessionStorage,
  }),
};

export const userManager = new UserManager(cognitoConfig);

export async function logout(): Promise<void> {
  await userManager.removeUser();

  const params = new URLSearchParams({
    client_id: cognitoConfig.client_id,
    logout_uri: `${window.location.origin}/`,
  });

  window.location.assign(
    `${import.meta.env.VITE_COGNITO_DOMAIN}/logout?${params.toString()}`
  );
}
