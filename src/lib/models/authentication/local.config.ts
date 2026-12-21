export const LOCAL_VERIFICATION_METHODS = ['link', 'code'] as const;

export type LocalVerificationMethod =
  (typeof LOCAL_VERIFICATION_METHODS)[number];

export type LocalConfig = {
  local: {
    enabled: boolean;
    verification: {
      required: boolean;
      send_email: boolean;
      method: LocalVerificationMethod;
      redirect_uri: string;
      resend_threshold: number;
    };
    forgot_password_redirect_uri: string;
    username_auth_enabled: boolean;
  };
};
